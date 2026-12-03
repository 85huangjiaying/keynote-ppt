# Pinterest「数据可视化」搜索图集（199 张）

> 来源：用户于 2026-10-12 指定的 Pinterest 搜索 `数据可视化`（https://www.pinterest.com/search/pins/?q=数据可视化），在用户已登录的内置浏览器中滚动采集 658 张候选，736px 宽。
> 筛选：逐张目检，只保留与 `pinterest-669277194642234337` 同调性（深色光感、发布会/信息图、关系型图形）且信息结构不简单的作品；剔除普通后台截图、组件拼贴、过简单图表；再用感知哈希剔除与旧图集重复的 21 张和组内重复，最终 199 张，编号 000–198。
> 图片存放在 skill 包之外：`~/.claude/skill-libraries/launch-keynote-visual-library/pinterest-search-dataviz/img/NNN.jpg`（skill 包规则禁止内置第三方位图）。
> `manifest.tsv`：序号 / Pin ID / 图片路径 / 候选编号；`measure.jsonl`：`scripts/measure_reference.py` 像素测量，字段与旧图集相同。
> **版权**：全部为第三方作品，仅供本地学习和方法提炼；不得把原图放进交付物，不得复刻品牌标识、文案或数据。

## 深度拆解

2026-10-13 已完成全部 199 张深度拆解（A 37 / B 103 / C 59），不另设 CATALOG：按关系检索查 `deep/INDEX.md`，逐图全文在 `analysis/`。逐图深度拆解写在本目录 `deep/NNN.json`，规范与旧图集完全相同：读 `../pinterest-669277194642234337/deep/README.md` 和标准样例 `../pinterest-669277194642234337/deep/073.json`；`grade`（A/B/C）与 `family`（F1–F16，见 `../../launch-luminous-grammar.md` §5，确实不属于任何家族时写“新：<名称>”并在 d13 说明）由拆解者看原图后直接判定。

校验：`python3 scripts/lint_reference_analysis.py references/visual-library/pinterest-search-dataviz/deep/NNN.json`
全部完成后构建：`python3 scripts/build_reference_analysis.py references/visual-library/pinterest-search-dataviz`
