#!/usr/bin/env python3
"""校验逐图深度拆解（deep/NNN.json）与发布会提示词卡（launch-prompt-cards/usr|apl/NN.json）是否达到最低深度。

用法：python3 lint_reference_analysis.py deep/073.json [deep/074.json ...]
标准样例：references/visual-library/pinterest-669277194642234337/deep/073.json
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

RELATIONS = {
    "convergence", "divergence", "attrition", "routing", "layers", "containment", "cycle", "intersection",
    "progression", "growth", "share", "comparison", "scale", "transformation", "ecosystem", "single_number",
    "vision", "outlier", "route", "timeline", "none",
}
# 字段 → 最少字符数（A/B 级；C 级反例按 0.6 倍要求）
FIELDS = {
    "d01_intent": 60,
    "d02_relation_and_form": 140,
    "d03_composition": 200,
    "d04_hierarchy": 140,
    "d05_light_and_material": 160,
    "d06_color": 160,
    "d07_encoding": 100,
    "d08_typography": 120,
    "d09_craft": 160,
    "d10_density_and_rhythm": 80,
    "d11_why_good": 200,
    "d12_why_we_fail": 220,
    "d13_flaws_and_fix": 80,
    "d14_transfer": 120,
    "prompt": 1000,
}
HEX = re.compile(r"#[0-9a-fA-F]{6}\b")
PCT = re.compile(r"\d+(?:\.\d+)?\s*%")
PX = re.compile(r"\d+\s*px")


def check(path: Path) -> list[str]:
    errors: list[str] = []
    try:
        d = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        return [f"{path.name}: invalid JSON ({exc})"]
    if d.get("id") != path.stem:
        errors.append(f"{path.name}: id must equal file stem")
    grade = d.get("grade")
    if grade not in {"A", "B", "C"}:
        errors.append(f"{path.name}: grade must be A/B/C")
    if d.get("relation") not in RELATIONS:
        errors.append(f"{path.name}: relation must be a why-it-works §2 key or 'none'")
    if not str(d.get("family", "")).strip():
        errors.append(f"{path.name}: family is required")
    scale = 0.6 if grade == "C" else 1.0
    for key, minimum in FIELDS.items():
        text = str(d.get(key, "")).strip()
        need = int(minimum * scale)
        if len(text) < need:
            errors.append(f"{path.name}: {key} has {len(text)} chars, needs ≥ {need}")
    body = " ".join(str(d.get(k, "")) for k in FIELDS)
    if len(HEX.findall(body)) < (3 if grade == "C" else 5):
        errors.append(f"{path.name}: needs concrete hex colors (≥5, C ≥3) across the analysis")
    if len(PCT.findall(d.get("d03_composition", ""))) < 3:
        errors.append(f"{path.name}: d03_composition needs measured positions in % (≥3)")
    prompt = str(d.get("prompt", ""))
    if len(PX.findall(prompt)) < 6 or "1920" not in prompt:
        errors.append(f"{path.name}: prompt must specify a 1920×1080 canvas and ≥6 px measurements")
    if len(HEX.findall(prompt)) < 3:
        errors.append(f"{path.name}: prompt must specify ≥3 hex colors")
    if "禁止" not in prompt and "不要" not in prompt:
        errors.append(f"{path.name}: prompt must list what to avoid")
    if "自检" not in prompt:
        errors.append(f"{path.name}: prompt must end with a self-check")
    if path.resolve().parent.name in {"usr", "apl"}:  # 发布会提示词卡（launch-prompt-cards/README.md）
        for key, minimum in {"source": 8, "assets": 120, "copy": 80}.items():
            text = str(d.get(key, "")).strip()
            if len(text) < int(minimum * scale):
                errors.append(f"{path.name}: launch card {key} has {len(text)} chars, needs ≥ {int(minimum * scale)}")
        if "素材" not in prompt or "字重" not in prompt:
            errors.append(f"{path.name}: launch card prompt must specify asset slots (素材) and per-level font weights (字重)")
    return errors


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__, file=sys.stderr)
        return 2
    errors: list[str] = []
    for arg in argv:
        errors += check(Path(arg))
    for e in errors:
        print(f"ERROR: {e}", file=sys.stderr)
    if errors:
        print(f"FAILED: {len(errors)} issue(s)", file=sys.stderr)
        return 1
    print(f"PASS: {len(argv)} deep analysis file(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
