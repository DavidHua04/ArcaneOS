"""比较几种算相似度的方法，看哪种最认得出这些路。用法：.venv/Scripts/python 研究/compare_models.py"""
import itertools
import os
from pathlib import Path

os.environ.setdefault("HF_HOME", str(Path(__file__).resolve().parent.parent / ".venv" / "hf"))
os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import roc_auc_score

from parse_paths import load_paths

paths = load_paths()
entries = [(i, level, name, text) for i, p in enumerate(paths) for level, name, text in p["abilities"]]
texts = [e[3] for e in entries]
owner = np.array([e[0] for e in entries])


def normalize(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def tfidf_vectors():
    return TfidfVectorizer(analyzer="char", ngram_range=(2, 3), min_df=2, sublinear_tf=True).fit_transform(texts).toarray()


def sentence_vectors(model):
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer(model, device="cpu").encode(texts, normalize_embeddings=True, batch_size=16)


def path_vectors(X, mask=None, exclude=None):
    """每一级先平均，再把各级平均，免得能力写得多的那一级说了算。"""
    result = []
    for i in range(len(paths)):
        levels = []
        for level in range(10):
            rows = [
                n for n, e in enumerate(entries)
                if e[0] == i and e[1] == level and (mask is None or mask[n]) and not (exclude and e[3] in exclude)
            ]
            if rows:
                levels.append(X[rows].mean(0))
        result.append(np.mean(levels, 0) if levels else np.zeros(X.shape[1]))
    return normalize(np.array(result))


def same_start(i, j):
    return paths[i]["start"] == paths[j]["start"]


def shares_concept(i, j):
    return bool(set(paths[i]["concepts"]) & set(paths[j]["concepts"]))


def evaluate(X):
    """返回（共同概念、分叉、拆半配对）三项得分，以及每条路的向量。"""
    n = len(paths)
    pairs = list(itertools.combinations(range(n), 2))
    unrelated = [(i, j) for i, j in pairs if not same_start(i, j)]
    V = path_vectors(X)
    baseline = [V[i] @ V[j] for i, j in unrelated]
    concept_score = roc_auc_score([shares_concept(i, j) for i, j in unrelated], baseline)

    # 分叉的两条路，去掉一字不差的共同段落后，还认不认得出是一家
    fork_scores = []
    for i, j in pairs:
        if same_start(i, j):
            shared = {a[2] for a in paths[i]["abilities"]} & {a[2] for a in paths[j]["abilities"]}
            U = path_vectors(X, exclude=shared)
            fork_scores.append(np.mean(U[i] @ U[j] > np.array(baseline)))

    # 把每条路的能力随机拆两半，看能不能配回去
    split_scores, rng = [], np.random.default_rng(0)
    for _ in range(20):
        half = np.zeros(len(entries), bool)
        for i in range(n):
            rows = rng.permutation(np.where(owner == i)[0])
            half[rows[: len(rows) // 2]] = True
        S = path_vectors(X, half) @ path_vectors(X, ~half).T
        # 同起点的路有共同段落，不算它们互相抢
        for i in range(n):
            for j in range(n):
                if i != j and same_start(i, j):
                    S[i, j] = -9
        split_scores.append(np.mean(S.argmax(1) == np.arange(n)))
    return concept_score, np.mean(fork_scores), np.mean(split_scores), V


def main():
    n = len(paths)
    unrelated = [(i, j) for i, j in itertools.combinations(range(n), 2) if not same_start(i, j)]
    print(n, "条路", len(entries), "条能力；共同概念的路对", sum(shares_concept(i, j) for i, j in unrelated))
    methods = [
        ("字面 TF-IDF", tfidf_vectors),
        ("bge-small-zh", lambda: sentence_vectors("BAAI/bge-small-zh-v1.5")),
        ("bge-m3", lambda: sentence_vectors("BAAI/bge-m3")),
    ]
    for name, embed in methods:
        X = np.asarray(embed(), float)
        for suffix, Y in [("", X), ("，减去平均", normalize(X - X.mean(0)))]:
            concept, fork, split, V = evaluate(Y)
            angles = np.degrees(np.arccos(np.clip([V[i] @ V[j] for i, j in unrelated], -1, 1)))
            print(f"{name + suffix:<22} 共同概念 {concept:.2f}  分叉 {fork:.2f}  拆半配对 {split:.2f}  "
                  f"角度 {angles.min():.0f}~{np.median(angles):.0f}~{angles.max():.0f}")
            S = V @ V.T
            nearest = [next(j for j in S[i].argsort()[::-1] if not same_start(i, j)) for i in range(n)]
            print("   ", " ".join(f"{paths[i]['name']}→{paths[j]['name']}" for i, j in enumerate(nearest)))


if __name__ == "__main__":
    main()
