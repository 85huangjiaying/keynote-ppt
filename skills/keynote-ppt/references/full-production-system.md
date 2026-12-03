# 完整生产规范

本文件保留 v20 的详细生产规则，供复杂任务按需读取。入口、路由和发布命令以根目录 `SKILL.md` 为准；本文件中的方法知识没有删除。

## 目标

先把原始内容转化为观众能快速理解的结论、证据与关系，再用 HTML 建立精确排版、图表和母版系统；用 gpt-image-2 只生成需要质感的背景或媒体资产，最后由真实浏览器按 Canvas Contract 渲染 PNG。用户确认风格后，调用 `Presentations` skill 与 `@oai/artifact-tool` 制作可编辑 PPTX。

核心能力是把内容转译为可观察的结构、路径、约束、状态和数量关系，再完成创意方向与视觉系统，不是效果堆叠。设计结果应像一套由内容编辑、信息设计师与美术总监共同控制的演示，而不是分页版 Word、网页组件、卡片墙或模板 gallery。取用成熟 HTML slide 工作流的预览、固定舞台、渐进加载和导出能力；取用锁定版式工作流的 golden source、图片槽位、中文排版、节奏规划和机器校验；拒绝无语义的卡片、色块、圆环、点阵与每页重新发明视觉 signature 的倾向。

本 Skill 不是禁令清单。渐变、点阵、网格、光效、圆环、三维、纹理和生成图都可以成为主视觉语言，只要它们准确编码状态、密度、连接、时间、尺度或材料。禁止的是换成任何科技主题仍然成立的默认装饰。质量目标是“准确 + 意外 + 必然”：视觉解释内容，同时提供非默认切入角度，并让观众觉得只有这套内容才配拥有这幅画面。

通用内核负责内容、受众、画布、排版、数据、素材授权和验证；科技史 / 历史档案只是一个条件化视觉 preset。只有用户内容、参考或明确方向需要时才加载该 preset。职场、学术、城市文化等任务按自身语境选择背景、材料与版式，不把示例风格当成默认答案。

加入 Emil Kowalski 的设计工程原则：好默认值胜过大量选项，不可见细节会累积成质感，视觉与动效必须属于同一种人格，每个动画都要能解释“为什么”。

不要直接模仿 OpenAI、Anthropic 或用户参考品牌。只吸收可迁移原则与结构证据。

## 规则级别

- **MUST**：文件完整性、授权边界、画布一致、数据诚实、可读性和模式交付数量等可验证契约。
- **DEFAULT**：母版数量、panel 比例、主体占比和揭示步数等保守起点；内容确有理由时记录 exception，不把数值当成审美真理。
- **DIAGNOSTIC**：百分比、字号倍数、透明度和光学修正范围只用于发现问题，必须以真实截图、投影、数据和观众理解验证。

## 渐进加载

1. 所有任务先读 [content-strategy-and-visualization.md](references/content-strategy-and-visualization.md)、[semantic-diagram-and-mechanism-visualization.md](references/semantic-diagram-and-mechanism-visualization.md)、[creative-direction-and-memorability.md](references/creative-direction-and-memorability.md)、[art-direction.md](references/art-direction.md)、[anti-ai-chrome-and-microcopy.md](references/anti-ai-chrome-and-microcopy.md) 与 [anti-ai-presentation-quality-and-postmortem.md](references/anti-ai-presentation-quality-and-postmortem.md)。
用户提供人类设计稿作为质量标杆，或任务包含封面 / 主视觉方向时，额外读取 [human-designed-cover-composition.md](references/human-designed-cover-composition.md)，提取信息预算、视觉重量、尺度断层、局部材料场和边缘回声；只迁移方法，不复制参考的品牌、Logo、物体或完整构图。用户明确要求复刻、照做或达到同等完成度时，再读取 [reference-reconstruction-workflow.md](references/reference-reconstruction-workflow.md)，进入可执行重建而不是继续写风格分析。
2. 页面主要解释抽象观点、角色关系、张力、闭环或层级时，完整读取 bundled [Editorial Concept Diagram engine](assets/visualization-engines/editorial-concept-diagram/SKILL.md)，并按其“核心命题 → 概念角色 → 几何原型 → 组件语法 → 自检”执行；不要只取粉彩和三角形外观。
3. 页面主要解释系统、算法、产品、Agent、状态转换、场、信号或机制动画时，完整读取 bundled [Blueprint SVG Motion engine](assets/visualization-engines/blueprint-svg-motion/SKILL.md) 与对应 research；需要可播放机制动画时使用其 `tools/` 和多状态 QA。先读 [engine integration guide](assets/visualization-engines/README.md) 处理与主 Skill 的优先级。
4. 用户提供教程笔记、课程转录、直播记录或大量 AI 总结并要求“内化”时，先读 [method-extraction-and-design-transfer.md](references/method-extraction-and-design-transfer.md)；需要新增或合并方法时再读 [method-ledger.json](references/method-ledger.json) 并运行 ledger lint。
5. 演讲、提案、路演、发布会、培训或汇报任务再读 [audience-expectation-and-narrative.md](references/audience-expectation-and-narrative.md)。
6. 职场、学术、城市文化、全图或多图表任务读 [context-specific-patterns.md](references/context-specific-patterns.md)。
7. 确认画布、版心或超宽屏结构时读 [canvas-and-layout.md](references/canvas-and-layout.md)。
8. 开始选择字体、组织标题或使用项目符号前读 [typography-and-text.md](references/typography-and-text.md)。开始分配页面空间、处理大块空白或支持层前，完整读取 [layout-density-and-negative-space.md](references/layout-density-and-negative-space.md)；复盘本次 Agent 长稿时可读 [agent-v20-layout-postmortem.md](references/agent-v20-layout-postmortem.md)。
9. 选择背景与配色前读 [color-and-display.md](references/color-and-display.md) 与 [anti-ai-color-language.md](references/anti-ai-color-language.md)。科技 / AI 主题不得自动使用蓝色向紫色的连续渐变；此规则不限制黑底、蓝光、紫光或发光本身。
10. 科技史 / 历史暗纹方向再读 [visual-system.md](references/visual-system.md)。
11. 需要图片裁切、蒙版、模糊、渐变、镂空字或等分图片版式时，完整读取 [image-treatment-and-compositing.md](references/image-treatment-and-compositing.md) 与 [subject-aware-image-compositing.md](references/subject-aware-image-compositing.md)。生成图进入页面前必须建立 Subject Contract，不能先排版再硬塞图片。
12. 开始写 HTML 时读 [frame-first-static-composition.md](references/frame-first-static-composition.md)、[html-image-workflow.md](references/html-image-workflow.md)、[validation-contract.md](references/validation-contract.md) 与 [presentation-release-gates.md](references/presentation-release-gates.md)。先建立固定画布的 Frame Composition Contract 和静态终态，再考虑动效或 PPTX；所有用户评审版必须保存 visual-manifest.json，并运行 `scripts/lint_visual_manifest.py`。该脚本必须核验截图路径、尺寸与 SHA-256，但仍不替代真实视觉检查。
13. 只有需要交互或非机制型动效时读 [emil-craft-motion.md](references/emil-craft-motion.md)；若项目内有原 `emil-design-eng` skill，再读原 Skill。机制动画优先遵循 Blueprint engine 的因果、状态与 QA 契约。
14. 需要新建或编辑 `.pptx` 时加载 `Presentations` skill。

不要在任务开始时一次加载所有参考文件。


## 反 AI 味与视觉发布总则（强制）

本 Skill 将“避免 AI 味”定义为可验证的内容与构图质量，而不是简单删除霓虹、点阵或圆角。以下优先级高于表面风格：

1. **语义职责**：每段文字、每条线、每个容器和每张图都有可说明的职责。
2. **主体意识**：图片必须先做多模态主体理解与 Subject Contract，再决定裁切、位置和遮罩。
3. **共享几何**：关系线、端点、节点和标签必须来自同一坐标系统，不能视觉上断裂。
4. **光学排版**：中文标题不用负字距；手动语义断行；标题、图形和正文之间有稳定安全区。
5. **连续材料场**：主视觉与页面底色连续，不出现硬矩形、白边、色差拼接缝或“随便拖上去”的图片。
6. **克制的文字与容器**：默认删除英文眉题、解释性小字、竖线 quote bar、takeaway 条、无职责 pill 和假毛玻璃。
7. **真实自检**：contact sheet 只检查节奏，不能替代 100% 单页与四边检查。未实际打开高风险页，不得声称自检或完成。
8. **空间有职责**：负空间必须有 focus / breathing / transition 等明确作用；无职责死区和为填空制造的卡片都属于未完成。
9. **静态终态优先**：每页先完成可独立理解的 resolved state。禁止借动画、hover、滚动或未来出现的元素弥补当前页面结构。
10. **Frame scale 而非 web scale**：第一视觉、证据和必要标签形成 macro / meso / micro 尺度角色；不得直接迁移网页字号、导航、状态栏、卡片栅格和弱对比边框。

### 致命缺陷

出现字叠字、文字裁切、主体意外偏出、图片硬边、关系线未连接节点、导出与预览明显不一致中的任意一项，或 reading-first 页面存在像遗漏模块一样的大矩形死区：

- 禁止发送给用户；
- 成品评分上限为 49 / 100；
- 必须重排或重裁，不允许只加深蒙版掩盖问题。

### 评分门槛

- 内部草稿：允许低于 65，但必须明确是草稿；
- 用户评审版：≥ 75 且无致命缺陷；
- 正式完成版：≥ 85；
- 评分维度与权重见 `references/presentation-quality-scorecard.json`。

## 输出模式

### 模式 A：方向探索

用户没有 golden source、品牌母版或已确认的具体构图时，生成 3 个真实封面方向。用户只给出“黑色、点阵、渐变、科技感”等表面语言，仍然需要在该语言内部探索 3 个不同世界观；表面风格不是完整创意方向。先从内容张力提出至少 5 个候选隐喻，再选择 3 个方向。三个方向使用相同的真实标题与副标题，任意两个方向至少在 `concept_metaphor`、`material_medium`、`composition_model`、`type_personality` 四项中的三项不同，并分别声明唯一 `data-direction` 与各自的 `hero_asset_mode`。不得在画面中出现“方案 A”“模板”“preview”等流程文字。

三个方向若都只是“大字 + 细线 + 换配色”，或都依赖相同媒介与空间构图，属于 Safe Trio，必须重做。方向探索不是给同一版式换皮，而是验证三种不同的内容隐喻、材料世界与观看方式。

只有用户已有明确参考、品牌规范、已确认的视觉命题 / 构图或 golden source 时才跳过本模式。用户要求直接完成时，在内部渲染三方向、按美术总监评分自动选择最高分方向，不把选择成本转嫁给用户。

### 模式 B：五页系统预览

默认生成 5 张 16:9 PNG；已知真实屏幕比例时按 Canvas Contract 使用自定义比例。五个槽位按内容关系选择，不为凑类型制造不存在的时间轴或数据：

1. 封面 / 主视觉
2. 导航、章节、过程或时间关系页
3. 主证据、数据图表或关键说明页
4. 比较、结构、案例或文档证据页
5. 结论 / 引语页

同时保留 HTML 源文件、每页 PNG 和一个总览图。五页是同一系统的不同内容轮廓，不是五套模板。

### 模式 C：可编辑模板

用户确认方向后生成可编辑 PPTX。文字、图表、时间轴、页码和关键线条保持可编辑；仅把生成式背景和复杂纹理作为位图。除非用户明确接受，不把每页压成一张不可编辑截图。

## 工作流

### 1. 识别任务与密度

判断是新建、参考稿重设计还是现有 HTML / PPTX 增强；判断主要用于现场演讲还是异步阅读：

| 密度 | 行为 |
| --- | --- |
| `speaker-led` | 一页一个观点，1–3 个支持信息，更大字号与更多负空间 |
| `reading-first` | 页面自解释，允许更密集图表、表格和注释，但不缩小到难读 |

信息不足但不影响开工时做保守假设。不要把轻微缺口变成冗长问卷。

同时判断整套长度与结构复杂度：短于约 10 页且只有一条叙事路径时不强制目录；超过约 10 页、超过 3 个部分或存在复杂跳转时，先建立全局地图与章节节奏。

建立 Delivery Contract：确认投影 / LED / 浏览器、环境光、观看距离、是否录播、主要图片或界面明暗。未知时同时检查标准屏幕与亮环境泛白状态，不默认深色背景在所有场地都成立。

建立 Canvas Contract：确认屏幕比例、逻辑尺寸、版心、安全区、演讲者 / 直播遮挡和全幅媒体规则。默认 `1600×900`；超宽、4:3 或竖屏按真实比例计算逻辑像素，不拉伸 16:9 页面。

建立 Negative Space Contract：记录标题、主内容、主视觉的归一化包围盒；标记有职责负空间与无职责死区；声明视觉重量、支持层数量与重复模块签名。发现死区时，必须先放大 / 移动主结构或改变页面轮廓，再考虑加入一层语义支持；禁止直接用三卡片、小字或 pill 填空。详细规则见 [layout-density-and-negative-space.md](references/layout-density-and-negative-space.md)。

### 2. 建立 Content Contract

先完整阅读内容，不按原文段落分页。记录受众、场合、决策目标、原文意图、一句话 thesis、证据标准、口述 / 页面分工和阅读路径。

对每个候选页面执行：

```text
原始内容 → 核心目的 → 一句话结论 → 必要证据 → 内容关系 → 视觉语法 → 口述 / 页面分工
```

提炼必须保留原意、主语、方向、范围和限定条件。根据时间、比较、包含、因果、流程、空间或证据选择图形，不把 Word 段落分页，也不把所有名词变成图标。无法写出一句完整结论的页面继续理解，不进入排版。

说服或现场演讲任务追加 Expectation Contract：记录希望观众采取的行动、受众角色、当前判断、真实需求、预期疑虑、决策约束、证据顺序、演讲语气和 Core / Support / Optional 三档时长。决策者优先收益、风险和先例；执行者优先责任、依赖和验收，不能共用一套内容。

### 3. 建立 Golden Source 与 Reference Contract

如果用户给了 PPT、图片、设计规范或品牌资料：

1. 逐页/逐图查看，不只读文本或文件名。
2. 选 1–3 个最能代表质量的页面作为 golden source。
3. 记录标题轴、字体角色、背景材料、页码、图片裁切、图表语法和负空间。
4. 区分“应继承的系统”与“只属于参考内容的偶然元素”。
5. 对封面参考额外记录信息角色、三档尺度、主重心 / 反重心、实心与空心层级、底色负空间、局部高色度区域、主材料对象和越界回声。

建立简短 Contract：

```yaml
layout_anchor: one-golden-layout
material_anchor: archival-or-brand-surface
data_anchor: direct-label-chart
image_anchor: real-product-or-documentary
negative_reference: cards-pills-orbs-dashboard-chrome
```

只允许一个 Layout Anchor。材料参考不能覆盖信息结构。

如果输入是课程笔记、AI 总结或直播转录，先按方法提取契约处理：过滤公众号、社群、优惠、抽奖、引流、获客、招聘、接单、插件菜单和案例旧数据；只保留问题、机制、适用条件、失败模式与验证方法。固定透明度、字号倍数、黄金比例、动画数量和阴影参数只能作为案例值，不能升级为规范。

用户要求复刻参考稿时，追加 Reconstruction Contract，并声明 `faithful-rebuild|system-transfer|inspired-direction`。`faithful-rebuild` 记录画布、标题基线、主要包围盒、归一化坐标、旋转、遮挡、裁切窗口、图片焦点与层叠顺序；`system-transfer` 保留这些结构证据但替换品牌和内容资产。先按大轮廓重建，再用同尺寸叠图和差异图迭代；分析文字不能代替渲染结果。可运行 `assets/reference-reconstruction/black-blue-cover-rebuild.html` 查看单页重建，也可运行 `black-blue-system-preview.html` 检查同一视觉系统如何延展为五种页面轮廓。

### 4. 建立 Creative Contract

在写视觉命题前先生成创意，不从配色或版式开始。记录：

```yaml
content_tension: 内容中最值得被看见的矛盾、变化或关系
audience_afterimage: 观众离场后应记住的一幅画面
concept_metaphor: 内容原生的视觉隐喻
material_medium: 视觉世界的主要媒介
composition_model: 连续场、证据裁切、尺度断裂、空间剖面、纪实序列等
type_personality: 字体与语言的人格
hero_asset_mode: real-evidence|generated-concept|custom-illustration|data-hero|typographic-experiment|none-justified
signature_visual: 可复述、可变化、不可随意替换的视觉语法
visual_state_map: Signature Visual 在封面、揭示、证据、峰值与收束页分别发生什么状态变化
semantic_texture_map: 点阵、网格、渐变、光效或纹理分别编码什么变量，并在哪些页面增强、稀释或消失
peak_page: 全套唯一的视觉峰值页，以及它为何值得使用最大尺度或最强对比
creative_risk: 一个可能失败但值得尝试的非默认决定，以及失败时的降级方案
rhythm_plan: quiet→tension→reveal→evidence→peak→closure
positive_reference_evidence: 每个参考只记录一个可迁移原因
```

至少提出 5 个候选隐喻，再选 3 个方向或 1 个主方向。主动做 Hero Asset Decision；`none-justified` 必须解释为什么没有主资产更准确，以及视觉张力由什么承担。“没有合适图片”不是理由。

为全套确定一个 Signature Visual：在封面建立，在 2–4 个关键节点发生状态变化，其余页面不强行重复。先写 `visual_state_map`，禁止把同一圆环、点阵或光斑缩放后跨页重复。它必须来自内容机制；例如 Agent 可使用“Context 点阵场 → 激活轨迹 → 工具执行 → 反馈折返 → 越过下一步边界”，点阵、渐变、断点与回环分别表达信息颗粒、状态迁移、行动和反馈，而不是泛科技背景。

详细方法与审稿标准见 [creative-direction-and-memorability.md](references/creative-direction-and-memorability.md)。

### 5. 建立 Diagram Contract 与可视化模型

对每个 `data-focus="diagram"` 的页面，先选择 `concept-geometry`、`mechanism-plate`、`evidence-view` 或 `quantitative-view`，再填写 Diagram Contract：

```yaml
visualization_mode: concept-geometry|mechanism-plate|evidence-view|quantitative-view
page_claim: 隐藏标题后仍应被图形说明的完整判断
entities: [对象或概念角色]
relations:
  - from: A
    verb: 选择|约束|转换|反馈|包含|比较
    to: B
geometry_archetype: triangle|spectrum|loop|ladder|intersection|path|layers|custom
functional_goal: 输入如何变成输出
parts: [机制页的功能部件]
constraints: [共享锚点、边界、权限、顺序、停止条件]
state_sequence: [rest, trigger, action, observation, stop]
invariants: [任何状态下都必须成立的关系]
declared_simplification: 未被模拟的细节与模型精度
claim_without_title: 遮住标题后可复述的图形关系
```

`concept-geometry` 先提炼一个核心命题、2–5 个角色与带动词的关系，再选择三角、光谱、循环、阶梯、交集、路径或边界等几何原型。使用结构骨架、语义轨道、真实端点、动词箭头、贴近对象的角色标签和一句机制说明；不要用卡片、图标或中心圆替代关系。

`mechanism-plate` 必须说明精确对象、功能目标、固定部件、可变状态或信号、约束、状态序列、不变量与简化边界。原因到达相关部件后结果才能出现；固定部件保持固定；共享接口必须来自同一锚点。静态 PPT 使用关键状态、局部放大或一条完整因果轨迹，不依赖动画补全机制。

抽象框架或系统机制是主要内容时，每个主章节至少有一页在遮住标题和说明段后仍能让不了解原稿的人复述主要关系。风格 token 只能改变颜色、线宽、字体与材料，不能替代或篡改图形拓扑。

Agent 主题不得只画“LLM 中心圆 + 外围名词”。优先显示有限 Context Window、模型决策、Action Boundary、Tool / Environment、Observation Return、Control Token，以及 Harness 的权限、状态、恢复、验证、预算与停止约束。

详细模式、组件语法、Agent 示例和验收方法见 [semantic-diagram-and-mechanism-visualization.md](references/semantic-diagram-and-mechanism-visualization.md)。

同时建立 Visible Text Contract。每个可见文字只能承担 `claim|evidence|object-label|action-label|data-label|source|navigation|taxonomy|legal|required-status` 中的一种职责。默认零装饰微文案；`FIELD GUIDE`、`NEXT STEP`、`SYSTEM MAP`、`KEY INSIGHT` 等气氛标签，即使“看起来像科技”，也不能进入画面。小字重要就放大进入层级，不重要就删除，不允许用看不清的灰色解释填空。真实的同级领域分类可以作为 `taxonomy` 沿外围形成一个共享对齐带，但不能退化成单个眉题。

每条独立线只能编码 `relation|axis|boundary|scale|measurement|trajectory`。标题下划线、角落短线和“线 + 极小等宽英文”组合若删除后不损失结论、关系、证据或阅读顺序，必须删除。英文只保留产品 / API / 代码 / 标准 / 专名或比中文更准确的术语；不得机械翻译中文标题来制造界面感。详细角色、标注方式与删除测试见 [anti-ai-chrome-and-microcopy.md](references/anti-ai-chrome-and-microcopy.md)。

### 6. 写视觉命题与页面计划

用一句话约束方向，例如：

```text
像一份被未来重新扫描的文明档案：黑墨、纸白与氧化铜服务于一条清晰的数据叙事。
```

然后写表：

```text
页码 → 结构角色 → 内容结论 → Negative Space Contract → data-priority → 预计时长 → data-focus → visualization-mode → Diagram Contract → data-master → data-layout → 图片槽位 → 可见容器数
```

五页预览默认至少有 3 种 `data-layout`、4 种 `data-rhythm-beat`，整套默认只用 2–4 个 `data-master`。12 页以上的成稿至少形成 5 种可辨识的宏观轮廓，连续两页不得同时复用相同的左右分栏、同尺度标题与同位置主视觉。`speaker-led` 默认至少 60% 页面无可见 panel，`reading-first` 默认至少 40%；超出默认值时记录内容与阅读理由，不把比例当成普遍质量标准。

同时建立 Visual Language Matrix：定义颜色、字体、背景、图像、形状 / 效果和动效的角色与禁用默认值。再写 Semantic Intensity Map：标出每页的点阵密度、渐变跨度、亮区面积、线条能量与留白强度。统一的是角色、token 和行为，不是让每页出现相同形状、纹理或特效；背景纹理必须随叙事变化，不能成为整套等强度壁纸。

复用分为 Global master、Layout master 和 Slide override。字体、色彩、页码、来源等全局规则不在单页重复修补；封面、章节、分析、证据等同类页面由 layout 统一；只有内容特有的裁切、注释和数据允许单页覆盖。

完成页面计划后先做灰度缩略图分镜，为每页声明 `data-rhythm-beat`。在没有小字、纹理和光效时检查安静、张力、揭示、证据、峰值与收束是否形成变化；不得五页都使用同样的标题尺度、左右分栏、背景明度和内容密度。

### 7. 建立 Typography Contract

不要从旧模板直接复制字体名。先根据主题、受众、语言和密度选择 Display、Body、Data 角色，记录主字体、fallback、许可状态与交付策略；整套通常 2 个字体家族，确有机器语义时才增加 Mono，最多 3 个。

- 商务 / 现代优先中性黑体，温暖 / 家庭可用克制圆体，文化 / 历史可用宋体或复古 Display，文艺短引语可用楷体类。
- 个性字体只用于短标题或引语；正文、图表和来源优先可读性。
- 字体目录网站只用于发现和识别，授权以原始字库或官方发布源为准。
- 用真实最长标题、中英混排、年份和百分比试排；主字体缺失时 fallback 仍须保持版式。
- 项目符号只用于并列与从属关系，默认最多 2 级；时间、流程和比较应换成更合适的图形结构。

### 8. 先定视觉主体，再写 HTML

每页只选一个主阅读任务 `data-focus`：`type|image|chart|timeline|diagram|data|quote|table|map|matrix|formula|code|video|document`。主体占约 50%–75% 的注意力只是诊断起点；比较页可以有多个对象，但必须共同服务一个阅读问题。

同时建立 Frame Composition Contract：声明 `frame_role`、`claim`、`resolved_state`、`composition_posture`、`primary_focal`、归一化焦点包围盒、`macro|meso|micro` 尺度角色、内容区域、可编辑参数与不可破坏的构图不变量。设计系统只规定颜色、字体、材料和人格，不替页面选择布局。详细契约见 [frame-first-static-composition.md](references/frame-first-static-composition.md)。

先制作静态终态：`内容契约 → Frame Contract → 灰度语义骨架 → 静态 HTML → 浏览器截图 → 100% 单页检查 → 可选动效 / PPTX`。任何需要靠动画解释的机制必须在静态页中补充关键状态、轨迹或局部放大；关闭动画后仍须完整。

- 默认每页 `1600×900`；自定义屏按 Canvas Contract 固定统一逻辑尺寸。使用不可见列结构和与画布相称的内容边距。
- 先完成标题轴、内容轴、主体、页码和负空间，再处理纹理。
- 文字、数字、坐标轴、图例、时间轴使用 HTML/SVG，不交给图像模型。
- 默认零卡片；普通页最多 2 个有语义理由的可见容器。
- 默认不使用 slide 外框、胶囊标签、装饰圆环、渐变球、浏览器导航点、眉题式英文 kicker 和每页固定 mono 小字；若圆环、点阵、网格、渐变或光效确实编码内容，声明其 `data-meaning` 并纳入 Signature Visual。
- `<main>` 声明 `data-microcopy-policy="meaning-required"`。微型文字使用 `data-role="microcopy"` 与允许的 `data-purpose`；独立线条使用 `data-role="semantic-line"`、允许的 `data-purpose` 与明确 `data-meaning`。不允许用 `eyebrow|kicker|micro-label|tech-label|system-label` 等类名逃避语义声明。
- 没有图片时先重新检查 Hero Asset Decision。可以使用排版、数据、点阵场、渐变状态场或自绘 SVG 成立，但每个视觉原语必须能解释它编码了什么，不能用 CSS 抽象形状填空。
- `data-focus="diagram"` 的页面必须声明 `data-visual-model` 与 `data-claim-without-title`；所有主要结构写出 `data-role` 与 `data-meaning`。先渲染灰度语义图，再应用颜色、点阵、渐变或光效。
- 使用 `assets/html-starter/style-preview-example.html` 作为结构参考，不照抄内容。
- 字体加载完成后再测量真实 DOM；标题超限时按“语义换行 → 扩大区域 → 切换兼容版式 → 拆页 → 最后才缩字”处理，不允许连续缩到网页正文尺度。
- 可编辑参数只开放文案、证据项、图片槽位和强调状态等安全变量；不得通过参数改变 Diagram Contract 拓扑、Signature Visual 含义、主锚点或裁切保护区。

封面额外建立 Cover Contract：默认只保留标题、时间 / 上下文锚点、品牌标识与可选真实分类 3–4 个信息角色；用主标题、背景锚点、主材料对象和一次边缘回声做视觉重量草图。允许背景信息尺寸大于标题，但必须通过空心 / 实心、明暗和字重反转层级。高色度、渐变、模糊和颗粒集中在主材料区域，底色继续承担负空间，不能把整页变成等强度渐变壁纸。区分承载文字的容器与具有轮廓、遮挡、材质、旋转或裁切行为的主视觉对象；半透明表面必须有能让其显影的底层参照。标题 / 品牌使用内容网格，真实 taxonomy / 页码可使用更外扩的外围网格；中央留白必须说明它分隔、保护或让什么衰减。

### 9. 处理图片与截图

图片从大纲阶段参与设计，不是最后塞入：

1. 扫描并实际查看用户图片。
2. 标记可用性、主题、比例、裁切风险和适合的页面。
3. 先确定 `data-image-slot`，再生成或处理素材。
4. 产品截图需要保真时优先程序化适配，不默认重画。
5. 同一生成图默认只用于一页；作为微弱全局材料时可例外。

先换图和裁切，再考虑蒙版；先用局部亮度保护，再考虑模糊或渐变。不得套用“模糊背景 + 清晰小图 + 白色文字矩形”通用配方。等分图片只用于真实同级对象，并使用连续图片场或无边界分栏，不能退化成卡片墙。

参考复刻时，每张图建立 `source → crop-window → focal-point → scale → translate → rotate → mask → border/shadow` 链。HTML 使用固定裁切容器、`overflow:hidden`、`object-fit:cover`、`object-position` 和独立图片变换；异形窗口使用 `clip-path` / SVG mask。PPTX 使用原生图片裁切 / source rectangle，保留源图以便重新移动和替换，不把裁切结果或整页预先压平。先匹配主体焦点和视觉重量，再匹配圆角、描边、阴影和纹理。

用 built-in `image_gen` / gpt-image-2 生成背景、档案插图、复杂材料或主视觉。明确留白位置、主体位置和 16:9 / 16:10 / 21:9 构图。

禁止图像模型生成正文、精确数据、图例、页码、品牌 Logo、PPT 外壳或假 UI chrome。

### 10. 数据可视化

- 先写结论，再选图形；单页只回答一个比较问题。
- 主图应成为页面主阅读区；55%–75% 只作为诊断起点，直接标注优先于独立图例。
- 使用位置和长度承载主要比较，颜色只做分组、状态或重点。
- 注释锚定具体转折点，不漂浮成 callout card。
- 数字使用 tabular figures，补齐单位、基准线和数据口径。
- 没有真实数据时标注 `ILLUSTRATIVE`。

### 11. 可播放 HTML 与动效

静态 PNG 和 PPT 模板不强行动画。只有用户需要可播放 HTML、章节转场或数据叙事动画时才加入。

- 动效只用于解释、空间连续、状态反馈或避免突兀变化。
- 图表按“讲解结论”分步揭示，不盲目按软件类别拆分；坐标、基线和必要上下文先出现，数据标记与对应注释在同一步同步出现。
- 每个点击只推进一个可复述的观点，通常 3–5 步；更多步骤应拆页。
- 平滑裁切只用于同一对象的空间连续、局部放大或确定的数值状态变化；遮罩动画只在能聚焦内容时使用。
- 键盘翻页默认即时；页面切换最多短 crossfade。
- 入场从接近最终状态开始，常用 `translateY(8–12px)` + opacity。
- 高频反馈 150–220ms，叙事揭示 240–420ms，stagger 30–80ms。
- 只动画 `transform` 与 `opacity`，实现 `prefers-reduced-motion`。
- 截图模式关闭动画、随机数和当前时间。
- 机制动画必须由一个主状态变量或明确耦合模型驱动，检查开始、早期、中点、触发、回程和闭合；最终帧正确不能替代因果顺序与循环闭合验证。

### 12. 机器验证与真实浏览器渲染

先运行静态契约检查：

```bash
node scripts/validate_deck.cjs <index.html>
```

`<main class="deck">` 必须声明 `data-output-mode`、`data-delivery-stage`、`data-density`、`data-timing-plan`、`data-panel-policy`、`data-creative-contract`、`data-semantic-visualization-contract`、`data-microcopy-policy`、`data-hero-asset-mode`、`data-signature-visual` 与 `data-rhythm-plan`。模式 A 每页额外声明方向的概念、媒介、构图、字体人格与主资产策略；模式 B 每页声明 `data-rhythm-beat`；所有 `data-focus="diagram"` 页面声明 `data-visual-model` 与 `data-claim-without-title`。素材清单优先使用 JSON；HTML 素材状态必须与清单一致，CSS 背景同样纳入检查。

再渲染：

```bash
NODE_PATH="<workspace-dependencies-node_modules>" \
node scripts/render_slides.cjs <index.html> <output-slides-dir>
```

脚本输出每页 PNG 和 `style-overview.png`，并验证每页尺寸与 `<main>` 声明的 Canvas Contract 完全一致。

参考复刻再运行：

```bash
NODE_PATH="<workspace-dependencies-node_modules>" \
node scripts/compare_reference_render.cjs <reference.png> <render.png> <comparison-dir>
```

先看 `overlay.png` 的包围盒、基线、旋转与裁切偏差，再看 `difference.png` 和 `metrics.json` 的大尺度黑场、强调色与高亮预算。像素误差只作回归信号，不用单一分数替代视觉检查。

维护验证脚本或契约时运行完整回归测试：

```bash
NODE_PATH="<workspace-dependencies-node_modules>" node scripts/test_skill.cjs
```

### 13. 语义图形验收与美术总监审稿

先单独执行 Semantic Visualization Gate，再进行美术总监评分。美术总监 40 分不能抵消语义图形失败。

- 隐藏标题后能否复述主要关系。
- Diagram Contract 的实体、关系、约束和状态是否都有唯一视觉对应。
- 每条箭头是否对应明确动词，方向是否符合因果。
- 删除主要结构是否会损失含义；不会则它只是装饰。
- 标签是否锚定实际对象而非漂浮图例。
- 机制页是否结果晚于原因、固定部件保持固定、共享接口一致。
- 定性示意是否声明简化，未冒充精确仿真。
- 关闭动画后关键状态和结论是否仍然成立。

任一项失败都回到 Diagram Contract 或机制模型，禁止靠换色、点阵、渐变、光效和阴影补分。

先审概念，再审工艺，并把第一次评分视为诊断而不是结论。概念分包括概念准确度、内容专属性、方向区分度、材料一致性、记忆残像；系统分包括信息层级、页面轮廓与节奏、语义材料强度、可读性、可编辑性与 QA。每项 0–4 分，总分 40。任何一项低于 3 分或总分低于 36/40，不进入交付。概念、媒介、构图或节奏低分时必须更换宏观决定，不能靠加阴影、换颜色和微调间距补救。

完整成稿默认执行两轮自我迭代：`D0 渲染 → 打分与根因 → 至少一项宏观重构 → D1 渲染 → 复评 → 工艺与异常修正 → D2 终审`。宏观重构至少触及视觉隐喻、主视觉尺度、页面轮廓、证据组织或节奏峰值中的一项。即使 D1 已达 36 分，也要执行一次换题、去字、25% 缩略图和语义纹理必要性测试；发现可替换、可删除或同质化时继续修改。

若终审仍未满分，必须写出唯一最重要的残余问题，而不是用“已经很好”结束。用户要求继续时，优先修这个残余问题，并执行 `D3`：只允许修改能直接提高该维度的宏观决定，禁止为了追求 40 分而增加无关装饰。只有残余问题被真实消除、其他九项未退化且机器 QA 仍通过，才允许给出 40/40。

终审执行：

- **换题测试**：标题换成无关科技主题后仍成立，则过于通用。
- **去字测试**：遮住主标题后仍应看出机制或视觉身份。
- **25% 缩略图 / 模糊测试**：三个方向和页面节奏仍应可分辨。
- **灰度测试**：去色后主体、层级与材料关系仍成立。
- **必要性测试**：删除渐变、点阵、光效或三维后不损失信息，则它们只是装饰。
- **微文案删除测试**：删除每组“线 + 小字”；若结论、关系、证据和阅读顺序不变，永久删除。若含义受损，则把文字放大或重构，不能让重要信息维持不可读状态。
- **英文职责测试**：所有英文必须是专名、代码、标准、对象 / 动作标签或更准确术语；纯气氛翻译和全大写伪界面文案删除。
- **一句话复述**：必须能用“一个什么画面发生了什么”描述 Signature Visual。
- **状态变化测试**：Signature Visual 在关键页必须发生不同动作；若只是重复同一图形，说明还没有形成叙事。
- **峰值测试**：必须能指出全套唯一视觉峰值；若每页强度相同，说明节奏仍是模板化的。
- **残余问题测试**：终审分数未满时，必须指出唯一最高杠杆残余；下一轮只围绕它验证，不发散重做。

### 14. 逐页审查并至少修改一次

先看全尺寸单页，再看总览：

- 主阅读任务是否唯一、第一视觉入口是否明确
- 最大空白区域是否有明确职责，是否出现像遗漏模块的矩形死区
- 支持层是否增加新信息，是否先重排主结构而不是直接加卡片
- 连续页面是否重复同一三卡 / 两栏 / 左文右图布局签名
- 标题真实包围盒与第一内容模块之间的安全距离是否稳定
- 删除边框后层级是否仍成立
- 中文是否在语义边界换行
- 字体角色、fallback 与字号层级是否稳定
- 项目符号是否真有层级语义，且不超过 2 级
- 图表标签、数值、长度、单位是否一致
- 图片是否是证据，裁切是否伤害主体
- 历史纹理是否压过信息
- 标题轴、页码、字体角色和材料是否连续
- 是否出现 card wall、badge、pill、orb、圆环网络或 dashboard chrome
- 是否出现无职责的 `FIELD GUIDE / NEXT STEP / SYSTEM MAP`、眉题、小字翻译、伪坐标或“线 + mono 小字”

发现问题先改主体与宏观几何，再改密度和字体，最后改纹理。重新运行验证与渲染。

完成结构修正后再做一次高级感精修：检查光学对齐、字号层级、强调色面积、真实材料、微型元信息数量和重复图像。默认不在封面与结论页重复同一生成主视觉；灰度和 25% 缩略图下都应看出明确层级。渐变、点阵、光效与纹理只要有语义即可大胆使用，不因反 AI 约束退回安全无聊的纯排版。

### 15. 导出 PPTX

用户确认预览后按 `Presentations` skill 实现：

- 使用 `@oai/artifact-tool`，不用 `python-pptx`。
- 将 HTML 预览作为视觉规格，不把浏览器截图当成可编辑模板。
- 文字、页码、线条、图表与时间轴保持原生可编辑。
- 渲染最终 PPTX 并逐页检查重叠、裁切、换行和图表错误。


## 用户可见版本的发布闸门

用户可见预览和 PPTX 下载链接发出前，必须完成：

- 保存 `visual-manifest.json`，每张主图含 Subject Contract；
- 每页保存 Frame Composition Contract 与静态 `resolved_state`；
- 每页记录真实 PNG 路径、像素尺寸、SHA-256 和检查时间；contact sheet 记录同样的可验证路径；
- 运行 `scripts/lint_visual_manifest.py visual-manifest.json`；
- 渲染全套 1600×900 PNG 与 contact sheet；
- 实际打开每一页 100% 检查；
- 对图片页检查左 / 右 / 上 / 下四个边缘和图片进入背景的过渡区；
- 对复杂机制图确认线经过节点、标签锚定对象、分组层级成立；
- 对最长中文标题检查字距、行距、断行和与下一模块间距；
- 对每页填写 Negative Space Contract，检查最大空白区域、视觉重量和支持层职责；
- 发现死区后必须记录采取的是 enlarge-primary / move-hero / add-semantic-support / merge-layout 中哪一项；
- 连续页面相同支持层模板超过 2 页时，必须重排或记录叙事例外；
- 修改后重新渲染，不能沿用旧截图判断；
- 只有所有 QA gate 为 true，才可发下载链接。

## 完成门槛

只有满足以下条件才可声明完成：

- 用户提供参考稿、参考图或资产时，已实际打开并检查；未提供时不虚构此步骤
- 已建立 Content Contract，且页面结论保持原文目的与必要限定
- 说服 / 演讲任务已建立 Expectation Contract，关键疑虑、支持行为与三档时长有明确对应
- 已建立 Canvas Contract，画布比例来自真实显示条件，所有页面与导出尺寸一致
- 已建立 Frame Composition Contract；每页有可独立理解的静态 `resolved_state`、唯一主阅读任务、主焦点、尺度角色和不可破坏的构图不变量
- 已建立 visual thesis 与页面计划；有参考时已建立 golden source
- 已建立 Creative Contract、Hero Asset Decision、Signature Visual 与灰度节奏分镜
- 封面已建立 Cover Contract：信息角色克制、三档尺度明确、主重心与反重心平衡、内容 / 外围双网格清楚、底色承担语义沉默、高色度集中于主材料、表面与底层共同显影，边缘回声有真实作用
- 所有 `data-focus="diagram"` 页面已建立 Diagram Contract；抽象关系使用 Concept Geometry，系统机制使用 Mechanism Plate，并分别通过 Semantic Visualization Gate
- 已建立 Visual Language Matrix；颜色、字体、背景、图像、形状 / 效果和动效角色跨页稳定且允许内容驱动的受控变化
- 已建立 Visible Text Contract；每段可见文字与每条独立线都有信息职责，微型文字只承担来源、合规、对象、动作、数据、导航或真实状态
- 已通过 `validate_deck.cjs`
- 已生成并查看真实浏览器截图
- 已为所有主视觉填写 Subject Contract，主体框、焦点、必须保留结构、object-position 与遮罩方向明确
- 已逐页完成 100% 单页检查与四边检查；contact sheet 只用于节奏，不替代单页 QA
- 无图片硬矩形、白边、色差拼接缝或主体意外偏出；主视觉与背景形成连续材料场
- 关系线、节点、标签和端点使用同一坐标系统并真实连接
- 无解释性小字、英文气氛眉题、竖线 quote bar、无职责 takeaway 条、过量 pill 或伪毛玻璃
- 已运行 `scripts/lint_visual_manifest.py`，且所有用户可见页 QA gate 为 true
- visual-manifest 中每页截图与 contact sheet 的路径、画布尺寸和 SHA-256 已由脚本核验，不以手填布尔值代替渲染证据
- 复刻任务已建立 Reconstruction Contract，完成同尺寸叠图 / 差异图检查，且主标题、主视觉、裁切焦点、旋转、遮挡和负空间的宏观偏差已修正；没有把参考图隐藏为底图或把整页压成截图
- 已进行至少一轮修改并重新渲染
- 模式 A 已交付 3 个真实封面方向，任意两个方向至少在概念、媒介、构图、字体人格中的三项不同；模式 B 已交付同一系统的 5 张预览且默认至少 3 种内容轮廓、4 种节奏状态；模式 C 已完成可编辑 PPTX、最终渲染与逐页检查
- panel 比例符合已声明密度的默认策略，或已记录合理 exception；普通页默认最多 2 个
- 每页只有一个主阅读任务，图像与几何都有叙事职责
- 每页的最大负空间有明确职责；无职责死区已通过重排主结构、移动主视觉或加入唯一语义支持层解决
- 不用三卡片、小字、pill 或重复解释填补空白；支持层增加新信息且连续页面不机械复用同一布局签名
- 标题与第一内容模块的垂直间距来自真实包围盒测量，不与环形标签、流程节点或首排卡片粘连
- 每页有一句完整结论，视觉语法准确表达其时间、比较、包含、因果、流程、空间或证据关系
- 遮住概念图或机制图的标题与说明段后，主要结构仍能被复述；箭头有动词，标签锚定对象，机制因果顺序与简化边界明确
- 字体与主题匹配，角色不超过 3 个，并记录 fallback、许可和交付策略
- 有品牌约束时品牌色来自可核验的当前 VI；色板按语义 token 组织，只有程序化派生的颜色才要求完成感知明度与 sRGB 交付检查
- 内部样式预览可使用 `system-only-preview`；正式预览或交付前必须换成有清单的 `project-licensed` 或项目自行打包的 `bundled-ofl` 中文字体，并验证 required fonts 实际加载成功
- 所有图片与位图材料已记录来源、授权状态和允许用途；未核验素材不进入正式商业交付
- 项目符号只表达并列 / 从属，默认不超过 2 级且不用彩色图标装饰
- 蒙版、模糊、渐变、镂空与布尔形状均有可解释职责，不作为效果展示
- 数据图可读、诚实并带口径
- 有图表动画时，揭示步骤按论点组织、数据与注释同步、默认最多 5 步；超过时已记录 exception 或拆页，且静态导出完整
- 无 slide 外框、卡片墙、胶囊和无语义的圆环、渐变球、点阵或廉价科技感；内容驱动的渐变、点阵、网格、光效、圆环与三维已明确编码对象或状态
- 无装饰性眉题、伪控制台、伪章节英文和“细线 + 极小等宽字”；微文案与语义线条已通过删除、25% 缩略图、投影可读性、英文职责与冗余测试
- 静态截图成立；动效只是增强而不是补救
- 美术总监概念分与系统分十项均不低于 3 分且总分不低于 36/40；已记录 D0→D1→D2 的根因、宏观重构和分数变化，并通过换题、去字、缩略图、灰度、必要性、状态变化、峰值和一句话复述测试
- 长演示的目录、章节与结尾推进真实叙事；短演示不为形式强加目录或“谢谢”页
- 使用教程 / AI 笔记时已过滤宣传、引流、获客、促销和软件操作噪声，并把固定参数改写为条件化方法
- 使用人类设计参考时已提取可迁移结构证据，未复制品牌、Logo、专属物体和完整构图，也未把单张参考风格升级为所有任务默认值
- 默认状态无需调参也成立

## 资源导航

- `references/art-direction.md`：母版、主体、容器预算与反 AI 构图
- `references/anti-ai-chrome-and-microcopy.md`：Visible Text Contract、微文案职责、语义线条、英文使用边界与反伪界面检查
- `references/anti-ai-presentation-quality-and-postmortem.md`：AI 味失败模式、正面标准、致命缺陷、评分上限与完成度校准
- `references/subject-aware-image-compositing.md`：图片主体识别、Subject Contract、主体安全裁切、object-fit / object-position 与宽羽化融合
- `references/presentation-release-gates.md`：100% 单页、四边、关系线、字体、导出一致性与禁止发布条件
- `references/presentation-quality-scorecard.json`：视觉质量评分权重、正式交付门槛和致命缺陷清单
- `references/human-designed-cover-composition.md`：人类设计封面的信息预算、非对称重量、尺度断层、底色、材料对象、外围分类与边缘裁切方法
- `references/reference-reconstruction-workflow.md`：参考稿复刻的 Reconstruction Contract、坐标 / 包围盒映射、图片裁切与移动、叠图 / 差异图迭代和 PPTX 可编辑交付
- `references/creative-direction-and-memorability.md`：概念隐喻、Hero Asset、Signature Visual、节奏分镜与美术总监审稿
- `references/content-strategy-and-visualization.md`：内容提炼、Content Contract、关系识别与视觉语法选择
- `references/semantic-diagram-and-mechanism-visualization.md`：Concept Geometry、Mechanism Plate、Diagram Contract、Agent 可视化模型与独立语义验收
- `references/method-extraction-and-design-transfer.md`：从教程 / AI 笔记中去噪、去推广、提炼机制并迁移整套设计系统
- `references/method-ledger.json`：已接受方法、来源批次和明确拒绝类别的可审计清单
- `references/audience-expectation-and-narrative.md`：受众预期、支持行为、疑虑证据、演讲结构与时长模块化
- `references/context-specific-patterns.md`：职场、学术、城市文化、全图与多图表场景的条件化设计模式
- `references/canvas-and-layout.md`：画布比例、版心、安全区、超宽屏、长文本与参考图轴线分析
- `references/typography-and-text.md`：字体决策、版权与跨设备策略、文字层级和项目符号系统
- `references/color-and-display.md`：投影 / LED 环境、背景决策、品牌色与数据配色
- `references/image-treatment-and-compositing.md`：裁切、蒙版、模糊、渐变、镂空、布尔图形与等分图片规则
- `references/visual-system.md`：科技史方向的色彩、字体、材料与页面语法
- `references/html-image-workflow.md`：HTML + image2 生产和浏览器 QA
- `references/frame-first-static-composition.md`：从 Remotion / HyperFrames 迁移的固定画布、still-first、frame-scale、参数化与确定性截图方法，以及防网页化 / 防 AI 味边界
- `references/validation-contract.md`：HTML 语义标注与机器检查契约
- `references/emil-craft-motion.md`：工艺、默认值与演示动效规则
- `assets/html-starter/style-preview-example.html`：无外部参考图的 HTML/SVG 结构示例，不作为视觉模板
- `assets/reference-reconstruction/black-blue-cover-rebuild.html`：纯代码黑蓝封面重建示例，用于验证构图、裁切、旋转、材料和边缘越界能力，不包含参考位图
- `assets/reference-reconstruction/black-blue-system-preview.html`：由同一封面系统延展出的五页真实预览，包含封面、定位、能力、流程与收束五种页面轮廓
- `assets/reference-reconstruction/black-blue-full-system.html`：十二页完整系统，追加导航、章节、观众对比、证据链、数字原则、案例对照与团队角色等常用内页
- `assets/visualization-engines/editorial-concept-diagram/`：完整 Editorial Concept Diagram 引擎、模板、HTML 示例与风格分析；用于抽象关系图
- `assets/visualization-engines/blueprint-svg-motion/`：完整 Blueprint SVG Motion V5.2 引擎、十个 HTML 机制示例、研究文档、构建与 QA 工具；用于系统机制和因果动画
- `assets/visualization-engines/README.md`：两套引擎与顶层 PPT Skill 的路由、冲突处理和静态 / 动态使用边界
- `assets/asset-manifest.json`：空白示例素材清单；具体项目自行登记资产
- `assets/fonts/source-code-pro/`：仅保留数据与机器信息使用的 Source Code Pro 及许可；中文字体由具体项目提供
- `scripts/validate_deck.cjs`：反组件化与结构契约检查
- `scripts/render_slides.cjs`：浏览器渲染与总览拼图
- `scripts/compare_reference_render.cjs`：同尺寸参考图 / 渲染图叠图、差异图与大尺度色彩预算指标
- `scripts/check_color_tokens.cjs`：OKLCH 派生色、sRGB gamut 与对比度检查
- `scripts/lint_method_ledger.cjs`：方法记录、来源、目标文件与推广噪声泄漏检查
- `scripts/test_skill.cjs`：验证脚本与契约的回归测试
- `scripts/lint_visual_manifest.py`：检查 Subject Contract 与用户可见版本 QA gate；不能替代人工视觉检查
- `assets/visual-manifest-template.json`：项目级主体、裁切和 QA 清单模板

---

## 补充规范：HTML 文字渲染 + image2 资产合成工作流（新增）

> 这是一条**强约束**，用于所有需要“成熟 PPT 质感、图片拼贴、遮罩、渐变蒙版、科技感背景层次”的任务。
> 其优先级高于“直接让模型生成整页图”的偷懒路径。

### 核心原则

1. **文字必须优先以 HTML / CSS / SVG 渲染**
   - 标题、副标题、正文、标签、页码、章节导航、图表文字、注释、脚注、数据标签，默认都必须由 HTML / SVG 排出。
   - 不得把这些文字直接烙进 image2 生成的整页图片里，再拿图片充当页面。
   - image2 可以生成纯视觉资产，但**不能代替页面文字系统**。

2. **image2 的职责是生成“视觉资产”，不是生成“整页成品”**
   - image2 适合生成：主视觉、背景资产、概念图、氛围图、局部拼贴素材、裁切插图、章节配图、证据照片的风格化延展。
   - image2 不适合直接承担：整页带大段文字的 PPT 成品页。
   - 每页应默认准备 `1–3` 张 image2 资产，按内容进行裁切、叠放、拼贴与分层。

3. **最终成页必须在 HTML 中完成图文整合**
   - 版式主舞台是 HTML，而不是 PPT 原生绘图，也不是纯图片页面。
   - HTML 页面中需要同时管理：
     - 文字层（headline / body / labels）
     - 图形层（SVG diagram / chart / mechanism）
     - 图片层（image2 assets）
     - 遮罩层（mask / clip-path / gradient mask）
     - 背景层（dot matrix / mesh / glow / noise / gradients）

### 图像合成与遮罩规范

4. **图片进入页面时，必须经过“版式处理”**
   - 不要把 image2 图片直接完整矩形丢进页面。
   - 必须根据页面需要，使用以下至少一种方式进行处理：
     - `clip-path` 异形裁切
     - `mask-image` 渐变蒙版
     - SVG `mask` / `clipPath`
     - 边缘渐隐 / 局部露出
     - 多图拼贴 / 局部放大 / 叠层错位
     - 前景图 + 半透明暗片 + 发光描边
   - 图片处理的目标是：**让图片成为页面结构的一部分，而不是装饰贴图**。

5. **渐变蒙版与遮罩必须承担信息与气氛双重职责**
   - 渐变蒙版不仅是为了“好看”，还要服务于阅读：
     - 让文字区更干净
     - 让主视觉聚焦
     - 让背景层次后退
     - 让拼贴关系更自然
   - 黑色科技风任务里，建议默认使用：
     - 黑到透明的线性渐变蒙版
     - 径向暗角
     - 局部辉光 + 局部雾化
     - 点阵 / 网格 / 信号轨迹与图片互相咬合

### 图形可视化规范

6. **关系图、机制图、能力分级图优先由 HTML / SVG 构建**
   - 不要只用 image2 生成“看起来像图”的图。
   - 对于以下页面，优先使用 HTML / SVG 真正画结构：
     - Agent 最小闭环图
     - Prompt → Context → Harness → Loop 工程演进图
     - Transport / Workflow / ReAct / Coding Agent / Proactive Agent 能力阶梯图
     - Skill 生态 / AX / 主动服务 Agent 的趋势关系图
   - image2 可作为这些图的背景氛围层、辅助插图层，而不是替代结构本身。

7. **图形 + 配图应形成“主次关系”**
   - 若页面以逻辑说明为主：图形结构应是主角，image2 配图是辅助层。
   - 若页面以主视觉冲击为主：image2 可做主角，但文字与图形层仍应确保信息可读。
   - 不允许整套页面都退化为“左边一段字、右边一张图”的无变化模板。

### 页面构建流程（强推荐）

8. **标准生产顺序**

```text
内容拆解
→ Content Contract / Thesis / Page Claim
→ 选择图形语法（机制图 / 关系图 / 阶梯图 / 路径图）
→ 生成 image2 视觉资产（每页 1–3 张）
→ HTML / CSS / SVG 完成文字、图形与图片拼贴
→ 对图片应用遮罩 / 渐变蒙版 / 裁切
→ 浏览器渲染整页 PNG 预览
→ 用户确认后导出 PPTX
```

9. **必须保存 HTML golden source**
   - 最终交付前，必须保留：
     - `.html` / `.css` / `.svg` 源文件
     - 每页 PNG 预览
     - 总览图（contact sheet / montage）
   - 这样后续可继续微调文字、遮罩和图像拼贴，而不必回退到不可编辑图片。

### 质量闸门（新增 Semantic Compositing Gate）

10. 页面通过以下检查后，才算完成：
   - **Text Gate**：主要文字均由 HTML 渲染，不依赖图片中文字。
   - **Image Asset Gate**：配图来源于 image2 资产，而不是临时 stock 图替代。
   - **Mask Gate**：至少有明确的遮罩 / 渐变蒙版 / 裁切处理，不是生硬矩形贴图。
   - **Diagram Gate**：需要解释关系时，存在真实图形结构，而不只是装饰背景。
   - **Layering Gate**：页面至少包含前景 / 中景 / 背景三个层次，具有空间秩序。
   - **Variation Gate**：不同页面的图片拼贴方式、主视觉重心、版式节奏有变化，不是同模板机械重复。

11. 若以下情况出现，必须判定为未达标并返工：
   - 文字主要画在图片里
   - 图片只是整块矩形摆放，没有任何遮罩或蒙版
   - 图形解释页没有真实图形结构，只剩装饰图
   - 背景层次单薄，画面像“排版 + 一张插图”的普通海报
   - 整套页面都只是同一个左右分栏模板反复复用

### 对 Agent / 科技类 PPT 的特别提醒

12. 对于 Agent 主题页面：
   - **文字层**解释概念与判断；
   - **SVG 层**画结构与机制；
   - **image2 层**负责科技感、空间感、主视觉冲击与拼贴细节；
   - **mask 层**负责让图片与版式真正融合。

13. 一句话原则：

> **HTML 是页面主舞台，image2 是视觉资产引擎，遮罩与渐变蒙版是两者之间的粘合系统。**


---

## 补充规范：版面密度与负空间（v19）

1. 空白分为有职责负空间、无职责死区和伪填充三类。
2. 每页必须建立 Negative Space Contract，并在 visual-manifest 中记录标题、主内容、主视觉包围盒与最大空白职责。
3. 发现死区时，修正优先级为：扩大主结构 → 改变页面轮廓 → 重组现有信息 → 加一层语义支持 → 拆页 / 删页。
4. 禁止把“三张解释卡”升级为默认补空方案。三卡只用于三个真实并列、增加新信息的概念。
5. speaker-led 页面不能为填空而降低正文字号或加入解释性小字。
6. 同一布局签名连续出现超过 2 页必须说明叙事必要性。
7. contact sheet 检查节奏；100% 单页检查标题间距、空白职责与视觉重量。
8. 正式 PPTX 不能只把整页截图塞入幻灯片并宣称可编辑完成稿。

完整定义、好坏案例与 Density Gate 见 [layout-density-and-negative-space.md](references/layout-density-and-negative-space.md) 与 [agent-v20-layout-postmortem.md](references/agent-v20-layout-postmortem.md)。


---

## 补充规范：蓝紫连续渐变的精确约束（v18 修正）

### 用户确认的唯一结论

> **蓝色向紫色连续过渡的渐变配色，是明确的 AI 味来源之一。**

本规则只约束 `blue → purple` 的连续色相渐变，尤其是把它当作 AI / Agent / 科技主题默认配色的做法。

### 禁止扩大解释

不得把本规则扩大为以下判断：

- 黑色背景有 AI 味；
- 蓝色或紫色本身有 AI 味；
- 蓝光、紫光、霓虹、圆环、粒子、点阵、玻璃或发光本身有 AI 味。

这些元素是否成立，应由内容、品牌、材料、构图和具体用法判断。

### 强制要求

1. 配色前完整读取 `references/anti-ai-color-language.md`。
2. 建立简化 `Gradient Contract`：

```yaml
uses_blue_purple_gradient: true|false
reason: brand|data-variable|state-change|reference-required|none
scope: background|subject|line|text|local-accent|none
replacement_if_unjustified: solid-blue|solid-purple|same-hue-value-shift|other
```

3. 没有明确理由时，不使用蓝色向紫色的连续渐变。
4. 蓝色和紫色可以分别出现，也可以分别发光，但不要自动混成一条渐变。
5. 不得同时把同一蓝紫渐变用于背景、主体、边框、文字和光效。
6. 若删除蓝紫渐变后页面结构消失，说明渐变在替代设计，必须重做层级。

### Blue–Purple Gradient Gate

出现以下任一情况，必须重做配色：

- 因为主题是 AI / Agent / 科技而自动使用蓝紫渐变；
- 每页都重复同一条蓝紫渐变；
- 主体、边框、文字、轨迹和背景共用同一条蓝紫渐变；
- 无法说明蓝到紫的连续变化编码了什么。

### 正面方向

允许并鼓励根据内容选择：

- 黑底 + 蓝色；
- 黑底 + 紫色；
- 蓝色发光；
- 紫色发光；
- 纯色、同色明暗变化、透明度和纹理；
- 蓝与紫作为两个独立角色分别出现；
- 有明确品牌、数据或状态依据的局部蓝紫渐变。

一句话原则：

> **要避免的是默认蓝紫渐变，不是黑底、蓝光、紫光或发光本身。**
