# Bundled Visualization Engines

这两个完整引擎来自用户提供的 Skill 包，保留其方法、模板、示例 HTML、研究文档与可运行工具；栅格参考图和 QA 截图未打包。

## 1. Editorial Concept Diagram

入口：`editorial-concept-diagram/SKILL.md`

用于抽象观点、角色关系、张力、闭环、层级与方法论。应完整读取它的内容转译、几何原型、组件语法、生成流程和自检清单，而不是只借用浅色、打字机字体或三角形外观。

可复用资产：

- `templates/editorial-diagram-base.html`
- `examples/triangle-writing-model.html`
- `references/style-analysis.md`

集成时把暖白、粉彩和等宽字体视为该引擎的默认皮肤；当主项目是黑色科技、品牌色或其他视觉系统时，可以更换皮肤，但不得改变概念角色、关系方向、结构骨架和标签层级。

## 2. Blueprint SVG Motion

入口：`blueprint-svg-motion/SKILL.md`

用于系统、产品、算法、硬件、Agent 机制、场、信号、状态转换和因果动画。应完整执行研究 dossier、机制到动画映射、绘图规则、运动规则、精度声明、确定性 API 与多层 QA；不能只借用蓝色线稿外观。

可复用资产：

- `research/ten-principles-v5.md`
- `examples-v5/` 十个机制示例
- `tools/` 构建、状态截图与对抗性 QA
- `qa-v5.2/` 非栅格审计结果

蓝色技术手册样式是默认皮肤，不是强制皮肤。结构、因果、状态、不变量与独立验证属于强制机制；主项目的颜色、字体和版式由顶层 Skill 的 Visual Language Matrix 控制。

## 3. 路由与优先级

1. 顶层 Skill 的 Content / Expectation / Canvas / Typography / Asset Contract 负责项目边界。
2. `editorial-concept-diagram` 负责抽象关系的图形语法。
3. `blueprint-svg-motion` 负责机制、状态、约束、动画和独立 QA。
4. 顶层 Art Direction 负责最终皮肤、节奏和整套连续性。
5. `Presentations` skill 负责可编辑 PPTX 实现与最终渲染检查。

单页可以组合两种引擎，但必须指定主引擎。例如 Agent 架构页以 Blueprint 机制为主，外围一句关系命题可使用 Editorial 的 Mechanism Caption；不得把两套视觉部件各取一点拼成风格拼盘。

静态 PPT 不强制复制 Blueprint 的完整动画运行时，但必须保留研究 gate、功能部件、约束、关键状态、不变量、简化边界和静态因果可读性。只有用户要求可播放 HTML 或机制动画时才运行其确定性 API 与完整时序 QA。
