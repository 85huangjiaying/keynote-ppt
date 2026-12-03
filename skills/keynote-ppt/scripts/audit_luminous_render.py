#!/usr/bin/env python3
"""渲染后提示器：报告主光位置，并把背景亮度、高饱和占比与参考库 A 级实测区间比较。

用法：python3 audit_luminous_render.py [--json] [--exempt exemptions.json] slide-01.png slide-02.png ...

它不是质量判官。用它检验 261 张参考图时，只有“高饱和像素占比”在数据 / 图解页上有中等区分力
（A 级中位 1.0%，C 级 3.8%）；其他像素指标在 A / C 之间几乎没有差别，只作信息输出。
真正的门槛是 page-plan 的 visual_contract 与 references/why-it-works.md §6 审稿。
最有用的输出是“主光”坐标：对照截图确认它落在本页结论元素上（R1）。
豁免文件：{"slide-17.png": {"saturated_share_pct": "整页风景摄影"}}，理由会打印在报告里。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from measure_reference import measure  # noqa: E402

# (指标, 取值函数, WARN 阈值, 说明)；阈值来源 references/why-it-works.md §5.1
DARK_RULES = [
    ("background_luminance", lambda m: m["bgL"], 14, "背景偏亮：光感 / 发布会深底页用 #05060a–#0e1014（A 级中位 10）"),
]
WARN_RULES = [
    ("saturated_share_pct", lambda m: m["saturated_share"] * 100, 6, "高饱和像素偏多：检查每个色相是否编码了数据（R4；数据页 A 级中位 1.0%，C 级 3.8%）"),
]
INFO_METRICS = [
    ("peak_spread_pct", lambda m: m["peak"]["spread%"]),
    ("ink_ratio_pct", lambda m: m["ink_ratio"] * 100),
    ("row_bands", lambda m: len(m["bands"])),
    ("main_glow_r20_pct", lambda m: m["falloff"].get("r20%")),
]


def audit(path: Path, exempt: dict | None = None) -> dict:
    exempt = exempt or {}
    m = measure(str(path))
    findings = []
    for name, get, warn, why in (DARK_RULES if m["dark"] else []) + WARN_RULES:
        value = round(float(get(m)), 1)
        level = "WARN" if value > warn else "PASS"
        if level == "WARN" and name in exempt:
            level, why = "EXEMPT", f"豁免：{exempt[name]}"
        findings.append({"metric": name, "value": value, "warn_above": warn, "level": level, "why": why if level != "PASS" else ""})
    info = {name: get(m) for name, get in INFO_METRICS}
    status = "WARN" if any(f["level"] == "WARN" for f in findings) else "PASS"
    glow = m["glow"]
    return {"file": str(path), "dark": m["dark"], "status": status,
            "glow_source": {"x%": glow["x%"], "y%": glow["y%"], "hex": glow["hex"]},
            "brightest": {"x%": m["peak"]["x%"], "y%": m["peak"]["y%"], "hex": m["peak"]["hex"]},
            "findings": findings, "info": info}


def main(argv: list[str]) -> int:
    as_json = "--json" in argv
    exemptions: dict = {}
    if "--exempt" in argv:
        i = argv.index("--exempt")
        exemptions = json.loads(Path(argv[i + 1]).read_text(encoding="utf-8"))
        argv = argv[:i] + argv[i + 2:]
    files = [Path(a) for a in argv if a != "--json"]
    if not files:
        print(__doc__, file=sys.stderr)
        return 2
    results = [audit(p, exemptions.get(p.name)) for p in files]
    if as_json:
        print(json.dumps(results, ensure_ascii=False, indent=2))
    else:
        for r in results:
            print(f"{r['status']}  {r['file']}  主光 ({r['glow_source']['x%']}%W, {r['glow_source']['y%']}%H) · 最亮像素群 ({r['brightest']['x%']}%W, {r['brightest']['y%']}%H)")
            for f in r["findings"]:
                if f["level"] != "PASS":
                    print(f"  {f['level']} {f['metric']}={f['value']}  {f['why']}")
        print("主光坐标应落在本页结论元素上（R1）；最亮像素群常被白色标题占据，以主光为准，请对照截图确认。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
