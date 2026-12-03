# HTML 演示验证契约

## 目录

1. Slide 标注
2. 语义标注
3. 静态检查
4. 浏览器检查
5. 人工检查
6. 页面计划、参数压力与令牌审计

## 1. Slide 标注

每页必须使用：

```html
<section
  class="slide"
  data-slide="03"
  data-layout="analysis-chart"
  data-master="editorial-analysis"
  data-focus="chart"
  data-rhythm-beat="evidence"
  aria-label="计算规模增长数据图"
>
```

- `data-slide`：补零页码，整套唯一
- `data-layout`：描述内容结构，不写风格名
- `data-master`：2–4 个稳定母版之一
- `data-focus`：`type|image|chart|timeline|diagram|data|quote|table|map|matrix|formula|code|video|document`
- `data-rhythm-beat`：页面在整套节奏中的角色，例如 `quiet|tension|reveal|evidence|expansion|peak|closure`
- `aria-label`：说明页面内容，不写“预览页”
- 模式 A 每页额外声明唯一的 `data-direction`、`data-concept-metaphor`、`data-material-medium`、`data-composition-model`、`data-type-personality` 与 `data-hero-asset-mode`；任意两个方向至少在前四项中的三项不同

`<main class="deck">` 声明 `data-density="speaker-led"` 或 `data-density="reading-first"`，并记录字体交付：

```html
<main
  class="deck"
  data-output-mode="B"
  data-delivery-stage="internal-preview"
  data-density="speaker-led"
  data-timing-plan="not-applicable"
  data-panel-policy="strict"
  data-creative-contract="declared"
  data-semantic-visualization-contract="declared"
  data-microcopy-policy="meaning-required"
  data-hero-asset-mode="custom-illustration"
  data-signature-visual="archival-computation-trace"
  data-rhythm-plan="quiet-tension-reveal-evidence-peak-closure"
  data-canvas-width="1600"
  data-canvas-height="900"
  data-aspect-ratio="16:9"
  data-font-policy="system-only-preview"
  data-font-manifest="assets/fonts/source-code-pro"
  data-required-fonts="Deck Source Code Pro"
  data-asset-manifest="assets/asset-manifest.json">
```

- `data-output-mode`：`A|B|C`，分别对应 3 个方向、5 页系统预览和可编辑交付
- `data-delivery-stage`：`internal-preview|commercial-final`；正式交付会拒绝未核验素材和预览字体
- `data-density`：`speaker-led|reading-first`，不得静默省略
- `data-timing-plan`：`declared|not-applicable`；声明时每页必须有有效 priority 与 duration
- `data-panel-policy`：`strict|advisory`；控制默认 panel 比例是错误还是警告
- `data-creative-contract`：必须为 `declared`，表示先完成内容张力、概念隐喻、主资产、Signature Visual 与节奏计划
- `data-semantic-visualization-contract`：必须为 `declared`，表示所有 diagram 页已先建立对象、关系、约束、状态与标题隐藏后的图形主张
- `data-microcopy-policy`：必须为 `meaning-required`，表示所有微型文字与独立线条都通过职责、删除和可读性检查
- `data-hero-asset-mode`：`real-evidence|generated-concept|custom-illustration|data-hero|typographic-experiment|none-justified`
- `data-signature-visual`：全套内容原生的主视觉语法名称，不得省略
- `data-rhythm-plan`：至少三个以连字符分隔的节奏状态；模式 B 每页还必须声明 `data-rhythm-beat`，五页至少覆盖四种状态
- `none-justified` 需要额外的 `data-hero-asset-justification`，解释没有主资产为何更准确，以及视觉张力由什么承担
- `data-font-policy`：`bundled-ofl|project-licensed|system-only-preview`
- `data-font-manifest`：字体与许可所在目录或项目清单
- `data-required-fonts`：浏览器渲染前必须实际加载的 CSS family，以 `|` 分隔；需要核验多个字重时写 `Family@400,600,700`
- `data-asset-manifest`：项目素材来源、授权状态与允许用途的清单
- `data-canvas-width / height`：整套使用的逻辑像素尺寸
- `data-aspect-ratio`：人类可读比例，例如 `16:9`、`4:3` 或 `3.5:1`

本 Skill 不打包中文字体，因此 starter 只声明 `system-only-preview`。正式预览与交付必须改用有清单的 `project-licensed` 或项目自行打包的 `bundled-ofl` 中文字体；`bundled-ofl` 模式禁止微软雅黑、苹方、冬青黑体、系统宋体、Arial / Helvetica、SF Mono / Menlo 等专有系统字体进入默认栈。

演讲时长规划启用时，每页声明：

```html
data-priority="must" data-duration-sec="45"
```

`data-priority` 只接受 `must|support|optional`；时长必须是大于 0 的秒数。

有页内分步动画时，slide 额外声明：

```html
data-motion="progressive-reveal"
```

## 2. 语义标注

`data-focus="diagram"` 的页面还必须声明：

```html
<section
  class="slide"
  data-focus="diagram"
  data-visual-model="concept-geometry"
  data-claim-without-title="三个角色通过三条不同关系形成一个稳定系统">
```

- `data-visual-model`：`concept-geometry|mechanism-plate|evidence-view|quantitative-view`
- `data-claim-without-title`：遮住标题和解释段后，观察者仍应从图形复述的判断
- 这些字段不能证明图形语义正确，只能阻止 diagram 页在没有模型声明时进入交付

可见容器：

```html
<div data-role="panel" data-purpose="same-scale-comparison">...</div>
```

普通页最多 2 个。语义重复确实需要更多单元时，在 slide 上加入：

```html
data-panel-exception="semantic-repeat"
```

几何图形：

```html
<span data-role="geometric-mark" data-meaning="current-year-marker"></span>
```

禁止只有 `decorative`、`visual-interest`、`filler` 之类含义。没有信息职责就删除。

微型文字：

```html
<span data-role="microcopy" data-purpose="data-label">120 ms</span>
<span data-role="microcopy" data-purpose="source">来源：项目日志</span>
```

`data-purpose` 只接受 `source|legal|object-label|action-label|data-label|navigation|taxonomy|required-status`。`taxonomy` 只用于两个以上真实同级分类形成的共享信息带，不能给单个眉题借壳。`eyebrow|kicker|micro-label|tech-label|system-label|field-label|section-label` 等气氛型类名必须同时声明上述真实职责，否则验证失败。`FIELD GUIDE`、`NEXT STEP`、`SYSTEM MAP` 等常见伪界面文案会触发人工复查；不能以“科技感”作为保留理由。

独立线条：

```html
<div
  data-role="semantic-line"
  data-purpose="axis"
  data-meaning="agent-level-progression">
</div>
```

`data-purpose` 只接受 `relation|axis|boundary|scale|measurement|trajectory`，并必须有非装饰性的 `data-meaning`。`rule|divider|separator|underline|closing-rule` 等类名若未声明语义线条职责会验证失败。CSS 伪元素和背景渐变画出的线仍需人工执行删除测试，不能靠绕过 HTML 标注进入交付。

图片：

```html
<img
  src="assets/product.png"
  alt="LumenFlow 剧本生成界面"
  data-image-slot="evidence-main-16x10"
  data-source-type="project-owned"
  data-license-status="verified"
/>
```

所有 `<img>` 必须有非空 `alt`、`data-image-slot`、`data-source-type` 与 `data-license-status`。source type 只接受 `project-owned|user-reference|generated|licensed-stock|public-domain`；HTML 的来源与授权值必须和 manifest 完全一致，不能靠改 HTML 把未核验素材伪装成 verified。远程 URL 与 CSS background 也必须登记。内联 data URL 仅允许代码生成的 SVG 背景，或带 `data-provenance` 且声明为 `generated / project-generated` 的 `<img>`；不得用 base64 包装外部位图绕过清单。未核验素材只能用于内部预览，正式商业交付前必须替换或完成授权核验。

素材清单优先使用 JSON，避免靠文本正则猜测 YAML 结构：

```json
{
  "version": 1,
  "assets": [{
    "file": "assets/product.png",
    "source_type": "project-owned",
    "provenance": "client asset package 2026-07-16",
    "license_status": "verified",
    "allowed_use": "commercial presentation",
    "allowed_stages": ["internal-preview", "commercial-final"]
  }]
}
```

项目符号：

```html
<ul class="text-list" data-role="hierarchy-list">
  <li>一级结论
    <ul data-role="hierarchy-list"><li>二级证据</li></ul>
  </li>
</ul>
```

所有 `ul / ol` 都声明 `data-role="hierarchy-list"`，最多嵌套 2 级。列表只用于并列与从属；时间、流程和定量比较不要伪装成项目符号。

分步揭示：

```html
<g data-reveal-step="1" data-reveal-group="claim-a">...</g>
<p data-reveal-step="1" data-reveal-group="claim-a">对应解释</p>
```

- `data-reveal-step`：从 1 开始的连续正整数，默认最多 5 步
- `data-reveal-group`：同一步中属于同一论点的数据、标签与注释使用同一个组名
- 存在 reveal 元素时，slide 必须声明 `data-motion="progressive-reveal"`
- 静态导出显示所有步骤的最终状态

## 3. 静态检查

运行：

```bash
node scripts/validate_deck.cjs <project>/index.html
```

检查内容包括：

- slide 标注完整且唯一
- 输出模式、交付阶段、密度、时长与 panel policy 声明
- Creative Contract、Semantic Visualization Contract、Microcopy Policy、Hero Asset、Signature Visual 与 rhythm plan 声明
- diagram 页的 visual model 与 title-independent claim 声明
- 画布宽高和比例声明
- 字体 policy、manifest、required families 与开源字体默认栈
- asset manifest 结构、文件存在性，以及 HTML 与 manifest 的来源 / 授权一致性
- 本地、远程 `<img>` 和 CSS background 的素材登记
- 模式 A 恰好 3 个方向且方向 metadata 完整；任意两个方向至少在概念、媒介、构图和字体人格中的三项不同；模式 B 恰好 5 页并至少覆盖 4 种节奏状态；模式 C 不强制 5 页
- 母版与内容轮廓默认预算及 reasoned exception
- `speaker-led` 默认 60%、`reading-first` 默认 40% 页面无声明 panel；由 panel policy 决定错误或警告
- panel 预算与例外声明
- 图片槽位、alt、source type 和 license status
- 列表语义标注、项目数量与最多 2 级嵌套
- 分步揭示的 slide 声明、连续步骤、论点分组与默认 5 步上限
- 禁止 `frame`、`badge`、`pill`、`orb`、`blob`、`card` 等默认 HTML 装饰类，并提示其他容器式类名人工复查
- 几何标记必须声明信息含义
- 微型文字必须声明允许的职责；规则线、分隔线与下划线必须声明关系、轴、边界、尺度、测量或路径职责
- 用户评审版的 `visual-manifest.json` 必须包含每页 Frame Composition Contract、稳定终态说明、PNG 路径、真实尺寸与 SHA-256；这些证据由 `lint_visual_manifest.py` 核验

panel 与几何预算仍依赖语义标注；脚本不会声称能从任意 CSS 自动理解“这是卡片”。静态检查通过不等于视觉完成，只用于拦截可枚举的退化。

## 4. 浏览器检查

用 `render_slides.cjs` 在 reduced-motion 下渲染。每页必须与 `data-canvas-width / height` 声明一致；默认示例为 1600×900。

浏览器中额外检查：

- slide 根节点无滚动溢出，未声明 `data-allow-overflow` 的可见元素不越出画布
- 隐藏或裁切容器中的标题、正文和表格文字无溢出
- 调整到真实 Canvas viewport 后等待字体、图片和两帧布局稳定
- `data-required-fonts` 中每个 family 都实际加载成功，不接受静默系统 fallback
- `<img>` 具有有效 `naturalWidth / naturalHeight`，CSS 背景也可实际解码
- 动画关闭后内容全部可见
- `data-export-mode="static"` 下所有 reveal 元素处于最终稳定状态
- 截图尺寸完全一致且不是近乎空白画面
- 页面已处于声明的静态 `resolved_state`；动态增强关闭后主结论、图形关系和必要证据均完整
- 字体加载后再测量真实 DOM；不得用字符数估算替代溢出、遮挡和越界检查

机器无法可靠判断所有语义遮挡、合理裁切和视觉层级。需要越出版心完成有意裁切时，在对应元素或父级声明 `data-allow-overflow="intentional-crop"`，并在人工检查中复核。

标题、图例、标签等已知不能互相覆盖的对象，可放入同一个机器检查组：

```html
<span data-qa-no-overlap="chart-labels">...</span>
```

同组对象的实际边界相交时，渲染器会拒绝导出。不要给允许叠加的背景、蒙版或组合图形添加此标记。

渲染成功后自动输出：

- `slide-NN.png`：逐页全尺寸证据；
- `style-overview.png`：联系表；
- `render-evidence.json`：画布、输入/参数哈希、字体/图片就绪状态、逐页尺寸与 SHA-256；
- 浏览器发现问题时：`qa-findings.json`、失败全页和每个 finding 的局部放大图。

finding 必须至少包含 page、selector、bbox、message 与 crop。渲染器报告失败时，先看局部裁切，再判断是缺陷还是有意层叠；不得只读控制台猜测。

## 5. 人工检查

机器无法判断：

- 主阅读任务是否唯一、第一视觉入口是否明确
- 负空间是否有意图
- 图片裁切是否伤害人物、产品或历史证据
- 数据图是否诚实且易读
- 母版是否连续，而不是模板拼盘
- 字体是否匹配主题、角色克制且跨设备策略明确
- 项目符号是否真的表达层级，而不是替代构图
- 容器是否被漏标为 panel，是否用其他类名绕过卡片墙检查
- 相邻对象是否存在语义上不合理的遮挡
- 图表动画是否按论点组织，并让数据、直接标签与注释同步出现
- 历史纹理是否真实、克制并与主题相关
- 概念是否准确、意外且具有内容专属性，而不只是“没有网页味”
- 三个方向是否真是不同世界观，而不是 Safe Trio
- Hero Asset Decision 是否主动，Signature Visual 是否可复述并在关键节点发生变化
- 渐变、点阵、网格、光效、圆环或三维是否编码具体变量、状态或关系
- 遮住标题后概念图或机制图是否仍能复述；实体、动词箭头、约束、状态和简化边界是否与 Diagram Contract 一致
- 机制页是否结果晚于原因、固定部件保持固定、共享接口来自同一锚点；静态状态是否无需动画也能理解
- 换题、去字、25% 缩略图、灰度、必要性与一句话复述测试是否通过
- 所有小于正文的文字是否通过 Visible Text Contract；删除“线 + 小字”后若不损失含义则已永久删除，重要但看不清的文字已放大或重构
- 英文是否只用于专名、API、代码、标准、对象 / 动作标签或更准确术语，而非中文标题的装饰性翻译
- 封面是否只保留必要身份、时间 / 上下文、品牌与可选真实分类；视觉平衡是否来自面积、明度、对比、位置和材料复杂度，而非默认 50/50 分栏
- 高色度、渐变、模糊与颗粒是否集中于主材料对象；边缘裁切是否是同一材料的有意回声，而非随手填角
- 页面是否采用 frame scale 而不是 web scale；是否误用导航、状态栏、等宽卡片、弱边框、微型 metadata 或居中网页 hero
- Frame Contract 的 `primary_focal`、尺度角色与不可破坏构图不变量是否在最终截图中真实成立

逐页全尺寸检查后必须至少修改一次，再重新验证和渲染。

## 6. 页面计划、参数压力与令牌审计

真实页面项目在浏览器检查前增加：

```bash
python3 scripts/lint_page_plan.py page-plan.json
node scripts/lint_design_adherence.cjs index.html design-spec.json --strict
node scripts/run_frame_stress.cjs index.html frame-stress.json stress-output
```

- `lint_page_plan.py` 阻止 placeholder copy、重复页号、非法状态和无审稿记录的 qa/locked 页面；
- `lint_design_adherence.cjs` 阻止规范外颜色、字体、字重、圆角和深度效果，并提示偏离 spacing grid 的值；
- `run_frame_stress.cjs` 用真实浏览器分别渲染长短标题、极值内容和兼容版式，每个 case 都有独立证据；
- 压力测试不是要求所有页面万能响应。不能兼容时应声明另一个 layout variant，并单独验收；
- 只有实际查看联系表和每页全尺寸图后，才可用 `apply_render_evidence.py --mark-reviewed` 写入 reviewed_at 与人工 review gate。
