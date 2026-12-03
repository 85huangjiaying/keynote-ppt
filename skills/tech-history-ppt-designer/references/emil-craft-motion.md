# Emil 工艺与演示动效

本文件提炼自 `emilkowalski/skills` 中的 `emil-design-eng`，只保留适用于 PPT 模板、HTML 演示和数据叙事的部分。原 Skill 若已安装，涉及交互实现时优先读取原文。

## 目录

1. 工艺原则
2. 是否需要动画
3. 演示动效默认值
4. 动画类型选择
5. 性能与可访问性
6. 审查格式
7. 图表分步揭示
8. 平滑裁切与对象连续
9. 遮罩与镂空动效
10. Motion Contract
11. HTML 实现
12. 动效验收

## 1. 工艺原则

### 品味来自训练

不要把“高级”当形容词。打开优秀参考，拆解它为何成立：标题轴、留白、密度、材料、动效、数据层级分别承担什么职责。设计决定必须可描述、可比较、可复现。

### 不可见细节会累积

单个页码位置、数字宽度、图例间距或转场曲线未必被观众意识到，但它们共同决定整套是否可信。优先修正：

- 中文语义断行
- 图表标签基线
- 统一页码与标题轴
- tabular numbers
- 纹理遮挡正文
- 相同角色使用不同间距或字体

### 好默认值胜过大量选项

模板默认状态必须漂亮且能直接使用。先给一套明确的网格、色彩、字号、图表和转场，不要把未解决的设计问题转化成一长串可配置参数。

### 一致人格

动效的速度、缓动与幅度必须匹配视觉：

- 科技史研究：克制、精确、无弹跳
- 文化档案：较慢的显影与线条揭示
- 数据发布：迅速、清晰、强调读数变化

不能使用同一套通用弹簧覆盖所有页面。

## 2. 是否需要动画

先按顺序回答：

1. 观众多久会看到一次？高频操作越多，动画越短或直接取消。
2. 动画承担什么功能？只接受解释、空间连续、状态反馈、避免突兀变化。
3. 是否阻碍阅读或翻页？有阻碍则删除。
4. reduced motion 下是否仍能理解？不能则重新设计。

静态 PNG、打印版、模板母版不需要动画。可播放 HTML 或正式演示才考虑动效。

## 3. 演示动效默认值

```css
:root {
  --ease-out: cubic-bezier(.23, 1, .32, 1);
  --ease-in-out: cubic-bezier(.77, 0, .175, 1);
  --motion-fast: 160ms;
  --motion-standard: 240ms;
  --motion-narrative: 420ms;
}
```

- 页面切换：默认即时或 180–240ms crossfade。
- 标题入场：240–320ms，`translateY(10px)` + opacity。
- 图表系列：240–420ms，只在解释数据时使用。
- 线条绘制：可用于时间轴或路径，避免整页所有线一起动画。
- stagger：30–80ms；只用于少量同类元素，不阻塞互动。
- 离场通常比入场快 20–35%。
- 禁止 `transition: all`、`ease-in`、`scale(0)` 与无休止 ambient motion。
- 不按“单页最多 3 个动画”计算效果数量；按 1–5 个叙事步骤控制注意力。同一步的多个对象属于一个 beat。
- 不使用 400% 放大、跳跃、旋转或重复圆圈制造强调。优先降低其他内容、改变一个状态或贴近证据加短注释。
- 不把所有动画机械设为“与上一动画同时”。同一论点组内的数据、标签和注释可以同步；不同论点仍由点击或明确节拍分开。
- 相邻自动动画只有在空间连续或因果关系明确时才允许轻微重叠，用于消除空档而不是追求持续运动；不使用“前一动画进行到 80%”等固定规则。

## 4. 动画类型选择

### Crossfade

适合纸白页与深色页之间的克制转场。避免在同一位置看到两个锐利对象长时间叠加。

### Reveal / Clip-path

适合历史图像显影、时间轴展开和档案扫描。揭示方向应匹配阅读顺序。

### Line drawing

适合少量时间轴、轨迹或系统路径。不要用于所有边框。

### Number ticker

只用于观众需要关注数值变化的时刻。必须使用 tabular numbers，结束后数字不能抖动。

### Stagger

适合 3–5 个阶段或图例依次进入。延迟过长会让演示显得慢。

### 页面关系

不要把“翻转 = 两面性、压碎 = 否定、推进 = 递进”当成固定语义词典。页面关系优先使用：

- 同一对象延续：位置 / 裁切 morph
- 观点替换：短 crossfade
- 时间 / 路径推进：与阅读方向一致的 reveal
- 章节切换：即时切换或克制 fade

戏剧化转场只有内容本身要求舞台化表达时使用。快闪视频、音频踩点和一页一帧的长序列属于独立视频制作，不进入普通演示默认工作流。

## 5. 性能与可访问性

- 只动画 `transform` 和 `opacity`；避免逐帧改变布局尺寸。
- 对 hover 动效使用 `@media (hover: hover) and (pointer: fine)`。
- 为 `prefers-reduced-motion: reduce` 提供即时切换或短 crossfade。
- 截图与导出模式必须禁用动画、随机数和当前时间。
- 慢速播放或逐帧检查协调动效，观察缓动、起止点和多属性同步。

## 6. 审查格式

审查交互或动效时使用表格：

| Before | After | Why |
| --- | --- | --- |
| `transition: all 400ms` | `opacity 200ms, transform 240ms var(--ease-out)` | 减少重绘并让反馈更即时 |
| `scale(0)` | `translateY(10px); opacity: 0` | 从接近最终状态进入更自然 |
| 所有图表同时出现 | 关键系列 50ms stagger | 保持阅读顺序但不拖慢演示 |

没有动效问题时，不为了填表创造问题。

## 7. 图表分步揭示

图表动画需要单独设计，因为默认“一次出现全部元素”会抢先泄露结论，而机械地“按类别出现”又未必符合讲解逻辑。正确单位不是软件中的系列或类别，而是演讲者一次能够说清的观点。

### 叙事顺序

1. **上下文**：坐标轴、基线、单位、时间范围和必要背景先出现。
2. **证据步骤**：每一步同时出现一组数据标记、直接标签和对应文字说明。
3. **综合结论**：所有证据可见后，再强调总数、差距、拐点或结论。

默认 3–5 个步骤；超过 5 步通常应拆页。一个点击只推进一个可复述的观点。不要让观众等待多个无意义的点、柱或图例逐个出现。

### 同步原则

- 数据标记与解释它的注释使用同一个 `data-reveal-step` 和 `data-reveal-group`。
- 注释不早于证据，也不在证据之后单独点击才出现。
- 直接标签随数据进入；图例若不可避免，应在第一条相关数据前已建立。
- 揭示方向服从图形语义：时间线从早到晚、横条从基线到读数、文字按实际阅读方向。不要为了“擦除效果”反向运动。
- 饼图 / 环图只有在部分与整体关系确实重要时使用；分步展示不能修复不合适的图表类型。
- 组内同步不等于整页同时播放。先锁定一个可复述的 claim，再决定该组内部是否并行、stagger 或即时出现。

### 动画类型

- 柱 / 条：从共同基线 `clip` 或 scaleX/scaleY，原点必须是基线。
- 折线：按时间方向揭示路径，同时出现关键点，不让点早于线。
- 面积：与边界线同步揭示。
- 散点：按论点分组 fade，不逐点播放。
- 注释：短 fade 或同方向的 8–12px reveal；避免长距离飞入。

## 8. 平滑裁切与对象连续

“平滑裁切”不是放大镜特效，而是同一对象在两个状态之间保持身份连续。

适合：

- 从产品全貌进入一个关键局部
- 从地图全域进入一个地区
- 从档案原页进入一段证据
- 数值或刻度的确定状态变化

规则：

- 两个状态使用同一高分辨率素材、相同色彩处理和稳定锚点，并声明相同 `data-continuity-id`。
- 只改变裁切、位置和必要尺度；不要同时改变阴影、圆角、颜色和背景。
- 运动轨迹短而直接，240–420ms，无弹跳；放大终点必须比起点提供更多可读信息。
- 圆形“放大镜”只有在主题确实需要观察 / 检查隐喻时使用。默认用无边界裁切或整页摄像机移动，避免道具化。
- 数值变化优先真实数字插值；用图片裁切模拟数字只适合无法编辑的视觉素材，且终态必须准确。

## 9. 遮罩与镂空动效

遮罩动画通过控制可见区域来聚焦信息。它可以揭示视频、图片、路径或数据，但不能成为独立表演。

- 视频 / GIF 置于文字 mask 下时，只用于 1–4 个词的大号粗体；正文与数据保持真实文本。
- 页面聚焦遮罩应弱化非重点，而不是用巨大色块完全盖住上下文。
- 水位、波浪等隐喻只有在数据确实表示容量、占比或液位时使用；精确值仍需文本和尺度支持。
- mask 的移动方向与阅读或数据方向一致，结束后停在稳定状态。
- reduced motion 和静态导出显示确定 poster / 最终状态，不得出现黑帧、空字或缺失数据。

## 10. Motion Contract

为每个有动画的页面先写时间线：

```yaml
slide: 07
purpose: explain-three-drivers
trigger: click
base_context: axes-unit-source
steps:
  - id: 1
    claim: first-driver-dominates
    group: driver-a
    elements: bar-label-annotation
  - id: 2
    claim: second-driver-adds-scale
    group: driver-b
    elements: bar-label-annotation
  - id: 3
    claim: remaining-gap
    group: driver-c
    elements: bar-label-annotation
final_state: all-evidence-visible
reduced_motion: instant-step
export_state: final
```

没有 `purpose`、`claim` 或 `final_state` 的动画先删除。页面转场与页内揭示使用同一种速度人格，但不能同时抢夺注意力。

Motion Contract 可以用时间线或甘特式草图规划，但记录的是 beat、依赖、触发和最终状态，不是把每个软件效果拆成参数清单。自动序列要保留讲者停顿与观众读取时间；不能通过连续重叠把演示变成不可控视频。

## 11. HTML 实现

语义标注：

```html
<section class="slide"
  data-motion="progressive-reveal"
  data-slide="07" data-layout="analysis-chart"
  data-master="editorial-analysis" data-focus="chart"
  aria-label="三个增长驱动因素">
  <g data-reveal-step="1" data-reveal-group="driver-a">...</g>
  <p data-reveal-step="1" data-reveal-group="driver-a">第一项解释</p>
  <g data-reveal-step="2" data-reveal-group="driver-b">...</g>
  <p data-reveal-step="2" data-reveal-group="driver-b">第二项解释</p>
</section>
```

基础状态：

```css
[data-reveal-step] {
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 220ms var(--ease-out), transform 260ms var(--ease-out);
}
[data-reveal-step][data-visible="true"],
html[data-export-mode="static"] [data-reveal-step] {
  opacity: 1;
  transform: none;
}
@media (prefers-reduced-motion: reduce) {
  [data-reveal-step] { transition-duration: 1ms; }
}
```

控制器只需维护当前步骤，并让小于等于当前步骤的元素可见。键盘事件必须先判断是否还有页内步骤；全部揭示后再翻到下一页。倒退时按步骤回退，不随机隐藏元素。

`render_slides.cjs` 会设置 `html[data-export-mode="static"]` 并强制所有 reveal 元素进入最终稳定状态。

## 12. 动效验收

- 每一步是否对应一句可以说出口的结论
- 数据、直接标签和注释是否同一步出现
- 基线、单位和上下文是否在数据前已建立
- 是否不超过 5 步，且不存在等待式逐元素动画
- 裁切 / morph 是否保持同一对象身份与锚点
- 遮罩是否帮助聚焦，而不是隐藏必要上下文
- 快速连续翻页时是否不会排队播放旧动画
- reduced motion、静态截图和导出 PPTX 是否仍完整可懂
