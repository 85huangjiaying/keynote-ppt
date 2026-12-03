# 演示稿发布前的强制自检与发布闸门

## 1. 绝不允许“生成完就发”

每次修改都必须经历：渲染 → 总览 → 单页 100% → 边缘检查 → 修正 → 重渲染。不能只看代码、HTML DOM 或 contact sheet。

## 2. 自检顺序

### Gate A：技术完整性

- 所有页面尺寸一致；
- 字体加载完成；
- 无溢出、截断、白边、黑帧；
- 图片和 SVG 实际加载；
- 导出 PPTX 与浏览器 PNG 比较一致。
- 每页截图和 contact sheet 有真实路径、画布尺寸与 SHA-256，清单值与文件一致；
- 字体加载完成后再执行 DOM 包围盒、溢出与越界检查。

### Gate B：文字与排版

- 标题无重叠、无意外断行；
- 中文字距、行距和字重稳定；
- 标题与内容模块安全距离成立；
- 所有小字有真实职责；
- 没有装饰英文 kicker、竖线 quote bar、AI 式 takeaway 条。

### Gate C：图片主体与融合

- 每张主图有 Subject Contract；
- 抠图、贴纸或材料拼贴图片有 Image Object Contract，并声明 object mode、integrity lock、edge、support、shadow、texture scope 与 family；
- 主体没有偏出画面；
- 图片四边无硬边；
- 图片不是独立黑矩形悬浮在背景上；
- 颜色、亮度和背景连续；
- 文字与主体没有互相压迫。
- 人脸、产品标签、屏幕、铭文和数据没有被重绘或纹理污染；
- 同一图片 family 的白边、阴影、材料和粗糙度一致，贴纸化有 Visual Thesis 依据而非默认滤镜。

### Gate D：图形语义

- 线连接真实节点；
- 节点与标签共享坐标与锚点；
- 分组层级明显；
- 治理层、主循环、证据层不混在同一视觉层级；
- 遮住标题后仍能复述主要关系。

### Gate E：缩略图与节奏

- 25% 总览中主标题、主视觉和阅读顺序可辨；
- 连续页面宏观轮廓有变化；
- 没有重复“左文右图 + 小图”的模板；
- 峰值页与安静页有明确节奏差异。

### Gate F：Frame-first 静态终态

- 每页已声明并呈现 `resolved_state`；
- 关闭动画后结论、证据和关系完整；
- 第一视觉承担内容职责，不是泛科技资产；
- macro / meso / micro 尺度来自内容层级；
- 没有把导航、状态栏、卡片栅格、微型 metadata 或浏览器 hero 当成 PPT 构图；
- 参数化字段不会破坏图形拓扑、主锚点、裁切保护区和阅读顺序。

### Gate G：Production State 与设计遵循

- `page-plan.json` 使用真实文案并通过生命周期检查；
- 线框已用真实文案确认，visual build 没有擅自重画构图；
- `design-spec.json` 的颜色、字体、圆角、间距与深度令牌已审计；
- 支持参数化的 frame 已通过声明的边界案例，或明确记录 not applicable；
- 每页有具体审稿记录，而不是统一写“已检查”；
- `render-evidence.json` 来自当前输入，哈希与文件一致；有浏览器 finding 时已检查对应局部裁切。

## 3. 四边放大检查

除整页外，对每张页面至少检查四个边缘区域：

- 左边 15%；
- 右边 15%；
- 顶部 12%；
- 底部 12%。

寻找硬边、白边、主体切断、蒙版突变和越界元素。图片合成页面必须额外检查图片进入页面的过渡区。

## 4. 禁止发布条件

以下任一项为 `false`，不得向用户发送下载链接：

```yaml
qa:
  rendered_in_browser: true
  contact_sheet_reviewed: true
  every_slide_reviewed_at_100_percent: true
  title_overlap_free: true
  text_clipping_free: true
  subject_crop_safe: true
  hard_image_edges_free: true
  diagram_connections_valid: true
  page_edge_check_passed: true
  export_matches_preview: true
  static_resolved_state_passed: true
  frame_scale_passed: true
  web_chrome_absent: true
  text_measured_after_fonts_loaded: true
  real_copy_wireframe_reviewed: true
  page_plan_linted: true
  page_lifecycle_current: true
  design_adherence_passed: true
  parameter_stress_passed_or_not_applicable: true
  review_notes_recorded: true
```

不得用“已经自检”代替真实检查。每次声称自检前，应实际打开 contact sheet 和高风险单页。

## 5. 风险页优先级

高风险页面必须单独放大检查：

- 两行以上超大中文标题；
- 复杂 SVG 路径与节点；
- 右侧图片主体靠边；
- 渐变蒙版融合图；
- 多层毛玻璃；
- 图片和背景颜色接近但不完全一致；
- 任何修改过定位、尺寸、object-position 的页面。

## 6. 发布评分门槛

- 内部草稿：可低于 65，但必须明确标注草稿；
- 用户评审版：不低于 75，且无致命缺陷；
- 正式完成版：不低于 85；
- 任何致命缺陷存在时，评分上限 49，不得发布。

## 7. Density Gate：空白与支持层

每页发布前额外检查：

- 最大空白区域是否有 `focus / breathing / transition / anticipation / speaker-safe / image-protection` 中的明确职责；
- 是否存在像遗漏了模块一样的矩形死区；
- 是否优先重排主结构，而不是直接加卡片；
- 支持层是否增加新信息，而不是复述流程或标题；
- 标题与第一模块是否按真实包围盒留出安全距离；
- 连续页面是否机械复用三卡片、两栏列表或左文右图；
- 右侧图片是否有真实视觉重量，而不只是占面积；
- speaker-led 页面是否因填空而出现小字和长段落。

新增 QA gate：

```yaml
qa:
  negative_space_intent_declared: true
  accidental_dead_zone_free: true
  support_layer_semantic: true
  title_content_gap_safe: true
  repeated_layout_signature_controlled: true
  visual_weight_balanced: true
  editable_delivery_or_exception_declared: true
```

任一项为 `false`，不得声明正式完成。
