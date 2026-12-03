# tech-history-ppt-designer

## 简介

科技史感 PPT 设计器（v22）：用 Content Contract、语义图形模型、机制解释图、内容原生隐喻、主视觉资产、Signature Visual 与节奏分镜，生成清楚、精致且有记忆度的 PPT / 演示文稿。

核心能力是把内容转译为可观察的结构、路径、约束、状态和数量关系，再完成创意方向与视觉系统，不是效果堆叠。设计结果应像一套由内容编辑、信息设计师与美术总监共同控制的演示，而不是分页版 Word、网页组件、卡片墙或模板 gallery。

它通过 Semantic Visualization Gate 与美术总监审稿机制，同时拦截“只有排版没有图形”、安全通用和网页组件化三个方向。本仓库里的 `keynote-ppt` 是在此基础上加了发布会 launch 路由与光感 luminous 路由的 fork；本 skill 是原版 v22，没有那两条路由。

## 适用范围

**能做：** 科技史、文明、AI、产业研究、趋势报告、职场汇报、学术答辩、城市文化、品牌或产品介绍、数据叙事、提案路演、现场演讲、从课程笔记提取方法、生成 3 个真实封面方向、5 张系统预览、参考 PPT 母版提炼、可编辑 PPTX 制作。

**输出形式：** HTML、inline SVG、可编辑 PPTX、数据图形、图像生成、16:9 或自定义大屏。

**条件化 preset：** 科技史 / 历史档案只是一个条件化视觉 preset，只有用户内容、参考或明确方向需要时才加载。职场、学术、城市文化等任务按自身语境选择背景、材料与版式，不把示例风格当成默认答案；**非科技史任务不得自动套用深色档案、历史暗纹或科技光效。**

**不做 / 不能做：**

- 不做发布会 Keynote 与光感数据可视化路由（那是 `keynote-ppt` 的新增能力）
- 不做安全通用的“大字 + 细线 + 换配色”三方向（Safe Trio），三个方向若都只是换皮必须重做
- 不虚构事实与证据；不把整页截图伪装成可编辑 PPTX；不把参考图隐藏为底图

## 核心流程

**输出模式（三种，用哪种取决于任务阶段）：**

- **模式 A：方向探索**——没有 golden source、品牌母版或已确认构图时，生成 3 个真实封面方向。先从内容张力提出至少 5 个候选隐喻，再选 3 个方向；任意两个方向至少在概念隐喻、材料媒介、构图模型、字体人格四项中的三项不同，并分别声明唯一 `data-direction` 与各自的 `hero_asset_mode`
- **模式 B：五页系统预览**——默认生成 5 张 16:9 PNG（已知真实屏幕比例时按 Canvas Contract 用自定义比例），五个槽位：封面 / 主视觉、导航 / 章节 / 过程 / 时间关系、主证据 / 数据图表 / 关键说明、比较 / 结构 / 案例 / 文档证据、结论 / 引语；同时保留 HTML 源文件、每页 PNG 和一个总览图
- **模式 C：可编辑模板**——用户确认方向后生成可编辑 PPTX；文字、图表、时间轴、页码和关键线条保持可编辑，仅把生成式背景和复杂纹理作为位图

**工作流（15 步）：**

1. 识别任务与密度
2. 建立 Content Contract
3. 建立 Golden Source 与 Reference Contract（有参考时）
4. 建立 Creative Contract
5. 建立 Diagram Contract 与可视化模型（抽象关系用 Concept Geometry，系统机制用 Mechanism Plate）
6. 写视觉命题与页面计划
7. 建立 Typography Contract
8. 先定视觉主体，再写 HTML
9. 处理图片与截图（保真锁：不重绘人脸，不改产品形状和标签）
10. 数据可视化（数据图可读、诚实并带口径）
11. 可播放 HTML 与动效（动效只是增强，静态导出必须完整）
12. 机器验证与真实浏览器渲染（`validate_deck.cjs`、渲染 PNG 与 contact sheet、SHA-256 证据）
13. 语义图形验收与美术总监审稿（遮住标题后仍能复述关系；箭头有动词；标签锚定对象）
14. 逐页审查并至少修改一次（修改后重新渲染，不沿用旧截图判断）
15. 导出 PPTX（导出后重新渲染，与 HTML 预览逐页比对）

**贯穿始终的 Contract：** Content、Canvas、Creative、Diagram、Typography、Cover、Subject、Visible Text、Negative Space。项目维护 `content-contract.json`、`design-spec.json`、`page-plan.json`、`visual-manifest.json` 四个必需产物（模板在 `assets/`），并由 `scripts/lint_visual_manifest.py` 校验，QA gate 全为 true 才可发下载链接。

## 验收标准

**回归测试（2026-12-04 实测）：**

```bash
cd skills/tech-history-ppt-designer
node scripts/test_skill.cjs
# 47 PASS，exit 0，All skill regression tests passed.
```

测试覆盖：存在性检查、静态校验（deck、method ledger、颜色令牌、visual manifest）、渲染器、参考重建与两个引擎的完整性等共 47 项。

**运行环境要求：** Node.js（实测 v24）、Python 3；渲染步骤需要 `playwright`、`sharp` 与一个 Chromium（Playwright 自带的 headless shell 即可）。`audit_launch_page.cjs` 不存在于本 skill；渲染脚本自动使用 Playwright 的浏览器，不要把浏览器路径指到别的浏览器上。

**评分门槛**（维度与权重见 `references/presentation-quality-scorecard.json`）：

| 版本 | 门槛 |
|---|---|
| 内部草稿 | 允许低于 65，但必须明确是草稿 |
| 用户评审版 | ≥ 75，且无致命缺陷 |
| 正式完成版 | ≥ 85 |

**致命缺陷**（出现任意一项禁止发送给用户，成品评分上限 49 / 100，必须重排或重裁，不允许只加深蒙版掩盖）：字叠字、文字裁切、主体意外偏出、图片硬边、关系线未连接节点、导出与预览明显不一致，或 reading-first 页面存在像遗漏模块一样的大矩形死区。

**美术总监评分：** 概念分与系统分十项均不低于 3 分，且总分不低于 36 / 40；记录 D0 → D1 → D2 的根因、宏观重构和分数变化。

**发布闸门（用户可见版本发出前必须完成）：** 保存 `visual-manifest.json` 且每张主图含 Subject Contract；运行 `lint_visual_manifest.py`；渲染全套 1600×900 PNG 与 contact sheet；实际打开每一页 100% 检查；对图片页检查四个边缘与过渡区；对复杂机制图确认线经过节点、标签锚定对象；对最长中文标题检查字距、行距、断行；每页填写 Negative Space Contract；连续页面相同支持层模板超过 2 页时必须重排或记录叙事例外；只有所有 QA gate 为 true，才可发下载链接。

## 安装与使用

本仓库包含两个 skill，`tech-history-ppt-designer` 是其中原版 v22 的一个。安装时指向仓库内的 `skills/tech-history-ppt-designer` 目录（例如 clone 仓库后把该目录作为 skill 安装，或在 skills CLI 中指定该子路径）；仓库主 skill `keynote-ppt` 的安装方式见仓库根 README：

```bash
npx skills add 85huangjiaying/keynote-ppt
```

本地校验：

```bash
cd skills/tech-history-ppt-designer
node scripts/test_skill.cjs          # 回归测试，47 项

# 做演示时的常用校验
node scripts/validate_deck.cjs index.html
node scripts/render_slides.cjs index.html slides [props.json]
python3 scripts/lint_visual_manifest.py visual-manifest.json
```

只读取当前任务需要的文件（渐进加载）：规则总集与资源导航见 `SKILL.md` 的“资源导航”一节；方法来源、吸收与拒绝项见 `references/method-ledger.json`。

## 文件说明

共 80 个文件：

```text
skills/tech-history-ppt-designer/
├── SKILL.md                  # 主规则（726 行全文 inline 规则，含 15 步工作流、
│                             #   评分门槛、发布闸门与三则补充规范）
├── agents/openai.yaml        # OpenAI agent 接口
├── references/               # 27 个文件
│   ├── *.md                  # 25 个方法论文档：内容策略、视觉系统、封面构图、
│   │                         #   语义图形、图片对象、版面密度与负空间、
│   │                         #   蓝紫渐变约束（v18 修正）、复刻工作流等
│   ├── method-ledger.json    # 方法来源、吸收与拒绝项
│   └── presentation-quality-scorecard.json   # 评分维度与权重
├── scripts/                  # 8 个校验与渲染脚本
│   ├── test_skill.cjs        # 回归测试（47 项）
│   ├── render_slides.cjs     # 真实浏览器渲染 PNG 与证据
│   ├── validate_deck.cjs     # deck 静态验证
│   ├── check_color_tokens.cjs / check_layout_density.py
│   ├── compare_reference_render.cjs
│   └── lint_method_ledger.cjs / lint_visual_manifest.py
└── assets/                   # 43 个文件
    ├── asset-manifest.json / visual-manifest-template.json
    ├── html-starter/         # style-preview-example.html（系统预览起点）
    ├── reference-reconstruction/  # 4 个黑蓝重建范例（cover / system-preview / full-system）
    ├── fonts/                # 2 个文件：Source Code Pro 的 1 个 .woff2 + LICENSE
    └── visualization-engines/     # 34 个文件，两个嵌套引擎（与 keynote-ppt 相同）
        ├── blueprint-svg-motion/       # Blueprint SVG Motion V5.2（28 个文件）：
        │                               #   SKILL.md、README、ten-principles-v5、
        │                               #   tools/ 8 个脚本、qa-v5.2/、examples-v5/ 11 页
        └── editorial-concept-diagram/  # 概念图引擎（5 个文件）：SKILL.md、README、
                                        #   templates/、examples/、references/
```

### 与 keynote-ppt 的差异

本 skill **没有**以下 keynote-ppt 专属内容：`assets/launch-keynote/` 模板（22 页发布会模板 + 32 页光感模板）、`references/launch-prompt-cards/` 提示词卡、`references/visual-library/` 视觉库、`references/launch-*.md` 发布会文档、`scripts/audit_launch_page.cjs`、`scripts/lint_page_plan.py` 等 launch 相关脚本。两条路由（launch / luminous）与 preset 只在 `keynote-ppt` 里。

### 已知限制

- `assets/fonts/` 的 1 个 `.woff2` 字体文件是二进制，不在本次 GitHub 文本推送里，需之后通过 GitHub 网页上传补上；LICENSE 文本已包含在仓库里
- 正式预览或交付前，中文字体必须换成有清单的 `project-licensed` 或项目自行打包的 `bundled-ofl` 字体，并验证 required fonts 实际加载成功（内部样式预览可使用 `system-only-preview`）

## License

MIT — 见仓库根目录 `LICENSE`。
