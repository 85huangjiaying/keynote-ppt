# Blueprint SVG Motion V5.2 对抗式审计

## 结论

V5.1 的主要运行时修复是必要的，但仍不足以证明 Skill 可靠。V5.2 撤销了“只要页面 `qa()` 返回 true、循环截图误差很小，就可以宣布通过”的思路，改用多层独立证据：

- 21 个确定性 progress 采样点；
- 每个原理独立的 DOM／公式 oracle；
- SVG 全属性与文本的 `p=0`／`p=1` 语义闭合；
- 使用浏览器计算样式生成的非空可见 PNG 闭合图；
- 独立 700 ms 墙钟播放测试；
- 暂停、手动和 Reduced Motion 的 RAF 停止测试；
- 320、390、768、1440 px 布局检查；
- 控制台、页面错误、离线依赖、重复 ID／属性检查；
- 从干净复制目录重新构建并比较生成 HTML 哈希；
- 迁移脚本连续运行两次的幂等测试。

最终机器结果位于 `results.json`，独立墙钟结果位于 `runtime-audit.json`。

## 本轮发现并修复的 Bug

### 1. 视觉闭合测试实际上在比较两张黑图

早期 V5.2 QA 把 SVG 序列化后交给 CairoSVG，但 CSS 变量和页面样式没有可靠落入独立 SVG，透明背景在预览中显示为黑色。两张相同的空白／黑色图自然得到 `MAE = 0`，这是典型的伪通过。

修复：

- 从真实浏览器读取每个 SVG 元素的 computed style；
- 将 fill、stroke、opacity、字体、clip-path、mask 等写入克隆 SVG；
- 明确加入 `#fbfbfb` 纸张背景；
- 重新生成人工可读 contact sheet；
- 视觉闭合与完整 SVG 属性／文本闭合同时通过才算合格。

### 2. 时间测试假设等待 300 ms 就一定过去 300 ms

在高负载环境下，`waitForTimeout(300)` 的实际 elapsed time 可能明显大于 300 ms。旧断言用固定 300 ms 计算期望 progress，会把正确运行时误报为错误，也可能放过别的时序问题。

修复：

- 在浏览器中用 `performance.now()` 记录采样前后真实时间；
- 采样前后等待一个真实 `requestAnimationFrame`；
- 独立 700 ms 测试中，十项绝对 progress 误差为约 `0.00004–0.00242`；
- 暂停后 render count 保持不变且 `rafActive=false`。

### 3. CRT 循环存在粒子相位跳变

旧实现使用非整数相位倍率，`p=1` 到 `p=0` 时电子包位置改变，即使主体束流看起来接近闭合。

修复：

- 明确将 `p>=1` 映射到循环起点；
- 粒子相位使用整数周期；
- 粒子直接使用可见 SVG path 的 `getPointAtLength()`，避免“路径一套公式、粒子另一套公式”；
- 简化束流变为场前直线、场内抛物线式曲线、场后沿出口切线直达荧光屏；
- 验证出口切线解析延伸后恰好命中屏幕终点。

### 4. HDD 在循环边界跳回，状态机也不完整

旧实现到循环末尾仍停在目标磁道，然后瞬间跳回静止角度。像素差阈值较松时可能仍被判为闭合。

修复：

- 周期改为 `REST → SEEK → ON TRACK/WAIT → READ → RETURN → REST`；
- 磁头回位和盘片整周旋转都在周期内完成；
- 读取只在磁头位于目标半径且目标扇区实际经过磁头时发生；
- `p=0` 与 `p=1` 的几何、状态文本和属性完全相同。

### 5. 暂停后仍持续占用 RAF

旧实现即使暂停或 Reduced Motion，仍不断申请下一帧，只是不更新可见 progress。

修复：

- pause、manual scrub、Reduced Motion 都调用 `cancelAnimationFrame`；
- play 从当前 progress 重建 start time；
- 连续调用 play 不重置相位；
- `debug()` 暴露 `rafActive` 与 `renderCount` 供独立检查。

### 6. 扬声器把柔性支撑和固定框架一起移动

旧图把纸盆外缘当作整个运动组的一部分，没有表达固定 basket、柔性 surround 和 spider。电流为负时力箭头也没有反向。

修复：

- basket 保持固定；
- 音圈和纸盆为运动刚体；
- surround 与 spider 的路径连接固定端和运动端并随位移弯曲；
- 力箭头随电流正负反向，过零附近隐藏；
- 波前拥有独立传播相位，不附着在纸盆上。

### 7. 光圈通过变形叶片制造开口

叶片属于刚体。旧路径 morph 相当于让金属叶片在运动中拉伸变形。

修复：

- 八片叶片的 `d` 全周期不变，只改变刚体旋转 transform；
- 侧视物理 stop 被拆成上下两段，中间真实留孔；
- 正视解析圆明确标注为 `EQUIVALENT ENTRANCE PUPIL`；
- 不再声称这个教学轮廓证明了真实镜头的叶片联动和入口瞳放大率。

### 8. 互电容手指穿透玻璃，场线端点悬空

旧最大按压位置使指腹越过玻璃顶面约 2 SVG 单位；场线从同一高度出发和结束，没有连接 TX、RX 层。

修复：

- 最大按压时指腹下缘与玻璃顶面间隙严格为 0；
- 静止间隙为 18；
- 场线从 TX 高度连接到 RX 高度，并在手指靠近时向接触区弯曲；
- 静止态信号恢复到 1，避免 endpoint QA 假失败。

### 9. 高斯核框和实际 5×5 网格跨度不一致

单元步长为 36、可见宽度为 34。五个单元从首个左缘到末个右缘跨度为 178，而不是旧框的 170。

修复：

- 核框改为 178×178；
- 输出侧增加对应像素高亮；
- DOM oracle 检查 kernel index 与 output pixel index 使用同一个离散中心。

### 10. TN LCD 把归一化控制量标成真实电压

页面内部只有 0–1 教学状态，没有设备电压标定，却显示 `VOLTAGE`。

修复：改为 `NORMALIZED DRIVE`，保留理想 `sin²(rotation)` 模型的声明边界。

### 11. 单一 probe 不能覆盖状态机

V5.1 主要在一个中间帧调用页面 `qa()`。这会漏掉静止、回位、循环边界和短暂触发阶段。

修复：每页在 0–1 上检查 21 个 progress 值，并额外检查各机制的关键状态，例如 HDD 的六阶段、扬声器正负半周、互电容静止与接触、光圈关闭与打开。

### 12. 旧 QA 工具仍留在包内

`qa_v5.py`、`qa_v5_1.py` 和当前结果并存，会使使用者误运行旧验证器。

修复：V5.2 发布包只保留当前 QA 入口与构建所需迁移脚本。

## 逐项结果摘要

| 示例 | 21 点 QA | 语义闭合 | 可见像素闭合 | 墙钟播放 | Pause/RAF | 机制 oracle |
|---|---:|---:|---:|---:|---:|---:|
| 互电容触摸 | PASS | PASS | PASS | PASS | PASS | PASS |
| 高斯模糊 | PASS | PASS | PASS | PASS | PASS | PASS |
| 三次 Bézier | PASS | PASS | PASS | PASS | PASS | PASS |
| 栅格化 | PASS | PASS | PASS | PASS | PASS | PASS |
| CRT | PASS | PASS | PASS | PASS | PASS | PASS |
| HDD | PASS | PASS | PASS | PASS | PASS | PASS |
| TN LCD | PASS | PASS | PASS | PASS | PASS | PASS |
| 滚动快门 | PASS | PASS | PASS | PASS | PASS | PASS |
| 动圈扬声器 | PASS | PASS | PASS | PASS | PASS | PASS |
| 光圈 | PASS | PASS | PASS | PASS | PASS | PASS |

所有页面还通过了无控制台错误、无页面错误、离线运行、四档窗口宽度、可访问名称、重复属性／ID 和 Reduced Motion 检查。

## 干净重建

在临时复制目录中：

1. 删除 `examples-v5`；
2. 运行 `python tools/build_v5.py`；
3. 重新生成十个 HTML；
4. 与工作目录生成物逐文件比较 SHA-256；
5. 连续两次运行 `upgrade_v5_2.py`；
6. 第二次运行不再改变任何示例哈希。

结果全部通过。

## 仍然不能声称的事情

- 互电容场线不是电场求解器结果。
- CRT 是分段运动学示意，不是电子光学轨迹积分。
- HDD 没有飞行高度、空气轴承、伺服控制和磁记录细节。
- TN LCD 不是完整 Jones／Mueller 光学和材料响应模拟。
- 扬声器不是 Thiele–Small、结构模态或声场仿真。
- 光圈叶片轮廓和等效圆是教学几何，不是某只镜头的机械 CAD 或入口瞳光线追迹。

因此 V5.2 的准确结论是：**十项示例与各自明确声明的教学模型、结构拓扑和因果顺序一致，并且验证工具不再依赖空白图片、单帧 probe 或自证布尔值。**
