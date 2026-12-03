---
name: keynote-ppt
description: 科技/数码发布会 Keynote 与光感数据可视化优先：黑底舞台、巨型数字、敌我不对称、去轴图表、Bento 总结，以及“光即数据”的发光曲线、光锥漏斗、收束光束、行星边缘光、点阵地图与 HUD；内置 14 张发布会实测令牌、24 张光感拆解、460 张 Pinterest 参考图 14 维深度拆解（光感 261 + 数据图 199，按关系检索）和 54 页可渲染模板。同时保留通用能力：以 Content Contract、真实文案线框、Visual Thesis、语义图形、图片对象与美术总监审稿制作高完成度 PPT；默认从 3 个真实封面方向进入 5 页系统预览，再扩展为 HTML、PNG 或可编辑 PPTX。适用于 AI/Agent、科技史、趋势研究、职场汇报、学术答辩、城市文化、品牌介绍、产品发布、数据叙事、提案路演、参考图复刻、图片裁切/贴纸化和现有演示改造；强调主体保真、固定画布、可验证渲染、内容原生视觉、去网页味和去 AI 套路，不自动套用深色科技风或拼贴风。
---

# Keynote PPT

> 基于 tech-history-ppt-designer v22 改造。新增「发布会」路由与 preset；其余流程、必需产物和 QA 脚本不变。

## 任务

把原始材料变成一套可讲、可读、可复述、可验证的演示。先解决结论、证据、关系与叙事，再建立视觉语言；把 HTML 当固定画布的合成工具，不当网页。

默认入口：`Content Contract → Visual Thesis → 3 个真实封面方向 → 5 页系统预览 → 完整套系 → 可编辑交付`。

## 不可妥协

1. 一页一个完整结论；标题优先写结论，不写栏目名。
2. 视觉主体必须解释内容。没有语义的渐变、点阵、网格、细线、小字、假 UI、发光边框和卡片墙一律删除。
3. 渐变、点阵、三维、纹理、生成图可以用，但必须编码状态、密度、连接、时间、尺度或材料；不能只是“科技感”。发布会 preset 下，蓝紫渐变、发光、卡片也允许，但必须编码「我方 / 最新 / 当前 / 方向」之一，见下方路由。
4. 固定画布、静态终态优先。动画关闭后页面仍须完整成立。
5. 先真实文案线框，后视觉上妆。确认后的线框锁定位置、层级与文案；视觉阶段不得偷偷重画结构。
6. 图片先确定角色、裁切、焦点和占位，再进入排版。参考图与生成图不是背景填充物。
7. 图片可以成为摄影贴纸、证据框、材料拼贴或连续场景，但必须先写 Image Object Contract；贴纸化不是默认滤镜，人脸、标签、屏幕与证据默认保真。
8. 机器通过不等于好看；浏览器全尺寸截图、联系表、逐页审稿和至少一次修改缺一不可。
9. 不虚构事实、来源、数据、客户、奖项或产品能力。找不到证据时显式标记待核实。
10. 给用户看之前，逐条核对本页引用的提示词卡里的「自检」段，并按 `references/launch-lessons.md` §9–§10 全维度审稿、自评打分；用户指出一个问题时按“以点带面”在所有维度找同类，一次改完并把整类教训写回 skill。
11. skill 里的模板只收两类：对着一张具体原图精确复刻的页面，或使用真实素材的页面。自己发挥的"示范页"一律不进 skill（2026-10-13 一组自制手法模板被用户评为"太差"后撤除）。需要图片的原型（照片墙、透视地板、三图、全景、Bento 主视觉）没有真实素材时不要选；模板里的"放真实图片"虚线框只是占位，渲染出来仍是虚线框的页面不得交付。
12. 发布会页面交付前必须跑 `node scripts/audit_launch_page.cjs index.html --dpr <目标输出倍率>`，FAIL 清零后才给用户看；WARN 逐条处理或在交付说明里写明原因。规则见 `references/launch-lessons.md` §16：素材按输出倍率算放大；主格放产品本身不放装饰色块；页面写的数和放的图一致（`data-count`）；分清预览字体与交付字体；自写文案加 `data-copy-source="authored"` 并在交付说明里逐条列出。
13. **生成阶段只读结构化提示词卡，不读参考原图。** 参考原图只在建库阶段看一次，按 `references/launch-prompt-cards/README.md` 的标准转写成提示词卡（14 维拆解 + ≥1000 字、带 px 坐标、hex 颜色、字号字重、素材槽、禁止清单和自检的 prompt）；做页面时以卡的 prompt 为骨架换成真实内容。卡不存在、不标准或信息太少时，先补卡、加字数和信息密度，再生成；不能临时打开原图凑。`page-plan.json` 每页的 `visual_contract.reference_cards` 写所用卡号（`usr:01`、`apl:017`、`pin:073`、`dv:012`），`lint_page_plan.py` 会校验卡存在且达标。用户自己的素材（产品图、截图、照片）不是参考图，仍要打开检查裁切和焦点。

## 路由

先判断任务类型，只加载相应参考：

- **发布会与光感两条路由的共同入口**：生成任何一页之前先读 `references/why-it-works.md`（从 300 张参考图蒸馏的十条根法则、关系 → 形查表、降级手段、三个推导示例）。`page-plan.json` 顶层写 `"preset": "launch"` 或 `"luminous"`，每页从 wireframe 起必须写 `visual_contract`（relation / form / encoding / focus / demoted），`lint_page_plan.py` 会校验。顺序固定：写关系 → 查表选形 → 定编码 → 定唯一的光 → 降级其余 → 字退后。渲染后用 `scripts/audit_luminous_render.py` 确认主光落在结论上。

- **发布会 Keynote（产品发布、跑分对比、品牌实力、软件功能；用户说“苹果风”“小米华为那种发布会”也走这里，不走光感路由）**：先读 `references/launch-lessons.md`（用户逐版打分 20→40→45 的实战教训：数字当主角、一页 ≤3 块、发布会级字体、至少四档字重、负字距与单位贴基线、渲染坑），按 `references/launch-prompt-cards/INDEX.md` 选提示词卡（14 张用户原图 `usr:01–14`、苹果总结页 `apl:001–148`），以卡的 prompt 为骨架；按"这一页要表达什么"查 `references/launch-technique-catalog.md`（约 240 张真实发布会提炼的颜色、插画字、数字语境、版式、笔调、素材手法全集，带图号），每条手法的图号对应一张提示词卡，读卡，不开原图；再读 `references/launch-keynote-grammar.md`（14 张参考图逐图拆解与文字规格表）、`references/launch-tokens.md`（背景、5 级灰阶、强调渐变、字体字重人格、字号阶梯、线、动效）、`references/launch-archetypes.md`（页面原型选型）。从 `assets/launch-keynote/launch-keynote-templates.html`（22 页原型模板，复制需要的 `<section>`）+ `launch-tokens.css` + `launch-archetypes.css` 起步，不在页面里临时发明颜色、字号和字重。一套演示只选一种大数字字重人格（Light / Heavy / Medium）。
  - 每页只有一个亮点；我方 / 最新 / 当前与他者 / 旧 / 其余之间至少同时用 3 种不对称手段（灰阶降两级、字重降 200、渐变 vs 平涂、有光 vs 无光、尺寸 1.5–2.2 倍、位置、指针线）。不写“领先”“胜出”，不给对手用红色。
  - 图表去轴，只留基准线、终点、对比条；坐标只在表示容量或时间时出现。条长、点径必须与数值成比例。
  - 免责、来源、测试条件用 `--fs-legal` 以上、`--ink-4` 以上，必须真实可读。数据没有出处时标“待核实”，不能编。
  - 发光、背景光只能来自本页强调色，并落在我方一侧。
  - 渐变数字的同级标签用 `p:not(.num)` 之类的选择器，避免灰色标签样式覆盖 `.grad-text` 的透明文字色。
- **光感可视化（AI / 模型能力、技术架构、数据洞察、品牌开场与海报）**：先读 `references/launch-luminous-grammar.md`（20 张光感参考图 L01–L20、用户追加 4 张 L21–L24、Pinterest 推荐流 16 个家族 F1–F16 与“光感页审稿 10 问”），需要更多参考时查 `references/visual-library/pinterest-669277194642234337/CATALOG.md`（261 张逐图目录，A/B/C 评级；按内容关系找参考图时先查同目录 `deep/INDEX.md`（按关系键分组，列 A/B/C 与家族），再读 `analysis/` 下对应编号段的 14 维深度拆解、复刻提示词与 `scripts/measure_reference.py` 像素测量；数据图另有 199 张的 `references/visual-library/pinterest-search-dataviz/`（同样先查 `deep/INDEX.md`）；原图在 skill 包外 `~/.claude/skill-libraries/launch-keynote-visual-library/`，只用于学习，不得进入交付物）。从 `assets/launch-keynote/launch-luminous-templates.html`（32 页）起步，图形由 `launch-luminous.js` 按 `data-render` 绘制，数据写在 canvas 的 `data-*` 里。
  - 光 = 数值：最亮的点必须是本页结论；光源要能在画面里指出来；背景近黑且没有自己的渐变。
  - 体积（模糊）负责情绪，锐线负责精度，二者必须是同一个形状；数据形状（宽度、层数、点数、山高）与真实数值成比例。
  - 文字永远比光安静：白或灰、细体或常规体，不发光、不加渐变。
  - AI 生成参考图的坐标刻度是乱码，只学光和构图，禁止照搬刻度和数字；C 级大屏元素（金属底座、多色立体圆盘、蓝色发光图标堆）禁止使用。
  - 发布会数据页（克制、不对称）与光感页（光即数据）可以混用，但一套演示最多两种透视角，背景黑度统一。
- **全新创作**：默认走 3 个方向和 5 页系统预览。
- **参考图/参考 PPT 复刻**：先建立 Golden Source 与 Reconstruction Contract；追求构图、裁切、层级和材料行为，不只抄颜色。
- **现有 PPT 改造**：保留内容事实和必要版式约束，重建信息层级、视觉主体与母版系统。
- **锁定模板填充**：不得擅自移动锁定元素；只在允许的占位区内完成内容和图片适配。
- **可编辑 PPTX**：先完成 HTML/PNG 视觉确认，再用 `pptx` skill（Claude）或 `Presentations` + `@oai/artifact-tool`（Codex）重建可编辑对象；不得把整页截图伪装成可编辑。发布会默认只交 HTML/PNG。
- **长篇/数据/机制型演示**：优先语义图形、证据页和数据结论，不强行套用封面式构图。

## 必需产物

项目至少维护四个文件：

1. `content-contract.json`：目的、观众、需求、时长、场景、核心命题、证据、未知项。
2. `design-spec.json`：Visual Thesis、色彩/字体/间距/形状/材料令牌、Do/Don't、反 AI 负面清单。
3. `page-plan.json`：逐页 claim、role、real_copy、visual_model、source、状态和审稿记录。
4. `visual-manifest.json`：Frame Contract、图片焦点、负空间、机器 QA、真实渲染证据。

模板位于 `assets/`。字段解释见：

- `references/storyboard-and-review-loop.md`
- `references/parameterized-frame-and-stress-testing.md`
- `references/design-adherence-and-token-audit.md`
- `references/frame-first-static-composition.md`

## 生产流程

### 1. Content Contract

记录演讲目的、观众属性、观众需求、时长、使用环境、交付格式和成功标准。区分“我想讲什么”与“观众为什么要听”。

把材料整理为：`claim → evidence → implication`。删除口语填充、重复主语、无关营销和无法核验的套话；涉及引流、获客、社群福利、课程促销的内容默认过滤，除非它们本身就是用户要讲的主题。

### 2. 页面叙事与 Diagram Contract

给每页分配一种角色：`cover / section / claim / evidence / comparison / mechanism / data / case / closure`。

需要图形解释时先写：

- title-independent claim
- entities / roles
- relations + verbs
- geometry archetype
- invariants / simplifications
- title 隐藏后仍能否复述关系

详细方法见 `references/content-strategy-and-visualization.md` 与 `references/semantic-diagram-and-mechanism-visualization.md`。

### 3. Visual Thesis 与三个真实方向

每个方向都使用用户的真实标题、副标题和核心内容，不用占位符。方向之间必须同时改变至少三项：概念隐喻、材料媒介、构图模型、字体人格、主视觉资产模式。

每个方向交付一张真实封面，不交 moodboard、配色卡或网页组件样板。封面优先解决：信息预算、视觉重量、标题与材料对象的对抗、局部能量、边界元素和负空间。

### 4. 五页系统预览

选定方向后至少制作：封面、结构/机制、证据/数据、案例/对比、收束页。五页必须证明同一视觉语言能承受不同内容密度，而不是五张同构卡片。

先把五页做成**真实文案线框**：背景与墨色 + 一个焦点色；真实标题、数据、标签放在最终位置；图片/图表/机制用朴素块表示；不加装饰、特效和动效。线框确认后锁定构图。

### 5. Frame Contract 与参数边界

每页声明静态终态、第一焦点、宏/中/微观尺度、可编辑参数和锁定不变量。参数只能替换内容、数值、图像和被允许的色彩；不得改写语义拓扑、主锚点和阅读顺序。

用 `data-prop-id` 暴露可替换内容，使用 `scripts/run_frame_stress.cjs` 对短/长标题、最少/最多条目、无图、宽图和高图做压力测试。不要靠无限缩字救版面。

参数在渲染前必须通过 `scripts/validate_frame_props.cjs`；拒绝额外字段、越界长度和远程必需资产。

### 6. 视觉构建

使用固定像素画布。单一画布可以使用 px；需要多个比例时建立兼容版式或 frame-relative 单位，并为每个比例重新验收。主内容优先 grid/flex；absolute 用于明确的层叠、裁切和艺术构图。

图片必须声明：slot、subject bbox、focal point、object-position、must-preserve、mask direction、source/license。需要裁切、抠图、贴纸化、材料拼贴或跨层遮挡时，再声明 object mode、integrity lock、extraction mode、edge language、support substrate、shadow geometry、texture scope 与 family id。先用同一张代表图做 documentary / photographic object / material collage 三向 Bake-off，再扩展全套；见 `references/image-object-and-sticker-treatment.md`、`references/image-treatment-and-compositing.md` 与 `references/subject-aware-image-compositing.md`。

人物、产品和证据遵循保真锁：不重绘人脸，不改产品形状和标签，不把半调与颗粒铺到皮肤、屏幕、铭文或数据上。人物与器物可做 alpha cutout；报纸、截图和原始文件优先保留 crop。贴纸只在 Visual Thesis 需要物件化、拼贴或档案材料时使用，禁止每页固定白边、胶带、撕纸、彩屑和随机旋转。

所有可见小字都必须有信息职责：source、legal、object、action、data、navigation 或真实 status。所有独立线条都必须是 relation、axis、boundary、scale、measurement 或 trajectory。详见 `references/anti-ai-chrome-and-microcopy.md`。

### 7. 令牌审计与浏览器 QA

先运行快速静态验证，再运行真实浏览器渲染。渲染器会等待字体和图片、强制静态终态、检查越界/裁切/指定不重叠组、输出逐页 PNG、联系表、SHA-256 证据；发生错误时输出全页和局部问题裁切。

```bash
node scripts/validate_deck.cjs index.html
node scripts/audit_launch_page.cjs index.html --dpr 2
node scripts/lint_design_adherence.cjs index.html design-spec.json --strict
node scripts/render_slides.cjs index.html slides [props.json]
python3 scripts/apply_render_evidence.py visual-manifest.json slides/render-evidence.json
python3 scripts/lint_visual_manifest.py visual-manifest.json
```

逐页人工确认后再执行：

```bash
python3 scripts/apply_render_evidence.py visual-manifest.json slides/render-evidence.json --mark-reviewed
```

### 8. 美术总监审稿

依次看：

1. 缩略图：第一焦点、节奏、重复版式、整套色块分布。
2. 灰度图：视觉重量、层级、是否靠高饱和度硬撑。
3. 25% / 投影距离：标题、关键数据、核心关系是否可读。
4. 100%：裁切、字重、细线、小字、锯齿、蒙版、像素边缘。
5. 语义图形：隐藏标题后能否复述关系；箭头是否有动词；机制是否因果正确。
6. 反 AI：是否出现线条 + 无意义小字、假控制台、默认蓝紫渐变、重复卡片、平均分配、过多圆角容器。
7. 发布会不对称：遮住标题后，能否一眼看出谁是我方、哪个最新、哪个是当前；光是否只落在我方一侧；大数字与标签字号比是否在 4–5 倍。
8. 光感页：逐条过 `launch-luminous-grammar.md` §6 的“光感页审稿 10 问”，第 10 问（关掉发光后仍能读懂）不通过即退回。

每页至少记录一个判断；有问题只改被点名的页面，不趁机推翻已确认系统。

### 9. 可编辑导出

视觉通过后再导出。图片可作为媒体资产，文本、基本形状、图表、表格和关键逻辑图尽量原生可编辑。导出后重新渲染 PPTX，与 HTML 预览逐页比对；记录不可编辑的例外及原因。

## 发布门槛

出现任一项不得交付：

- 只有排版，没有能复述内容的图形或证据；
- 三个方向只是换色/换字体；
- 封面像网页 hero，正文像 dashboard 卡片墙；
- 线条和小字没有语义；
- 图片主体被裁坏、硬边明显或蒙版掩盖低质素材；
- 动画关闭后内容不完整；
- 浏览器截图、联系表、证据哈希或逐页审稿缺失；
- 设计规范中没有的颜色、字体、圆角、阴影被临时发明；
- 一处视觉语言贯穿所有题材，科技史 preset 被误当通用模板；
- 可编辑交付实际是整页位图；
- `audit_launch_page.cjs` 仍有 FAIL，或交付说明没有列出自写文案与当前字体是预览字体还是交付字体。

## 渐进加载

只读取当前任务需要的文件：

- 完整的旧版详细规则总集：`references/full-production-system.md`
- 受众、结构、内容提炼：`references/audience-expectation-and-narrative.md`、`references/content-strategy-and-visualization.md`
- 创意方向与美术命题：`references/creative-direction-and-memorability.md`、`references/art-direction.md`
- 真实文案线框、状态、评论和 AX：`references/storyboard-and-review-loop.md`
- 固定画布、终态和渲染确定性：`references/frame-first-static-composition.md`
- 参数化、比例与压力测试：`references/parameterized-frame-and-stress-testing.md`
- 设计令牌和审计：`references/design-adherence-and-token-audit.md`
- 封面与人类设计感：`references/human-designed-cover-composition.md`
- 图形/机制：`references/semantic-diagram-and-mechanism-visualization.md`
- 图片对象、贴纸、裁切、蒙版：`references/image-object-and-sticker-treatment.md`、`references/image-treatment-and-compositing.md`、`references/subject-aware-image-compositing.md`
- 字体、版心、密度、色彩：`references/typography-and-text.md`、`references/canvas-and-layout.md`、`references/layout-density-and-negative-space.md`、`references/color-and-display.md`
- 参考图复刻：`references/reference-reconstruction-workflow.md`
- 交互与动效：`references/emil-craft-motion.md`
- 机器验证与发布：`references/validation-contract.md`、`references/presentation-release-gates.md`
- 方法来源、吸收与拒绝项：`references/method-ledger.json`
- 发布会实战教训（先读）：`references/launch-lessons.md`；交付前自动审查 `scripts/audit_launch_page.cjs`
- 发布会结构化提示词卡（生成阶段唯一的参考形态）：`references/launch-prompt-cards/INDEX.md`、写作规范 `references/launch-prompt-cards/README.md`
- 发布会手法目录（原图链接只供建库补卡）：`references/launch-technique-catalog.md`
- 发布会语法、令牌、原型：`references/launch-keynote-grammar.md`、`references/launch-tokens.md`、`references/launch-archetypes.md`；模板 `assets/launch-keynote/launch-keynote-templates.html`
- 光感可视化语法与参考库：`references/launch-luminous-grammar.md`、`references/visual-library/`；模板 `assets/launch-keynote/launch-luminous-templates.html`

## 验证 Skill

```bash
node scripts/test_skill.cjs
# 本地另用 skill-creator 的 quick_validate.py 校验一次（该工具在你本机，不随 skill 发布）
```
