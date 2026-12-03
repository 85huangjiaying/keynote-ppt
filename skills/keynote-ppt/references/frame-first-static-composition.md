# Frame-first 静态构图系统

## 1. 目的

把 Remotion 与 HyperFrames 中适用于固定画布的生产方法迁移到 PPT，而不是把视频模板、网页 UI 或动效装饰搬进幻灯片。

核心迁移只有四件事：

1. 把每页视为有明确尺寸、输入和稳定终态的 `Frame Composition`；
2. 先完成静态终态，再考虑动效、导出或参数化编辑；
3. 把视觉系统与页面构图分开：视觉系统规定材料和人格，内容关系决定布局；
4. 用真实渲染、文本测量、包围盒和截图证据验证，而不是凭代码自述。

来源仅用于方法研究：

- Remotion：`Still`、固定 composition、显式 props、文本测量和确定性渲染；
- HyperFrames：`layout before animation`、frame-scale design spec、静态草图 / contact sheet / final 三段评审和渲染检查。

不得复制它们的默认视觉皮肤。尤其不得自动引入网页卡片、HUD、微文案、霓虹蓝紫渐变、环境网格、无意义分隔线或“所有装饰都要动”的视频惯例。

## 2. Frame Composition Contract

写 HTML 前，为每页建立下面的最小契约。它不是额外文案，不能原样显示在画面中。

```yaml
frame_id: 03
frame_role: cover|section|claim|evidence|comparison|mechanism|data|case|closure
claim: 遮住标题后仍应成立的一句结论
resolved_state: 这一页在最终稳定帧中已经完成了什么表达
composition_posture: centered|rule-of-thirds|asymmetric|split|layered|strip|custom
primary_focal: 唯一第一视觉对象
focal_bbox_norm: [x, y, w, h]
scale_roles:
  macro: 主视觉或主命题
  meso: 证据、结构或对照
  micro: 必要标签、来源或数据注释
content_regions:
  - role: claim|evidence|object|relation|source
    bbox_norm: [x, y, w, h]
depth_model: flat|overlap|foreground-midground-background|custom
editable_props: [title, evidence, focal_asset, emphasis]
locked_invariants: [主锚点, 阅读方向, 色彩语义, 图形拓扑]
anti_ai_negative: [decorative-microcopy, fake-ui, repeated-card-grid]
```

### 契约解释

- `resolved_state` 是静态终态，不是动画脚本。PPT 用户只看到这一状态也必须理解。
- `primary_focal` 默认只有一个。比较页可以有两个同级对象，但它们共同回答一个问题。
- `scale_roles` 描述相对视觉权重，不强制固定字号或百分比。
- `editable_props` 只开放安全变量；不会改变图形含义的内容才允许参数化。
- `locked_invariants` 防止换文案、换图片或自动适配时破坏构图和语义。

## 3. Still-first：先做静态终态

生产顺序固定为：

```text
Content Contract
→ Frame Composition Contract
→ 灰度语义骨架
→ 静态终态 HTML
→ 真实浏览器截图
→ 单页 100% 与 contact sheet 检查
→ 视觉修正
→ 可选动效 / 可编辑 PPTX
```

禁止先写入场动画，再用动画掩盖静态布局空洞。禁止把“元素会依次出现”当成页面最终状态不成立的理由。

静态终态必须通过：

- 标题关闭测试：遮住标题仍能看出主要对象、关系或证据；
- 动画关闭测试：禁用动画后信息完整，图片不在初始透明状态；
- 缩略图测试：25% 尺寸仍能辨认第一视觉、结构轮廓和节奏角色；
- 灰度测试：去色后视觉层级不依赖同明度的炫色；
- 换题测试：替换成无关主题后，构图不应仍然毫无损失地成立。

## 4. Design Spec 是人格，不是布局

视觉规范只锁定：

- 颜色角色与使用边界；
- 字体角色、字重关系与授权来源；
- 材料、边缘、纹理、影像处理和深度人格；
- Signature Visual 的语义与状态变化；
- 明确的 Do / Don't。

视觉规范不得锁死每页都使用同一左右分栏、三卡片、中心圆或同一图片窗口。页面几何来自 `claim + relation + evidence`，不是来自品牌色或主题名称。

可以把 token 暴露为 CSS 自定义属性，但不得允许模型在单页临时发明颜色：

```css
:root {
  --canvas: #090b0d;
  --ink: #f2f3f4;
  --accent-active: #36c6d3;
  --accent-warning: #e1a446;
  --font-display: "Project Display";
  --font-body: "Project Sans";
}
```

## 5. Frame scale，不是网页 scale

迁移视频框架时只吸收“按观看距离放大视觉权重”，不照搬统一字号表。

### 尺度判断

- `macro` 必须承担结论、主体或决定性关系，不能只是一个被放大的装饰数字；
- `meso` 承担证据、机制部件、比较对象或结构层；
- `micro` 只承担来源、对象标签、数据标签、法律文本或必要导航；
- 任何看不清也不影响理解的 `micro` 都应删除，而不是继续缩小；
- 第一视觉与第二视觉应形成明显断层，但断层来自内容权重，不强制 3:1、5:1 或固定面积比例。

### 页面不是网页

禁止默认使用：

- 导航栏、状态栏、标签胶囊、浏览器窗口、产品仪表盘；
- 一组等宽圆角卡片作为通用内容容器；
- 左上眉题 + 标题下细线 + 右下页码的机械组合；
- 依靠 hover、滚动或点击才能成立的内容；
- 网页正文级的小字号和弱对比边框。

只有内容本身是产品界面、控制台或真实软件流程时，才可重建界面，并标记为 `evidence-view`，不得把伪界面当作科技装饰。

## 6. 参数化，但不模板化

借用 Remotion 的 props / schema 思路，为可编辑页面声明安全参数，而不是让用户自由改坏整套结构。

```json
{
  "title": { "type": "string", "maxChars": 18 },
  "evidence": { "type": "array", "minItems": 2, "maxItems": 4 },
  "focalAsset": { "type": "image", "slot": "hero-right" },
  "emphasis": { "type": "enum", "values": ["first", "second", "balanced"] }
}
```

参数化规则：

- 文字长度改变时优先重排或换兼容版式，不无下限缩字；
- 数量超出 `maxItems` 时拆页，不挤进更多卡片；
- 图片槽位必须声明裁切焦点、保护区与允许的纵横比；
- 用户可改内容与强调项，不能通过参数改变关系图拓扑或 Signature Visual 的含义；
- 同一结构至少准备短标题、长标题和无图片三种压力状态。

## 7. 文本测量与布局预检

浏览器截图前必须等待字体加载，再用真实 DOM 测量。CSS 估算和字符数只能用于预警。

至少检查：

```js
await document.fonts.ready;

const overflow = el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
const rect = el.getBoundingClientRect();
const insideCanvas = rect.left >= 0 && rect.top >= 0 &&
  rect.right <= canvas.clientWidth && rect.bottom <= canvas.clientHeight;
```

对动态标题执行：

1. 按真实字体测量；
2. 在预设字号档位内选择，不连续缩到不可读；
3. 超限时依次尝试合理换行、扩大文本区域、切换兼容版式、拆页；
4. 只有以上都不成立时才缩字，并记录 exception。

边框若只用于调试，使用 `outline`，避免改变盒模型。导出前移除调试轮廓。

## 8. 确定性与截图证据

静态 PPT 需要比视频更强的可重复性：

- 禁止未设种子的随机数生成点阵、噪点、位置或颜色；
- 禁止渲染时从网络临时拉素材；
- 固定画布、字体文件、资产路径、浏览器缩放与截图尺寸；
- 字体按 family + weight 分别等待和核验；不要只加载 Regular 却在页面中伪用 Bold；
- 同一 HTML 与资产在同一环境下应生成相同 PNG；
- 当前 HTML、props 与所有本地浏览器资源都记录哈希；出现渲染时 HTTP 资源时 evidence 不得标记 deterministic；
- 每页在 `visual-manifest.json` 中保存截图路径、尺寸、SHA-256 与检查时间；
- contact sheet 只检查系统节奏，单页 100% 检查才确认文字、裁切和边缘。

这些证据不能证明审美优秀，但能阻止“没有真正渲染却声称检查过”。

## 9. 从动态框架明确拒绝的规则

以下做法可能适合营销视频，但不得进入静态 PPT 默认值：

| 动态框架惯例 | 静态 PPT 决策 |
| --- | --- |
| 每个装饰都持续漂移 / 呼吸 | 拒绝；装饰必须先有静态语义 |
| 每帧 6–10 个视觉角色 | 拒绝固定数量；由内容密度决定 |
| 每帧至少两个焦点 | 拒绝；默认一个主焦点 |
| 每页必须有环境网格、光晕、颗粒 | 拒绝；只在编码变量或材料时使用 |
| 规则线、微型 metadata 增加制作感 | 拒绝；线与文字都必须通过职责测试 |
| 视频色彩必须更亮、更强 | 不照搬；按投影环境、观看距离和内容决定 |
| 页面填满才显得 produced | 拒绝；负空间可以承担聚焦、呼吸和期待 |

## 10. Frame-first 发布检查

每页发布前回答：

1. 是否存在明确 `resolved_state`，且静态截图已经显示该状态？
2. 第一视觉是否直接承担本页结论，而不是泛科技资产？
3. `macro / meso / micro` 是否来自内容层级？
4. 是否把网页组件误当成 PPT 构图？
5. 参数变化是否会破坏语义拓扑、裁切焦点或阅读顺序？
6. 字体是否加载后再测量，是否存在真实溢出证据？
7. PNG 是否有路径、尺寸与哈希，且已经实际打开检查？
8. 点阵、渐变、网格、发光和线条是否都有可复述含义？

第 1、2、4、6、7 任一失败，不得进入 PPTX 导出。
