# keynote-ppt

## 简介

Keynote PPT 是一个做演示的 skill：把原始材料变成一套可讲、可读、可复述、可验证的演示。先解决结论、证据、关系与叙事，再建立视觉语言；把 HTML 当固定画布的合成工具，不当网页。

它基于 `tech-history-ppt-designer` v22 改造，新增了两条路由与 preset：**发布会 Keynote（`launch`）**与**光感数据可视化（`luminous`）**，其余流程、必需产物和 QA 脚本与 v22 相同。适合做产品发布、科技史、趋势研究、职场汇报、学术答辩、数据叙事、提案路演等演示。

## 适用范围

**能做：**

- 发布会 Keynote：产品发布、跑分对比、品牌实力、软件功能；用户说“苹果风”“小米华为那种发布会”也走这条路由
- 光感可视化：AI / 模型能力、技术架构、数据洞察、品牌开场与海报
- 通用演示：科技史、趋势研究、职场汇报、学术答辩、城市文化、品牌介绍、数据叙事、提案路演
- 参考图 / 参考 PPT 复刻、现有 PPT 改造、锁定模板填充、可编辑 PPTX 导出

**不做 / 不能做：**

- 不自动套用深色科技风或拼贴风；不虚构事实、来源、数据、客户、奖项或产品能力，找不到证据时显式标记待核实
- 模板只收两类：对着一张具体原图精确复刻的页面，或使用真实素材的页面；自己发挥的“示范页”不进 skill
- 生成阶段只读结构化提示词卡，不读参考原图；卡不存在、不标准或信息太少时，先补卡再生成
- 不把整页截图伪装成可编辑 PPTX；发布会默认只交 HTML / PNG

## 核心流程

默认入口：

```text
Content Contract → Visual Thesis → 3 个真实封面方向 → 5 页系统预览 → 完整套系 → 可编辑交付
```

生产流程共 9 步：

1. **Content Contract**：记录演讲目的、观众、需求、时长、场景、核心命题、证据、未知项；材料整理为 `claim → evidence → implication`
2. **页面叙事与 Diagram Contract**：每页分配角色（cover / section / claim / evidence / comparison / mechanism / data / case / closure）；需要图形解释时先写关系与几何原型
3. **Visual Thesis 与三个真实方向**：每个方向都用真实标题与内容，不用占位符；方向之间至少同时改变概念隐喻、材料媒介、构图模型、字体人格、主视觉资产模式中的三项
4. **五页系统预览**：封面、结构 / 机制、证据 / 数据、案例 / 对比、收束页；先做真实文案线框，确认后锁定构图
5. **Frame Contract 与参数边界**：声明静态终态、第一焦点、尺度、可编辑参数和锁定不变量；参数用 `data-prop-id` 暴露，并做压力测试
6. **视觉构建**：固定像素画布；图片先写 Image Object Contract，声明角色、裁切、焦点与占位；人物、产品、证据遵循保真锁
7. **令牌审计与浏览器 QA**：静态验证后再真实浏览器渲染，输出逐页 PNG、联系表与 SHA-256 证据
8. **美术总监审稿**：缩略图、灰度图、25% / 投影距离、100% 细节、语义图形、反 AI、发布会不对称、光感页 10 问，逐页记录判断
9. **可编辑导出**：视觉通过后再导出；文本、形状、图表、表格尽量原生可编辑，导出后重新渲染逐页比对

**两条新增路由：**

- **发布会（`preset: launch`）**：数字当主角，一页 ≤ 3 块；我方 / 最新 / 当前与他者 / 旧 / 其余之间至少同时用 3 种不对称手段；图表去轴，只留基准线、终点、对比条；发光只落在我方一侧；从 `assets/launch-keynote/launch-keynote-templates.html`（22 页原型模板）起步
- **光感（`preset: luminous`）**：光 = 数值，最亮的点必须是本页结论；体积（模糊）负责情绪，锐线负责精度；文字永远比光安静；从 `assets/launch-keynote/launch-luminous-templates.html`（32 页）起步，图形由 `launch-luminous.js` 按 `data-render` 绘制

**必需产物**（项目至少维护四个文件，模板在 `assets/`）：

| 文件 | 内容 |
|---|---|
| `content-contract.json` | 目的、观众、需求、时长、场景、核心命题、证据、未知项 |
| `design-spec.json` | Visual Thesis、色彩 / 字体 / 间距 / 形状 / 材料令牌、Do / Don't、反 AI 负面清单 |
| `page-plan.json` | 逐页 claim、role、real_copy、visual_model、source、状态和审稿记录；顶层写 `"preset": "launch"` 或 `"luminous"` |
| `visual-manifest.json` | Frame Contract、图片焦点、负空间、机器 QA、真实渲染证据 |

## 验收标准

**回归测试（2026-12-04 实测）：**

```bash
cd skills/keynote-ppt
node scripts/test_skill.cjs
# 81 PASS，exit 0，All skill regression tests passed.
```

测试覆盖：存在性检查、静态校验（deck、method ledger、page plan、颜色令牌、设计 adherence）、提示词卡密度、渲染器（远程图片失败拒绝、无效 contract 拒绝）、launch 审计（upscale / 碰撞 / 裁切拦截、干净页通过）、参考重建与引擎完整性等共 81 项。

**运行环境要求：** Node.js（实测 v24）、Python 3；渲染与审计步骤需要 `playwright`、`sharp` 与一个 Chromium（Playwright 自带的 headless shell 即可）。`audit_launch_page.cjs` 会自动在 `~/.cache/ms-playwright` 下寻找 headless shell，不要把 `LAUNCH_AUDIT_BROWSER` 指到别的浏览器上。

**发布门槛（出现任一项不得交付）：** 只有排版、没有能复述内容的图形或证据；三个方向只是换色 / 换字体；封面像网页 hero、正文像 dashboard 卡片墙；线条和小字没有语义；图片主体被裁坏或蒙版掩盖低质素材；动画关闭后内容不完整；浏览器截图、联系表、证据哈希或逐页审稿缺失；设计规范中没有的颜色、字体、圆角、阴影被临时发明；可编辑交付实际是整页位图；`audit_launch_page.cjs` 仍有 FAIL，或交付说明没有列出自写文案与当前字体是预览字体还是交付字体。

**机器通过不等于好看。** 浏览器全尺寸截图、联系表、逐页审稿和至少一次修改缺一不可。

## 安装与使用

```bash
# 安装（仓库主 skill）
npx skills add 85huangjiaying/keynote-ppt
```

本地校验：

```bash
cd skills/keynote-ppt
node scripts/test_skill.cjs          # 回归测试，81 项

# 做一页发布会页面时的常用校验
node scripts/validate_deck.cjs index.html
node scripts/audit_launch_page.cjs index.html --dpr 2
node scripts/lint_design_adherence.cjs index.html design-spec.json --strict
node scripts/render_slides.cjs index.html slides [props.json]
python3 scripts/apply_render_evidence.py visual-manifest.json slides/render-evidence.json
python3 scripts/lint_visual_manifest.py visual-manifest.json
```

只读取当前任务需要的文件（渐进加载）：完整规则总集见 `references/full-production-system.md`；发布会实战教训先读 `references/launch-lessons.md`；生成阶段的唯一参考形态是 `references/launch-prompt-cards/INDEX.md` 的结构化提示词卡。

## 文件说明

约 649 个文件（不含 test 运行产生的临时文件）：

```text
skills/keynote-ppt/
├── SKILL.md                  # 主规则（渐进加载路由，210 行）
├── openai.yaml               # OpenAI agent 接口（根目录）
├── agents/openai.yaml        # OpenAI agent 接口（规范路径）
├── references/               # 557 个文件
│   ├── *.md                  # 39 个方法论文档：内容策略、视觉系统、封面构图、
│   │                         #   语义图形、图片对象、令牌审计、发布门槛、复刻工作流等
│   ├── method-ledger.json    # 方法来源、吸收与拒绝项（42 条接受方法）
│   ├── presentation-quality-scorecard.json
│   ├── launch-lessons.md / launch-tokens.md / launch-archetypes.md
│   ├── launch-keynote-grammar.md / launch-luminous-grammar.md
│   ├── launch-technique-catalog.md   # 约 240 张真实发布会提炼的手法目录
│   ├── launch-prompt-cards/  # 22 个文件：INDEX.md、README.md、apl/PROGRESS.md、
│   │                         #   usr/ 19 张结构化提示词卡（usr:01–14，含 a/b/c 拆分）
│   └── visual-library/       # 494 个文件：两个 Pinterest 集合的目录与 460 条
│                             #   deep/*.json 14 维深度拆解（光感 261 + 数据图 199）
├── scripts/                  # 18 个校验与渲染脚本（10 个 .cjs + 8 个 .py）
│   ├── test_skill.cjs        # 回归测试（81 项）
│   ├── render_slides.cjs / audit_launch_page.cjs / audit_luminous_render.py
│   ├── validate_deck.cjs / validate_frame_props.cjs / run_frame_stress.cjs
│   ├── lint_page_plan.py / lint_method_ledger.cjs / lint_design_adherence.cjs
│   ├── lint_visual_manifest.py / lint_reference_analysis.py
│   └── apply_render_evidence.py / build_reference_analysis.py / measure_reference.py
│       / check_color_tokens.cjs / check_layout_density.py / compare_reference_render.cjs
└── assets/                   # 71 个文件
    ├── *.json                # 9 个项目模板：content/design-spec/page-plan/
    │                         #   visual-manifest、frame 压力测试、图片三向比稿等
    ├── html-starter/         # style-preview-example.html（系统预览起点）
    ├── launch-keynote/       # 6 个文件：22 页发布会模板 + 32 页光感模板、
    │                         #   launch-tokens.css、launch-archetypes.css、
    │                         #   launch-luminous.css、launch-luminous.js
    ├── reference-reconstruction/  # 4 个黑蓝重建范例（cover / system-preview / full-system）
    ├── fonts/                # 17 个文件：Barlow Condensed、Inter、Noto Sans SC、
    │                         #   Source Code Pro 的 13 个 .woff2 + 4 个 LICENSE
    └── visualization-engines/     # 34 个文件，两个嵌套引擎
        ├── blueprint-svg-motion/       # Blueprint SVG Motion V5.2（28 个文件）：
        │                               #   SKILL.md、README、ten-principles-v5、
        │                               #   tools/ 8 个脚本、qa-v5.2/、examples-v5/ 11 页
        └── editorial-concept-diagram/  # 概念图引擎（5 个文件）：SKILL.md、README、
                                        #   templates/、examples/、references/
```

### 已知限制

- `references/launch-prompt-cards/` 目前只有 usr 01–14 共 19 张卡（恰好达到 test 下限）；apl 001–148 尚未转写，完成 0 / 148，见 `apl/PROGRESS.md`
- `references/visual-library/` 只有 460 条 JSON 分析记录，没有原图；原图按 skill 规定只用于学习，不得进入交付物
- `assets/launch-keynote/` 的 5 个模板文件不在 test 的检查范围内，通过 test 不等于 launch 路由已验证，需人工核验
- 14 个 `.woff2` 字体文件是二进制，不在本次 GitHub 文本推送里，需之后通过 GitHub 网页上传补上；各字体的 LICENSE 文本已包含在仓库里

## License

MIT — 见仓库根目录 `LICENSE`。
