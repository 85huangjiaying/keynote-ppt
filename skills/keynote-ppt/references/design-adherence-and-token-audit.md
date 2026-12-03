# Design Adherence 与令牌审计

## 目录

1. 规范真源
2. 审计维度
3. 视觉命题审计
4. 反 AI 审计
5. 自动化边界

## 1. 规范真源

在制作页面前写 `design-spec.json`。精确 token 是规范，解释性 prose 是上下文；二者冲突时以 token 为准，并更新 prose。

规范至少包含：

- `visual_thesis`
- `palette`：背景、墨色、主强调、辅强调、语义色；
- `typography`：角色、family、weight、size range、line-height；
- `spacing`：base unit、safe area、density range；
- `corners`：允许值及适用对象；
- `depth`：flat/subtle/material 及阴影允许值；
- `materials`：纹理、透明度、噪声、渐变的语义；
- `do` / `dont`；
- `anti_ai_negative`。

模板位于 `assets/design-spec-template.json`。

## 2. 审计维度

构建后、预览前检查：

1. **颜色**：所有显式颜色来自 palette；半透明衍生色必须能追溯到 token。
2. **字体**：family 和 weight 符合角色；不允许渲染时静默替换。
3. **圆角**：值与对象职责匹配；hero object 不能因为有圆角被误判为 card，但内容容器不得借材质之名滥用圆角。
4. **间距**：gap/padding 落在 density 体系；艺术性偏移必须记录为 exception。
5. **深度**：flat 体系没有阴影；material 体系的阴影方向和颜色一致。
6. **Do/Don't**：逐项查禁用动作，而不是只查代码格式。
7. **来源**：新增颜色、图标、纹理和图片有来源与角色，不能单页临时发明。

执行：

```bash
node scripts/lint_design_adherence.cjs index.html design-spec.json --strict
```

工具只能查显式 CSS token 和部分样式；CSS 变量、SVG paint、图片内部颜色仍需人工核对。

## 3. 视觉命题审计

Visual Thesis 应是一句可执行判断，例如：“把 Agent 的 context、tool 与 loop 呈现为逐级获得自主性的运行回路；能量集中在可行动节点，背景保持沉默。”

检查每页：

- 主视觉是否是命题的一个变体，而不是换图；
- 色彩、材料、几何和裁切是否服务同一命题；
- 不同页是否有角色差异而又保留家族相似性；
- 去掉主题词后，页面是否仍像任意科技模板。若是，命题太弱。

## 4. 反 AI 审计

重点找以下“低成本系统感”：

- 线条 + 一行无意义小字；
- `NEXT STEP`、`SYSTEM ONLINE`、`FIELD GUIDE` 等假状态；
- 每页角落版本号、经纬度、分类标签；
- 全屏蓝紫渐变、平均点阵、无功能网格；
- 3/4 张等宽圆角卡片；
- 一致的左标题右图网页 hero；
- 小字号解释主要观点；
- 为填空而出现的副标题、英文翻译和装饰数据。

这些元素只有在具备真实职责且对内容有不可替代作用时才能保留。

## 5. 自动化边界

自动审计负责发现：invented colors、undeclared fonts、非法圆角/阴影、溢出、裁切、资源失败和截图证据不一致。

人工审稿负责判断：视觉命题、信息必要性、图片情绪、材料真实感、灰度层级、演讲距离、语义准确性和“是否像人类设计师做了选择”。两者互补，任何一方都不能替代另一方。
