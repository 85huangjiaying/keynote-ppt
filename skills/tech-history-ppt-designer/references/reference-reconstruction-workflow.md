# 参考稿复刻工作流

## 目标

参考稿复刻不是写分析报告，而是把参考图转换成可执行的几何、裁切、层级和材料参数，并在真实渲染中逐轮逼近。最终判断只有两个：缩略图轮廓是否一致，成品是否达到参考稿的完成度。

本流程包含三种模式：

- `faithful-rebuild`：复刻同一页面。保留原有构图、文字关系、主体位置、裁切和材料层级；品牌资产只在用户有权使用时保留。
- `system-transfer`：把参考稿的构图系统迁移到新内容。保留质量、视觉重量和材料逻辑，不保留参考品牌、Logo、专属物体或原文。
- `inspired-direction`：只提取方法，重新创作构图。不能把这种模式冒充复刻。

用户说“复刻、照这个做、做到这个档次、不要分析”时，默认进入 `faithful-rebuild` 或 `system-transfer`，先做出可见结果，再解释必要差异。

## Reconstruction Contract

动手前建立一页契约。所有坐标同时记录像素值和相对画布值，避免换尺寸后失真。

```yaml
mode: faithful-rebuild
canvas: { width: 960, height: 540 }
anchors:
  content_left: { x: 64, nx: 0.0667 }
  title_baseline: { y: 276, ny: 0.5111 }
  hero_center: { x: 737, y: 260, nx: 0.7677, ny: 0.4815 }
boxes:
  title: { x: 61, y: 227, w: 405, h: 58 }
  hero_surface: { x: 600, y: 48, w: 292, h: 391, rotate: 16.5 }
layer_stack: [black-field, blue-core, material-surface, type, brand-mark, edge-echo]
crop_plan:
  source: user-owned-image.png
  container: { x: 600, y: 48, w: 292, h: 391 }
  fit: cover
  object_position: 58% 44%
  rotate: 16.5
text_metrics:
  title: { max_lines: 1, size: 48, weight: 780, tracking: 7 }
material_recipe: localized-blue-energy-on-near-black
allowed_deviation:
  major_bbox: 0.03
  rotation_deg: 2
  type_baseline: 0.02
```

`allowed_deviation` 是诊断门槛，不是审美得分。字体栅格和纹理不会逐像素一致，但主轮廓、重心、标题基线和色彩预算必须先接近。

## 执行顺序

### 1. 锁定画布与参考图

1. 读取参考图真实像素尺寸，不凭截图窗口估计。
2. 输出画布使用同样尺寸和比例；PPTX 页面尺寸按比例换算。
3. 不把参考图铺在页面底层后直接交付。参考图只能用于对照、半透明叠图和差异图。

### 2. 建立 Reconstruction Map

只标记会改变缩略图轮廓的对象：

- 标题、年份、Logo / 品牌标识的包围盒和基线
- 主视觉对象、底层承托对象、越界回声的包围盒、旋转和裁切
- 顶部分类、页码等真实外围信息的共享对齐带
- 主要负空间、最大亮区和最高色度区域
- 前后遮挡关系与边缘越界方向

不要先量阴影、颗粒和 1px 描边。第一轮只做背景场、文字块、主视觉和遮挡关系。

### 3. 先重建背景场，再放对象

背景场决定整页亮度预算。先完成底色、局部高能区域和大尺度承托形，再放标题与主视觉。参考稿是大面积黑底时，不能用全屏渐变替代；蓝色应集中在主材料对象、底层圆或越界回声里。

### 4. 图片裁切与位置映射

图片不是“放进框里”，而是一个拥有容器、源图、裁切窗口、焦点和变换的对象。

HTML 矩形裁切：

```html
<div class="media-window">
  <img src="asset.png" alt="" />
</div>
```

```css
.media-window {
  position: absolute;
  left: 600px; top: 48px; width: 292px; height: 391px;
  overflow: hidden;
  transform: rotate(16.5deg);
  border-radius: 55px;
}
.media-window img {
  width: 100%; height: 100%;
  object-fit: cover;
  object-position: 58% 44%;
  transform: scale(1.08) translate(2%, -1%);
}
```

选择方法：

- 真实图片、产品图、人物图：优先 `<img>` + `object-fit` + `object-position`，容器负责裁切，图片负责焦点和缩放。
- 纯装饰背景：可用 `background-size: cover` 与 `background-position`，但不得用它承载需要保真的主体。
- 异形裁切：使用 SVG `clipPath` 或 CSS `clip-path`；边框、阴影和材质分别建层，不把所有效果焊在一张位图上。
- PPTX：使用原生图片裁切 / source rectangle，而不是预先把裁切结果压平；记录源图和裁切参数，保证后续可移动、缩放和替换。
- Logo、UI 截图、数据图：不得由图像模型重画；保留原图比例，必要时只裁掉安全边缘。

每次裁切都检查：主体是否被切断、视线方向是否朝向内容、产品关键部位是否完整、裁切后视觉重量是否与参考一致。

### 5. 文字按包围盒和基线复刻

1. 先匹配文字块宽度、行数、基线、字号与字重，再匹配具体字体气质。
2. 没有原字体时，用字面宽度最接近的可用字体，并调整字号和字距；不要用缩放截图伪造可编辑文字。
3. 标题、背景年份和品牌标识分层重建。背景字可比标题大，但必须用空心、低对比或遮挡维持正确层级。
4. 小字只保留参考稿中真实承担 taxonomy、品牌、来源或导航职责的内容，不新增 AI 气氛文案。

### 6. 主视觉按层重建

一个看似单一的主视觉，通常拆成：

1. 底层几何承托
2. 表面容器或源图
3. 局部渐变 / 发光能量
4. 颗粒、噪声或材质
5. 边界描边与内外阴影
6. 前景遮挡或越界回声

只有拆层，才能移动图片焦点、改变旋转、替换源图或转为可编辑 PPTX。不要用一张扁平化截图冒充复刻能力。

### 7. 固定顺序迭代

每轮只按以下顺序修正：

1. 画布与缩略图轮廓
2. 主重心、反重心和负空间
3. 标题包围盒与基线
4. 主视觉包围盒、旋转与裁切焦点
5. 色彩预算和明暗
6. 遮挡、圆角、边框与阴影
7. 颗粒、噪声和 1px 工艺

大轮廓未通过时，禁止把时间花在纹理和微文案上。

## 渲染与对比

示例是纯 HTML / CSS / SVG 重建，不包含参考图片：

```bash
node scripts/validate_deck.cjs \
  assets/reference-reconstruction/black-blue-cover-rebuild.html

NODE_PATH="<workspace-dependencies-node_modules>" \
node scripts/render_slides.cjs \
  assets/reference-reconstruction/black-blue-cover-rebuild.html \
  <render-output>
```

把同尺寸参考图与渲染图生成叠图、差异图和色彩预算指标：

```bash
NODE_PATH="<workspace-dependencies-node_modules>" \
node scripts/compare_reference_render.cjs \
  <reference.png> <render.png> <comparison-output>
```

输出：

- `overlay.png`：50% 透明叠图，检查标题基线、包围盒、旋转和裁切偏差。
- `difference.png`：检查大尺度颜色场和边缘差异。
- `metrics.json`：检查黑场、蓝色能量和高亮面积预算。

`pixel_mae` 受字体栅格和噪声影响，只作回归信号；优先看 `blurred_structure_mae`、叠图和 25% 缩略图。参考复刻没有“凭感觉一次通过”，必须至少经历一次对比后的修正。

## 结果验收

- 画布尺寸与参考完全一致。
- 25% 缩略图下，标题块、主视觉块、负空间和越界对象形成相同轮廓。
- 主标题、主视觉和主要支撑对象的包围盒偏差默认不超过画布尺寸的 2%–3%。
- 主视觉旋转默认不超过 2° 偏差。
- 图片主体与参考拥有相同焦点方向和视觉重量，未发生错误裁切。
- 遮挡顺序、局部高色度区域和底色负空间与参考一致。
- 没有用参考图作为不可见底图或最终页面截图。
- 迁移模式没有复制参考品牌、Logo 和专属资产。
- 最终 PPTX 中标题、图片、主几何、Logo 和关键线条可独立编辑；源图仍可重新裁切和移动。

完成度不够时，先报告最大的几何偏差并继续修改，不用长篇设计分析掩盖尚未做出来的事实。
