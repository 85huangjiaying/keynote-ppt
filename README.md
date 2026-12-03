# keynote-ppt

科技 / 数码发布会 Keynote 与光感数据可视化优先的 PPT skill：黑底舞台、巨型数字、敌我不对称、去轴图表、Bento 总结，以及“光即数据”的发光曲线、光锥漏斗、收束光束、行星边缘光、点阵地图与 HUD。

基于 tech-history-ppt-designer v22 改造，新增「发布会」路由与 preset。把原始材料变成一套可讲、可读、可复述、可验证的演示：先解决结论、证据、关系与叙事，再建立视觉语言；把 HTML 当固定画布的合成工具，不当网页。

默认入口：Content Contract → Visual Thesis → 3 个真实封面方向 → 5 页系统预览 → 完整套系 → 可编辑交付。

两条路由：

- **发布会 Keynote（preset: `launch`）**：产品发布、跑分对比、品牌实力、软件功能；用户说“苹果风”“小米华为那种发布会”也走这里。
- **光感可视化（preset: `luminous`）**：AI / 模型能力、技术架构、数据洞察、品牌开场与海报。

## 安装

```bash
npx skills add 85huangjiaying/keynote-ppt
```

## 仓库里的两个 skill

| skill | 说明 |
|---|---|
| `skills/keynote-ppt/` | 主 skill，frontmatter `name: keynote-ppt`，在 v22 基础上加了发布会路由与 preset |
| `skills/tech-history-ppt-designer/` | 原版 v22 skill，frontmatter `name: tech-history-ppt-designer`，与 keynote-ppt 各自完整独立 |

两个 skill 各自嵌了 `assets/visualization-engines/` 下的两个引擎：Blueprint SVG Motion V5.2（`blueprint-svg-motion/`，含 SKILL.md、README.md、`research/ten-principles-v5.md`、`tools/` 构建与 QA 脚本、`qa-v5.2/` 与 `examples-v5/` 11 个示例页）和 Editorial Concept Diagram（`editorial-concept-diagram/`）。

`keynote-ppt/SKILL.md` 正文为作者原稿，仅做了一处发布清理：删去了正文末尾验证章节里的一条本机绝对路径（`/Users/tianjin/.codex/skills/.system/skill-creator/scripts/quick_validate.py`），改为文字说明——该校验器在作者本机，不随 skill 发布。

## 结构

```text
.
├── README.md
├── LICENSE
└── skills/
    ├── keynote-ppt/
    │   ├── SKILL.md
    │   ├── agents/openai.yaml
    │   ├── references/   # 方法论文档、launch 提示词卡、视觉库分析记录
    │   ├── scripts/      # 校验与渲染脚本（.cjs / .py）
    │   └── assets/       # 项目模板、html-starter/、fonts/、reference-reconstruction/、launch-keynote/、visualization-engines/
    └── tech-history-ppt-designer/   # 同等结构的原版 v22
```

## 本地校验（2026-12-04 实测通过）

```bash
cd skills/keynote-ppt
node scripts/test_skill.cjs
# 81 PASS，All skill regression tests passed.

cd ../tech-history-ppt-designer
node scripts/test_skill.cjs
# 47 PASS，All skill regression tests passed.
```

渲染与审计步骤需要 `playwright`、`sharp` 与一个 Chromium（Playwright 自带的 headless shell 即可）；`audit_launch_page.cjs` 会自动在 `~/.cache/ms-playwright` 下寻找 headless shell，不要把 `LAUNCH_AUDIT_BROWSER` 指到别的浏览器上。

## 已知限制

- `references/launch-prompt-cards/` 目前只有 usr 01–14 共 19 张卡（恰好达到 test 下限）；apl 001–148 尚未转写，见该目录下的 `PROGRESS.md`。
- `references/visual-library/` 只有 460 条 JSON 分析记录，没有原图；原图按 skill 规定只用于学习，不得进入交付物。
- 5 个 launch 模板文件（`assets/launch-keynote/`）不在 test 的检查范围内，通过 test 不等于 launch 路由已验证，需人工核验。
- 14 个 `.woff2` 字体文件是二进制，GitHub 的文件推送接口只接受 UTF-8 文本，本次推送不含它们，需之后通过 GitHub 网页上传补上；各字体的 LICENSE 文本已包含在仓库里。

## License

MIT — 见 `LICENSE`。
