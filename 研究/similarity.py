"""算每两个起点之间的夹角，分成纸瓣，排成一圈，写进 研究/similarity.json。

.venv/Scripts/python 研究/similarity.py             已有的洞不搬家，新的放进最像的一瓣
.venv/Scripts/python 研究/similarity.py --regroup   全部重新分

夹角：把每条能力变成句向量，减去全体的平均，再合成一条路的方向。90° 是不相干，越小越像。
"""
import itertools
import json
import sys
from pathlib import Path

import numpy as np

from compare_models import normalize, path_vectors, paths, sentence_vectors

OUTPUT = Path(__file__).with_name("similarity.json")
MODEL = "BAAI/bge-small-zh-v1.5"
GORE_COUNT, MIN_HOLES, MAX_HOLES = 6, 4, 7
LIT_FRACTION = 0.05  # 默认点亮最像的这一部分


def angle_between(a, b):
    return np.degrees(np.arccos(np.clip(a @ b, -1, 1)))


def cluster(V, rng):
    """带容量的 k-means：不断试着搬一个洞或换两个洞，直到不能更好。"""
    n, S = len(V), V @ V.T

    def score(groups):
        members = [np.where(groups == k)[0] for k in range(GORE_COUNT)]
        return sum(S[np.ix_(m, m)].sum() / len(m) for m in members if len(m))

    best_score, best_groups = -1e9, None
    for _ in range(40):
        groups = rng.permutation(np.arange(n) % GORE_COUNT)
        current, improved = score(groups), True
        while improved:
            improved = False
            counts = np.bincount(groups, minlength=GORE_COUNT)
            for i in rng.permutation(n):
                for k in range(GORE_COUNT):
                    if k != groups[i] and counts[groups[i]] > MIN_HOLES and counts[k] < MAX_HOLES:
                        previous, groups[i] = groups[i], k
                        candidate = score(groups)
                        if candidate > current + 1e-9:
                            current, improved = candidate, True
                            counts = np.bincount(groups, minlength=GORE_COUNT)
                        else:
                            groups[i] = previous
            for i, j in itertools.combinations(range(n), 2):
                if groups[i] != groups[j]:
                    groups[i], groups[j] = groups[j], groups[i]
                    candidate = score(groups)
                    if candidate > current + 1e-9:
                        current, improved = candidate, True
                    else:
                        groups[i], groups[j] = groups[j], groups[i]
        if current > best_score:
            best_score, best_groups = current, groups.copy()
    return best_groups


def regroup(V):
    """全部重新分瓣，再排成相邻夹角最小的一圈。"""
    first, second = (cluster(V, np.random.default_rng(seed)) for seed in (1, 2))
    agreement = np.mean([
        (first[i] == first[j]) == (second[i] == second[j]) for i, j in itertools.combinations(range(len(V)), 2)
    ])
    print(f"两次重算，同瓣关系一致：{100 * agreement:.0f}%")
    gores = [list(np.where(first == k)[0]) for k in range(GORE_COUNT)]
    centers = normalize(np.array([V[g].mean(0) for g in gores]))

    def ring_length(order):
        return sum(angle_between(centers[a], centers[b]) for a, b in zip(order, order[1:] + order[:1]))

    ring = min(((0, *rest) for rest in itertools.permutations(range(1, GORE_COUNT))), key=ring_length)
    return [gores[k] for k in ring]


def keep_existing(names, angles):
    """已有的洞留在原来的瓣，新的放进最像的一瓣；都满了就在最像的那瓣旁边添一瓣。"""
    saved = json.loads(OUTPUT.read_text("utf-8"))["gores"]
    gores = [[names.index(x) for x in g["holes"] if x in names] for g in saved]
    gores = [g for g in gores if g]
    for i, name in enumerate(names):
        if any(i in g for g in gores):
            continue

        def distance(gore):
            return angles[i, gore].mean()

        with_space = [g for g in gores if len(g) < MAX_HOLES]
        if with_space:
            min(with_space, key=distance).append(i)
        else:
            gores.insert(gores.index(min(gores, key=distance)) + 1, [i])
        print("新放进去：", name)
    return gores


def main():
    X = np.asarray(sentence_vectors(MODEL), float)
    P = path_vectors(normalize(X - X.mean(0)))
    names = list(dict.fromkeys(p["start"] for p in paths))
    V = normalize(np.array([np.mean([P[i] for i, p in enumerate(paths) if p["start"] == name], 0) for name in names]))
    n = len(names)
    angles = np.array([[0 if i == j else angle_between(V[i], V[j]) for j in range(n)] for i in range(n)])
    pair_angles = angles[np.triu_indices(n, 1)]

    if OUTPUT.exists() and "--regroup" not in sys.argv:
        gores = keep_existing(names, angles)
    else:
        gores = regroup(V)

    def inner_angle(gore):
        if len(gore) < 2:
            return None
        return round(float(np.mean([angles[i, j] for i, j in itertools.combinations(gore, 2)])), 1)

    def angle_to(gore, other):
        return round(float(angles[np.ix_(gore, other)].mean()), 1)

    threshold = round(float(np.quantile(pair_angles, LIT_FRACTION)))
    data = {
        "threshold": threshold,
        "gores": [
            {"holes": [names[i] for i in g], "inner": inner_angle(g), "next": angle_to(g, gores[(k + 1) % len(gores)])}
            for k, g in enumerate(gores)
        ],
        "names": names,
        "angles": angles.round(1).tolist(),
    }
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False), "utf-8")

    print(f"夹角 {pair_angles.min():.0f}~{np.median(pair_angles):.0f}~{pair_angles.max():.0f}，点亮 {threshold}° 以内")
    for g in data["gores"]:
        print(g["inner"], g["next"], "、".join(g["holes"]))
    lit = sorted(
        (angles[i, j], names[i], names[j]) for i, j in itertools.combinations(range(n), 2) if angles[i, j] <= threshold
    )
    print("会亮的：", " ".join(f"{a}-{b}{angle:.0f}" for angle, a, b in lit))
    print("只亮自己：", [name for name in names if not any(name in pair for pair in lit)])


if __name__ == "__main__":
    main()
