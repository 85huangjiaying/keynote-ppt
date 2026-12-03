#!/usr/bin/env python3
"""把逐图深度拆解（deep/NNN.json）与像素测量（measure.jsonl）合并成可读文档和检索索引。

用法：python3 build_reference_analysis.py references/visual-library/pinterest-669277194642234337
输出：
  analysis/NNN-MMM.md   每 30 个编号一个文件：14 维拆解 + 复刻提示词 + 像素测量表
  deep/INDEX.md         按关系键分组的检索表（生成页面时先查这里）
"""
from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path

DIMENSIONS = [
    ("d01_intent", "1. 叙事意图"),
    ("d02_relation_and_form", "2. 关系与选形"),
    ("d03_composition", "3. 构图与几何"),
    ("d04_hierarchy", "4. 焦点与视觉层级"),
    ("d05_light_and_material", "5. 光与材质"),
    ("d06_color", "6. 色彩系统"),
    ("d07_encoding", "7. 数据编码"),
    ("d08_typography", "8. 文字排版"),
    ("d09_craft", "9. 细节工艺"),
    ("d10_density_and_rhythm", "10. 密度与节奏"),
    ("d11_why_good", "11. 为什么好看"),
    ("d12_why_we_fail", "12. 我们为什么做不出来"),
    ("d13_flaws_and_fix", "13. 原图缺陷与改法"),
    ("d14_transfer", "14. 迁移到我们的内容"),
]
RELATION_NAMES = {
    "convergence": "汇聚 / 聚焦", "divergence": "一分多", "attrition": "转化 / 损耗", "routing": "输入 → 处理 → 输出",
    "layers": "分层架构", "containment": "包含 / 范围", "cycle": "循环", "intersection": "交集 / 融合",
    "progression": "阶段递进", "growth": "增长趋势", "share": "份额 / 比例", "comparison": "我方对他方",
    "scale": "规模 / 覆盖", "transformation": "前后 / 数字化", "ecosystem": "中心与生态", "single_number": "单个大数字",
    "vision": "开场 / 愿景 / 海报", "outlier": "异常 / 离群", "route": "路线 / 距离", "timeline": "时间回顾", "none": "无明确关系",
}


def measurement_table(m: dict) -> str:
    if not m or "error" in m:
        return "源图缺失或无法读取。\n"
    pal = " ".join(f'`{p["hex"]}` {round(p["share"] * 100)}% {p["hue"]}' for p in m["palette"][:6])
    g, fo, pk = m.get("glow", {}), m["falloff"], m["peak"]
    rows = [
        "| 项 | 值 |", "|---|---|",
        f'| 尺寸 | {m["size"][0]}×{m["size"][1]} |',
        f'| 背景 | `{m["bg"]}`（亮度 {m["bgL"]}，{"深底" if m["dark"] else "浅底"}） |',
        f'| 内容像素 / 高饱和像素 | {round(m["ink_ratio"] * 100, 1)}% / {round(m["saturated_share"] * 100, 1)}% |',
        f"| 主色板（按占比） | {pal} |",
        f'| 主光（模糊后最亮区） | ({g.get("x%")}%W, {g.get("y%")}%H) `{g.get("hex")}`，比背景亮 {g.get("contrast")} |',
        f'| 主光衰减半径 | 50%：{fo.get("r50%")}%W；20%：{fo.get("r20%")}%W |',
        f'| 最亮像素群 | ({pk["x%"]}%W, {pk["y%"]}%H) `{pk["hex"]}`，离散度 {pk["spread%"]}%W |',
    ]
    if m.get("mass"):
        rows.append(f'| 视觉重心 | ({m["mass"]["x%"]}%W, {m["mass"]["y%"]}%H) |')
    q = m["quadL"]
    rows.append(f'| 四象限平均亮度 | 左上 {q["TL"]} · 右上 {q["TR"]} · 左下 {q["BL"]} · 右下 {q["BR"]} |')
    if m["bands"]:
        rows += ["", "逐行元素带：", "", "| y（%H） | 高 | x（%W） | 最亮色 |", "|---|---|---|---|"]
        rows += [f'| {b["y%"][0]}–{b["y%"][1]} | {b["h%"]} | {b["x%"][0]}–{b["x%"][1]} | `{b["peak"]}` |' for b in m["bands"][:18]]
    return "\n".join(rows) + "\n"


def section(key: str, d: dict | None, m: dict | None, pin: str, title: str) -> str:
    head = f"## {key}"
    if d:
        head += f'　评级 {d["grade"]}　· {d["family"]}　· 关系 `{d["relation"]}`'
    out = [head, "", f"来源：https://www.pinterest.com/pin/{pin}/ · 原图 `img/{key}.jpg`" + (f" · {title}" if title else ""), ""]
    if d:
        for k, label in DIMENSIONS:
            out += [f"**{label}**", "", str(d.get(k, "")).strip(), ""]
        out += ["**15. 复刻提示词**", "", "```text", str(d.get("prompt", "")).strip(), "```", ""]
    else:
        out += ["（尚无深度拆解）", ""]
    out += ["**像素测量**", "", measurement_table(m)]
    return "\n".join(out)


def main(argv: list[str]) -> int:
    if len(argv) != 1:
        print(__doc__, file=sys.stderr)
        return 2
    root = Path(argv[0])
    meas = {}
    for line in (root / "measure.jsonl").read_text(encoding="utf-8").splitlines():
        if line.strip():
            item = json.loads(line)
            meas[item["file"][:3]] = item
    pins = {}
    for line in (root / "manifest.tsv").read_text(encoding="utf-8").splitlines():
        parts = (line.split("\t") + ["", "", "", ""])[:4]
        if parts[0].strip().isdigit():
            pins["%03d" % int(parts[0])] = (parts[1], parts[3])
    deep = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((root / "deep").glob("[0-9][0-9][0-9].json"))}
    keys = sorted(set(meas) | set(deep))
    out_dir = root / "analysis"
    out_dir.mkdir(exist_ok=True)
    for old in out_dir.glob("[0-9][0-9][0-9]-[0-9][0-9][0-9].md"):
        old.unlink()
    groups: dict[int, list[str]] = defaultdict(list)
    for k in keys:
        groups[int(k) // 30].append(k)
    for g in sorted(groups):
        chunk = groups[g]
        header = (
            f"# Pinterest 参考库逐图深度拆解 {chunk[0]}–{chunk[-1]}\n\n"
            "> 每张图 14 个分析维度 + 一段可直接交给模型的复刻提示词 + 像素测量。写作规范见 `../deep/README.md`，标准样例 073。\n"
            "> 生成页面时不要通读本文件：先在 `../deep/INDEX.md` 按关系键找 2–3 张 A 级图，再跳到对应编号。\n\n"
        )
        body = "\n---\n\n".join(section(k, deep.get(k), meas.get(k), *pins.get(k, ("", ""))) for k in chunk)
        (out_dir / f"{chunk[0]}-{chunk[-1]}.md").write_text(header + body, encoding="utf-8")
    by_rel: dict[str, list[tuple[str, dict]]] = defaultdict(list)
    for k, d in deep.items():
        by_rel[d.get("relation", "none")].append((k, d))
    lines = [
        "# 深度拆解检索表（按内容关系）",
        "",
        "> 用法：按 `references/why-it-works.md` §0 写出本页关系键 → 在下面找同关系的 A 级图 2–3 张 → 打开 `../analysis/` 对应编号，"
        "读第 11、12 维（为什么好看 / 我们为什么做不出来）和第 15 项复刻提示词 → 把提示词里的示例数据和文案换成我们的真实内容后执行。",
        f"> 已拆解 {len(deep)} 张。",
        "",
    ]
    order = list(RELATION_NAMES)
    for rel in sorted(by_rel, key=lambda r: order.index(r) if r in order else 99):
        items = sorted(by_rel[rel], key=lambda kv: ("ABC".index(kv[1].get("grade", "C")), kv[0]))
        lines += [f"## `{rel}` {RELATION_NAMES.get(rel, '')}（{len(items)} 张）", "", "| 图号 | 评级 | 家族 | 一句话意图 | 对应模板 |", "|---|---|---|---|---|"]
        for k, d in items:
            intent = str(d.get("d01_intent", "")).replace("\n", " ").replace("|", "／")
            intent = intent[:70] + ("…" if len(intent) > 70 else "")
            transfer = str(d.get("d14_transfer", ""))
            tpl = " ".join(sorted({t for t in __import__("re").findall(r"\b(?:L\d{2}|P\d{2}b?|A\d{2}[a-e]?)\b", transfer)}))
            lines.append(f"| {k} | {d.get('grade')} | {d.get('family', '')} | {intent} | {tpl} |")
        lines.append("")
    (root / "deep" / "INDEX.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"built {len(groups)} analysis file(s), {len(deep)} deep analyses indexed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
