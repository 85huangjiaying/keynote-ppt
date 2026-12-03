# 页面分镜、真实文案线框与审稿循环

## 目录

1. 目的
2. 页面生命周期
3. 分镜字段
4. 真实文案线框
5. 审稿与评论
6. 依赖驱动的生产顺序
7. Agent Experience
8. 禁止吸收的网页/视频默认项

## 1. 目的

把“直接做成品再返工”改成有证据的渐进确认：先确认叙事，再确认空间，再确认视觉。此方法吸收 HyperFrames 的 `plan → sketch → build`，但将视频状态改写为适合 PPT 的页面生命周期。

## 2. 页面生命周期

每页必须有一个状态：

`outline → wireframe → visual → qa → locked`

- `outline`：claim、role、source、visual model 已写清。
- `wireframe`：真实文案已进入最终位置，构图和层级可审。
- `visual`：真实素材、完整字体/色彩/材料处理已经落地。
- `qa`：浏览器、语义、艺术和发布闸门通过。
- `locked`：用户或项目负责人确认；后续修改必须说明原因。

状态只能向前移动。若结构变化，退回 `outline`；若位置/层级变化，退回 `wireframe`；若只是色彩或素材处理变化，退回 `visual`。

## 3. 分镜字段

项目级：

- `audience`
- `message`
- `narrative_arc`
- `format`
- `canvas`
- `design_direction`
- `status_summary`

逐页：

- `page` / `id`
- `status`
- `role`
- `claim`
- `real_copy`
- `evidence`
- `source`
- `visual_model`
- `narrative_role`
- `primary_focal`
- `locked_invariants`
- `review_notes`

页面计划使用 `assets/page-plan-template.json`。不要在不同文档重复维护页码和 claim；`page-plan.json` 是单一真源。

## 4. 真实文案线框

线框不是灰色占位模板，必须放入用户的真实标题、真实数据、真实标签和真实长度。没有真实长度就无法验证换行、焦点和负空间。

线框只使用：

- 背景色与墨色；
- 一个焦点色；
- 最终字号等级和真实文案；
- 简单矩形/圆/线作为图片、图表、机制图的语义占位；
- 必要的安全边界和裁切框。

线框不使用：

- 材质、纹理、发光、阴影；
- 装饰小字、假 UI、状态栏；
- 全套品牌皮肤；
- 动画；
- 15 个网页组件凑密度。

确认线框即确认：placement、hierarchy、copy、reading order、primary focal。视觉阶段只“上妆”，不得把左文右图偷换成卡片阵列，也不得因找到一张漂亮图就重构整页。

## 5. 审稿与评论

评论文件使用 `assets/review-comments-template.json`：

- 每条评论必须指向明确页码；
- 类型为 `content / structure / visual / crop / typography / qa`；
- 记录 pass、status、decision 和 resolved_at；
- 只修改被点名页面；若共享令牌必须变更，列出受影响页面并重新验收。

审稿分三次：

1. `outline review`：这套演示到底讲什么、为什么这样排序。
2. `wireframe review`：真实文案下的构图、层级、裁切位和节奏。
3. `final review`：视觉系统、图片处理、语义图形和发布证据。

自主执行时不必等待每个确认，但仍生成相同产物并记录内部判断；不得跳过 wireframe 和逐页 review。

## 6. 依赖驱动的生产顺序

流程是依赖图，不是死板的按钮清单：

```text
content contract
→ page plan
→ real-copy wireframe
→ confirmed direction
→ design spec + asset preflight + diagram research
→ visual build
→ static/design/page-plan lint
→ browser render + evidence
→ human review + revision
→ editable export + comparison render
```

只有独立任务可以并行：方向确认后，图片预检、字体准备和机制研究可以并行；页面构建可按已锁定的页面独立推进。内容、线框、渲染证据和发布闸门之间的依赖不可倒置。不得在素材未就绪时用临时图片完成“最终排版”，也不得在浏览器渲染前声称 QA 完成。

## 7. Agent Experience

AX 不是给 Agent 做一套网页面板，而是让 Agent 的设计决策可看、可改、可追溯：

- 参数有 schema，不让用户编辑会破坏语义的值；
- 页状态清晰，知道当前能改什么；
- 预览使用真实内容，不用 generic placeholder；
- 评论精确落到页和对象；
- 每次渲染附带版本、输入哈希和截图哈希；
- 找到问题时给出 selector、bbox、页面和局部截图，而不是一句“布局可能有问题”。

这是从 Remotion Studio 可编辑参数和 HyperFrames 状态/评论机制中吸收的部分；不引入视频时间线或网页控件作为 PPT 的视觉语言。

## 8. 禁止吸收的默认项

- 设计选择器要求 15+ 组件：适合网页预览，不适合 PPT；拒绝。
- 每帧必须 6–10 个视觉角色、两个焦点：会制造噪音；拒绝。
- 所有装饰持续漂移或呼吸：静态演示没有此义务；拒绝。
- 每页强制铺满、禁止安静区域：与演示节奏和语义留白冲突；拒绝。
- 为显得“系统化”而添加 overline、版本号、状态字、细线和注册标记：除非有真实信息职责，否则拒绝。
