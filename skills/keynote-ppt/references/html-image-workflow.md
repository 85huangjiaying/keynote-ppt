# HTML + Image2 工作流

## 1. 输出结构

```text
project/
├── index.html
├── assets/
│   ├── asset-manifest.json
│   ├── generated-background.png
│   └── fonts/
│       ├── <only-used-font-files>
│       └── <matching-license-files>
└── slides/
    ├── slide-01.png
    ├── ...
    └── style-overview.png
```

HTML 是视觉源文件，PNG 是审查与风格确认文件，PPTX 是用户确认后的正式交付。

HTML 不是网页产品页，而是固定画布的 Frame Composition。开始编码前先完成 `frame-first-static-composition.md` 中的 Frame Composition Contract；先渲染静态终态，再加入可选动效。

## 2. HTML 约束

- 每页使用 `.slide`，默认宽 1600px、高 900px；自定义屏幕按 Canvas Contract 设置统一逻辑尺寸，并在 `<main>` 声明 `data-canvas-width / height / aspect-ratio`。始终使用 `overflow: hidden`。
- 每页声明 `data-slide`、`data-layout`、`data-master`、`data-focus`、`data-rhythm-beat` 和 `aria-label`；完整契约见 `validation-contract.md`。
- `<main class="deck">` 声明 output mode、delivery stage、density、timing plan、panel policy、Creative Contract、Hero Asset、Signature Visual 和 rhythm plan；字段见 `validation-contract.md`。
- `<main>` 声明 `data-font-policy`、`data-font-manifest`、`data-required-fonts` 与 `data-asset-manifest`；本 Skill 不打包中文字体，内部 starter 使用系统 fallback，正式项目必须自行提供有授权清单的中文字体；仅保留 Source Code Pro 供数据与机器信息使用。
- 页面之间只在浏览器预览中留间隙，截图时截取单个 `.slide`。
- 固定数据、日期和动画；调整到真实画布 viewport 后等待字体、`<img>`、CSS 背景和两帧布局稳定。
- 每页先有可独立理解的 `resolved_state`。浏览器预览、PPTX 和 PNG 必须显示同一个稳定终态；不得依赖 hover、滚动、点击或未完成的入场状态。
- `render_slides.cjs` 必须成功加载 `data-required-fonts` 中声明的字体；不能悄悄回退到系统字体后继续导出。
- 图表用内联 SVG 或 HTML，避免 canvas 中不可检查的文本。
- 所有文本框预留换行空间；单行标题禁止意外换成两行。
- `document.fonts.ready` 后再用真实 DOM 包围盒检查标题、正文、数据标签和来源。超限时优先语义换行、扩大区域、换兼容版式或拆页，最后才缩字。
- 纹理通过低透明度位图、局部半调或与主题有关的制图线实现。渐变、点阵、网格、光效、圆环与三维可以成为主视觉，但必须编码可说明的状态、密度、连接、时间或尺度；不生成换题后仍成立的泛科技装饰。
- 默认不画 slide 外框。标题轴、主体和负空间必须在没有边框时成立。
- 可见容器使用 `data-role="panel" data-purpose="..."` 标注；普通页默认最多 2 个，speaker-led 默认至少 60%、reading-first 默认至少 40% 页面为 0 个。机器只检查声明完整性，仍需人工防止漏标。
- 几何标记使用 `data-role="geometric-mark" data-meaning="..."`；没有信息职责则删除。
- 所有 `<img>` 有非空 `alt`、`data-image-slot`、`data-source-type` 与 `data-license-status`。
- 所有位图、截图、品牌标识、远程图和 CSS 背景在 `asset-manifest.json` 中登记文件、来源、授权状态和允许用途；HTML 状态必须与清单一致。`unverified` / `internal-preview-only` 只允许内部分析或风格预览，不能进入正式商业交付。
- 图片处理遵循“换图 / 裁切 → 局部蒙版 → 必要时模糊或渐变”的顺序；完整规则见 `image-treatment-and-compositing.md`。

## 3. Image2 提示词结构

生成前先完成 Hero Asset Decision。只有 `generated-concept` 需要 Image2；`real-evidence` 优先真实资产，`custom-illustration` 优先 SVG / 程序化绘制，`data-hero` 优先真实数据，`typographic-experiment` 先试排字形关系。不要因为图像生成方便就把所有方向做成概念背景图。

```text
Use case: stylized-concept
Asset type: 16:9 presentation background
Primary request: <科技与历史的具体融合主题>
Scene/backdrop: near-black matte field with archival grain
Subject: <明确的历史器物或技术结构>
Style/medium: premium editorial, museum archive + computational visualization
Composition/framing: subject on <left/right>, reserve <percent> negative space for copy
Color palette: carbon black, warm chalk, oxidized bronze, restrained acid lime
Constraints: no text, no logo, no watermark, no UI panels, no neon city, no generic circuit board
```

生成后：

1. 打开并检查构图、留白、文字幻觉和水印。
2. 将选中的图复制到项目 `assets/`。
3. 在 `asset-manifest.json` 记录 `source_type: generated`、生成方式与允许用途。
4. 在 HTML 中叠加文字保护层，但不要用重度模糊遮盖主体。
5. 同一生成图默认只用于一页；作为全套统一的微弱背景纹理时可例外。

主视觉生成后先单独审查，再进入页面：

- 是否直接承载 `concept_metaphor`，而不是只呈现题材氛围
- 去掉标题后是否仍能提示内容机制
- 是否为文字、图表或讲者保留真实负空间
- 是否存在文字幻觉、品牌误绘、无意义 UI、泛科技点阵或过度光效
- 与 Signature Visual 的尺度、方向和材料是否兼容

截图需要保真时，先做程序化画布适配：确定目标槽位比例，创建背景画布，等比缩放截图并按安全边距放置。只有需要概念重构时才使用图像模型重画。

## 4. 渲染

先做静态契约检查：

```bash
node <skill>/scripts/validate_deck.cjs <project>/index.html
```

再运行浏览器渲染：

运行：

```bash
NODE_PATH="<bundled-node-modules>" \
node <skill>/scripts/render_slides.cjs <project>/index.html <project>/slides
```

脚本需要 `playwright` 与 `sharp`。先通过 `load_workspace_dependencies` 获取本机 Node 与 packages 路径。

输出后确认：

- 输出数量符合模式 A / B / C，全部 `slide-XX.png` 与 Canvas Contract 声明尺寸一致
- `style-overview.png` 非空
- 生成背景在浏览器中成功加载
- 静态检查报告中的模式、母版、布局、素材和 panel 策略均通过或有明确 exception
- `<img>` 与 CSS 背景均成功解码，不存在未声明的画布越界和近乎空白截图
- 每页 PNG 的路径、真实像素尺寸与 SHA-256 已写入 `visual-manifest.json`；contact sheet 也有可验证路径
- 每页静态 `resolved_state` 与 Frame Composition Contract 一致，没有把网页导航、状态栏、卡片栅格或无职责 metadata 当成构图

## 5. QA 顺序

### Macro

- 主要视觉和标题是否在第一眼建立主题
- 每页轮廓是否不同但属于同一系统
- 留白是否有意图
- 每页是否只有一个 `data-focus` 主阅读任务
- 删除可见边框后层级是否仍成立
- 是否出现页面外框、卡片墙、胶囊、圆环网络或模板 gallery 感
- Signature Visual 是否在封面建立，并在关键页发生有意义的状态变化
- 五页是否至少出现 4 种 rhythm beat，而不是同一构图密度重复

### Type

- 中文是否在语义边界换行
- Serif / Sans / Mono 角色是否混用
- 图表标签是否在 100% 视图可读

### Data

- 数值、标签、图形长度和单位是否一致
- 图例是否靠近数据
- 无真实来源的数据是否标注示意
- 图表是否占页面主要空间，而不是被 KPI tiles 包围

### Surface（仅在选用科技史 / 历史档案 preset 时）

- 纸白、黑墨、铜色、信号绿比例是否平衡
- 暗纹是否干扰信息
- 是否误入默认 SaaS、紫蓝霓虹或金色粒子科技风
- 暗纹是否与主题有关，而不是通用点阵/网格填充
- 模糊、蒙版与渐变是否有可读性或叙事职责，而不是套用效果

### Creative Direction

- 标题换成无关主题后，画面是否立即失效；若仍成立则过于通用
- 遮住主标题后，内容机制是否仍能被 Signature Visual 提示
- 25% 缩略图和灰度状态下，方向、层级与节奏是否仍清楚
- 渐变、点阵、网格、光效、圆环或三维是否分别编码具体变量或状态
- 美术总监审稿五项是否均不低于 3 分且总分不低于 16/20

### Continuity

- 标题轴、页码、字体角色和图片 caption 是否稳定
- 母版变化是否来自内容形状，而不是每页重新发明装饰
- 相邻页是否通过明暗、密度或尺度产生节奏

### Revision

至少执行一次针对性修改并重新渲染。修改优先级：布局 → 信息密度 → 字体 → 图表 → 纹理。

## 6. PPTX 转译

用户确认预览后：

1. 加载 `Presentations` skill。
2. 用 `@oai/artifact-tool` 按 HTML 的几何与层级重建。
3. 文字、页码、线条、图表与时间轴保持可编辑。
4. 复杂生成图作为全幅或局部位图。
5. 导出 PPTX，渲染每页并逐页检查。

不要用 `python-pptx`，不要把 5 张 PNG 直接当作“可编辑模板”。

## 7. 可播放 HTML 动效

只有用户明确需要交互 HTML 或演示转场时才启用。静态预览继续使用无动画版本。

```css
:root {
  --ease-out: cubic-bezier(.23, 1, .32, 1);
  --ease-in-out: cubic-bezier(.77, 0, .175, 1);
}

.enter {
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 220ms var(--ease-out), transform 260ms var(--ease-out);
}

.enter[data-visible="true"] {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
  }
}
```

规则：指定具体属性，不使用 `transition: all`；不从 `scale(0)` 入场；键盘翻页默认即时；多项 stagger 控制在 30–80ms；截图模式始终关闭动画。

图表逐步讲解时使用 `data-motion="progressive-reveal"`、`data-reveal-step` 与 `data-reveal-group`。步骤按讲解论点组织，不照搬图表软件的“整批 / 按类别”内部结构；同一步的数据、直接标签和解释文字同步显示。具体契约见 `emil-craft-motion.md` 与 `validation-contract.md`。
