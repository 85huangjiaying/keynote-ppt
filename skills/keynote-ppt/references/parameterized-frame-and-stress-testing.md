# 参数化 Frame 与压力测试

## 目录

1. 参数化原则
2. Schema
3. 元数据预检
4. 文本测量
5. 比例与 frame-relative 单位
6. 压力矩阵
7. 判定顺序

## 1. 参数化原则

吸收 Remotion 的 schema/default props 和 HyperFrames 的 composition variables，但只开放“安全参数”。

可编辑：标题、副标题、正文、数字、来源、图片路径、图像焦点、允许的主题 token。

锁定：语义拓扑、主锚点、阅读顺序、机制因果、页面角色、核心构图比例。

参数化的目标是让一个确认过的 frame 承受真实内容变化，不是把它变成万能模板。

## 2. Schema

HTML 中用 `data-prop-id="title"` 标记可替换对象。支持：

- 默认：替换 `textContent`；
- `data-prop-kind="image-src"`：替换 `<img>` 的 `src`；
- `data-prop-kind="alt"`：替换 `alt`。

参数声明在 `frame-props.schema.json`，模板见 `assets/frame-props-schema-template.json`。每项至少包含：type、required、default、max_length 或 asset constraints、fallback policy。

渲染前执行：

```bash
node scripts/validate_frame_props.cjs frame-props.schema.json props.json --resolved-output resolved-props.json
```

校验器会应用 default，再检查 type、required、enum、长度、数量、数值范围、additionalProperties 和可选 `format: local-asset`。压力矩阵可在根级声明 `"schema": "frame-props.schema.json"`，每个 case 会先校验再渲染。

不得暴露任意 HTML、任意 CSS 或任意坐标参数；这会让参数绕过设计系统。

## 3. 元数据预检

渲染前计算或记录：

- 图片自然宽高比、主体 bbox、焦点和透明通道；
- 文本语言、最长词、字符数、预期行数；
- 数据单位、精度、极值、是否含负数；
- 目标画布比例和投影环境。

静态画布尺寸应写在 Frame/Canvas Contract 中，不要为了一个输入临时改变。输入不同导致版式不兼容时，选择另一个已验证 layout variant。

## 4. 文本测量

先等待字体加载，再用真实 DOM 几何测量。测量和渲染必须使用完全相同的 font-family、weight、size、letter-spacing 和 line-height。

处理顺序：

1. 自然换行；
2. 调整列宽或切换兼容 layout variant；
3. 精简/分页；
4. 最后才在允许范围内缩字。

正文不要用强制 `<br>` 修换行。标题只有在逐词构图被明确确认时才允许手工断行。调试文本框使用 `outline`，不要用改变盒模型的 border。

对使用 transform/scale 的条形、遮罩和标签，元素必须是 block/inline-block/flex item，并有真实 width/height。inline span 或 0 宽自动元素上的 scale 可能静默失效，机器也未必能发现。

## 5. 比例与 frame-relative 单位

单一画布优先固定 px，便于像素级复刻。需要兼容 16:9、4:3、超宽或竖屏时：

- 根 frame 固定尺寸，并设 `container-type: size`；
- 允许用 `cqw/cqh` 表达与 frame 相关的字号和间距；
- 禁用 `vw/vh`，因为它们依赖浏览器窗口而不是幻灯片；
- 每个比例单独保存截图、联系表和 QA；
- 不要依赖浏览器响应式重排临时救场。

## 6. 压力矩阵

至少覆盖与页面相关的案例：

- `title-short`：最短真实标题；
- `title-long`：业务允许的最长标题；
- `body-max`：正文/标签达到上限；
- `items-min` / `items-max`；
- `image-none`：验证无图 fallback；
- `image-wide` / `image-portrait`；
- `numbers-extreme`：最长数字、负号、小数和单位；
- `latin-long-word`：英文长词或 URL；
- `canvas-variant`：每个受支持比例使用对应 HTML source。

模板位于 `assets/frame-stress-template.json`。执行：

```bash
node scripts/run_frame_stress.cjs index.html frame-stress.json stress-output
```

脚本为每个案例调用真实浏览器渲染并保存独立证据。任何案例失败都说明组件不安全，不能用“主样例没问题”放行。

## 7. 判定顺序

1. 是否改变事实或语义；
2. 是否溢出/裁切/遮挡；
3. 是否改变主焦点和阅读顺序；
4. 是否破坏负空间或视觉重量；
5. 是否仍符合设计 token；
6. 是否需要独立 layout variant。

不要靠无限缩字通过压力测试；严禁把所有字号降低到网页正文级别。
