# Editorial Concept Diagram Skill

一个用于生成极简编辑部概念插图的 Skill。它将抽象观点、框架和关系转译为高留白、浅粉彩、细线、等宽字体的 HTML/SVG 图解。

## 文件

- `SKILL.md`：完整生成规范与执行流程；
- `references/style-analysis.md`：参考图的细节拆解；
- `templates/editorial-diagram-base.html`：可复用空白模板；
- `examples/triangle-writing-model.html`：完整三角关系示例；
- `examples/triangle-writing-model.png`：示例渲染图。

## 使用方式

将整个目录交给支持 Skills 的 Agent，或直接把 `SKILL.md` 放入对应 Skills 目录。调用时提供主题、核心观点、概念角色和画布比例，Agent 应输出一个不依赖外部资源的单文件 HTML。
