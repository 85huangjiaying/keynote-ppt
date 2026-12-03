# Blueprint SVG Motion V5.2

一套研究优先的 Making Software 风格技术解释动画 Skill。V5.2 是一次对抗式复审版本：不仅检查公式和最终帧，也检查真实播放时间、每个状态类别、循环语义闭合、结构拓扑、浏览器资源状态、可访问性、干净重建和测试工具自身是否可信。

## 打开

- `examples-v5/index.html`：十个原理的完整入口。
- `SKILL.md`：研究门槛、结构建模、动画语法和验收规则。
- `research/ten-principles-v5.md`：十项科普、来源、动画映射和建模边界。
- `qa-v5.2/AUDIT.md`：两轮复审发现的 Bug、修复和剩余限制。
- `qa-v5.2/results.json`：逐示例浏览器与结构验收结果。
- `qa-v5.2/runtime-audit.json`：独立墙钟播放测试。
- `qa-v5.2/adversarial-contact-sheet.png`：十项动画关键帧人工复核总览。

每个示例都是可独立运行的 HTML，支持播放、暂停、重播和时间轴拖动，并暴露：

```js
window.Explainer.setProgress(0.5)
window.Explainer.getProgress()
window.Explainer.play()
window.Explainer.pause()
window.Explainer.restart()
window.Explainer.qa()
window.Explainer.debug()
```

## 重新构建与验收

```bash
python tools/build_v5.py
python tools/run_qa_v5_2.py
```

`run_qa_v5_2.py` 会隔离运行十个浏览器任务、保存每项结果、执行独立墙钟测试、检查 21 个 progress 采样点、比较循环首尾的 SVG 属性与像素、测试暂停和 Reduced Motion 是否停止 RAF，并在干净复制目录中重新构建。

资源有限时可降低并发：

```bash
QA_WORKERS=1 python tools/run_qa_v5_2.py
```

## V5.2 新修复

- 纠正 CRT 循环相位跳变，并将束流改成“场前直线—场内曲线—场后切线直线”。
- 让 HDD 明确经历静止、寻道、等待扇区、读取、回位、静止，并保证 `1 → 0` 几何与状态文本闭合。
- 暂停、手动拖动和 Reduced Motion 现在真正取消 RAF，而不是只停止视觉变化。
- 扬声器拆分固定框架、运动音圈/纸盆、柔性悬边和弹波，电流反向时力箭头同步反向。
- 光圈叶片保持刚体路径，只通过旋转运动；解析圆明确标为“等效入口瞳”，不冒充精确连杆几何。
- 高斯核框修正为真实 5×5 单元跨度，并高亮与之对应的输出像素。
- 互电容手指在接触帧恰好接触玻璃，不再穿透；场线连接 TX 与 RX 层。
- TN LCD 的控制量改称 `NORMALIZED DRIVE`，避免把 0–1 状态误写成真实电压。
- 修复视觉 QA 导出为透明黑图却得到“完美相似度”的测试工具 Bug。
- 真实时间测试使用浏览器测得的 elapsed time，而不是假设 `waitForTimeout(300)` 恰好等于 300 ms。
- 构建和迁移脚本通过干净重建与幂等测试；旧版 QA 入口已从发布包删除。

## 边界

通过 V5.2 表示图、动画和声明的教学模型一致，不表示所有硬件示例已经成为制造级图纸或多物理场仿真。互电容场线、CRT 电子光学、TN 液晶、扬声器声学和光圈叶片轮廓仍有明确的定性或参数化边界，详见研究文档与审计报告。
