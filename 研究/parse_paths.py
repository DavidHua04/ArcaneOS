"""读取 序列/路径/ 下的 Markdown，拆成一条条能力。"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def clean(text):
    text = re.sub(r"[*`>#█]+|^\s*(?:\d+\.|[-*])\s+", "", text, flags=re.M)
    return re.sub(r"\s+", " ", text.replace("应用实例：", "")).strip()


def load_paths():
    """返回 [{name, concepts, start, abilities: [(序列, 能力名, 全文)]}]，按文件名排序。"""
    paths = []
    for file in sorted((ROOT / "序列" / "路径").glob("*.md")):
        source = file.read_text("utf-8").replace("\r\n", "\n")
        _, head, body = re.split(r"^---\s*$", source, maxsplit=2, flags=re.M)
        meta = dict(re.findall(r"^(.+?)[:：]\s*(.*)$", head, flags=re.M))
        abilities, start = [], ""
        for section in re.split(r"^## ", body, flags=re.M)[1:]:
            heading, _, content = section.partition("\n")
            m = re.match(r"序列(\d)\s*(.*?)(?:\s*[（(][A-Za-z][^）)]*[）)])?\s*$", heading)
            if not m:
                continue
            level, title = int(m[1]), m[2]
            if level == 9:
                start = title or meta["名称"]
            for item in re.split(r"^### ", content, flags=re.M)[1:]:
                ability, _, description = item.partition("\n")
                ability = re.sub(r"〔.*?〕", "", ability).strip()
                if clean(description) or ability:
                    abilities.append((level, ability, f"{ability}：{clean(description)}"))
        concepts = [c for c in re.split("[、,，]", meta.get("概念", "")) if c]
        paths.append({"name": meta["名称"], "concepts": concepts, "start": start, "abilities": abilities})
    return paths
