# 发布会手法目录：约 240 张真实发布会画面提炼

> 来源：2026-10-13 逐张细看的苹果官方总结页 148 张（A1–A148）、小米现场约 32 张（X）、华为 32 张（H，其中真实发布会约 12 张）、三星约 8 张（S）、Nothing 23 张（N）。
> 逐张笔记（图号对应）：`~/.claude/skill-libraries/launch-keynote-visual-library/review-notes-20261013.md`。原图来源在笔记开头，只供学习，不进交付物。
> 用法：先在 §0 按"这一页要表达什么"查手法编号，再读对应条目的"怎么做"和"禁忌"；再读条目图号对应的 2–3 张提示词卡（`launch-prompt-cards/apl/NNN.json`，图号 A17 → `apl:017`），以卡的 prompt 为骨架做；生成时不打开原图；本目录不附任何自制示范页。
> 与 `launch-lessons.md` §13 的关系：§13 是规则摘要，本文件是可落地的手法全集。

---

## 0. 按"要表达什么"查手法

| 要表达 | 首选手法 | 备选 |
|---|---|---|
| 一个核心立场、愿景、口号 | D1 宣言页 | D2 人像宣言、T14 书法 |
| 一句话里的一个关键数字或关键词 | T1 句中强调 | N5 句中胶囊 |
| 续航、容量、时长 | N1 电池容器 | N3 三层堆叠 |
| 健康、心率、生命体征 | N2 形状容器（心形、圆环） | — |
| 速度、性能倍数 | N3 三层堆叠 + 比较对象 | T3 速度线 |
| 相对前代 / 竞品的提升 | N6 对比表单格高亮、N7 横条对比 | D6 我方卡 |
| 数量（几台、几种、几个） | N8 实物或图标重复 | N9 按数值缩放的实物 |
| 更快、更流畅 | T2 运动模糊、T3 速度线 | — |
| 更宽、更大 | T4 横向拉宽、T5 超大字出血 | — |
| 更耐用、抗摔 | T6 裂缝、T7 尘土爆散 | — |
| 防水、防尘 | T8 水花水珠纹理 | — |
| 高像素、高分辨率 | T9 像素点填字、T10 图片填字 | — |
| 去掉了、不再需要、不含有害物质 | T11 删除线 | — |
| 智能预测、自动完成 | T12 光标 + 灰色补全 | — |
| 手写、笔、批注 | T13 手写字（圈选、涂抹） | — |
| 情绪、决心、文化 | T14 书法、D2 人像宣言、M3 文化母题 | — |
| 拍摄、取景、识别 | T15 取景框四角 | T19 选区多边形 |
| 声音、音频 | T16 两侧声波 | T17 同心圆 |
| 开关、自动化、控制 | T18 字母换成控件 | — |
| 配色、款式 | T20 颜色名即色板、N8 五色排列 | — |
| 翻译、多语言 | T21 多语混排、T22 列表中的焦点行 | — |
| 和实物的关系（按键、机身、产品） | T23 字被实物隔开、T24 人在字前 | T25 字铺进场景透视 |
| 芯片、架构、结构 | D5 结构即版式（芯片平面图） | D4 规格墙 |
| 很多卖点的总结 | D3 Bento 总结页 | D4 规格墙 |
| 环保、责任 | V2 换笔调：手写马克笔 + 材料实拍 | T11 删除线 |
| 技术标准、型号 | V3 等宽字 | — |
| 时间演进 | D7 节点时间线、D8 并列代际表 | — |

---

## 1. 颜色从哪里来（C）

| 编号 | 规则 | 出处 | 怎么做 | 禁忌 |
|---|---|---|---|---|
| C1 | 强调色 = 产品机身色 | A16 紫色 iPhone 17 全页淡紫数字；A75 深紫；A15、A33 橙/金 PRO | 从产品图取主色，生成"浅 → 深"两段渐变给数字和关键短语 | 产品是紫色却用默认蓝 |
| C2 | 强调色 = 产品上最醒目的配件色 | A53、A72 Ultra 的橙色按钮和表带 → 整页橙 | 取配件色做单色强调，其余灰白 | 同页再加第二种强调色 |
| C3 | 数字按产品色轮换 | A27、A51、A110 iMac 七色各占一个数字格 | 产品有多色时，每个数字格分配一种机身色，顺序与产品排列一致 | 轮换的颜色与产品无关 |
| C4 | 颜色取自芯片或壁纸的光谱 | A60 M2 Ultra 的虹彩字；A78 M2 光晕黄 → 橙 → 红 → 洋红；A84 晶圆虹彩；A90、A99 壁纸色 | 从主视觉的光晕或壁纸上按顺序取 3–5 个点，依次分给数字格 | 随机彩虹 |
| C5 | 板块主题色 | A42、A65 Audio & Home 橙；A68 AirPods 绿；A104 Health 粉红 | 一个板块统一一种主题色，图标、数字、中心格都用它 | 一页多主题色 |
| C6 | 品牌色只给关键词 | X8、X9、X14、X20 小米橙只落在"全球前五""认知的突破""69分钟" | 整句白，关键词换品牌色 | 整句都上色 |
| C7 | 背景按产品与话题选，不默认纯黑 | 苹果约一半浅灰白（#eeeef0）配白卡；A102 深紫灰配粉色 iPhone；H8 华为纯白；S23 三星白 | 先定"产品色是深还是浅"，再选黑、浅灰、或产品色的深灰调 | 永远纯黑 |
| C8 | 数字的"苹果暖彩虹" | A86 Mac Studio：紫 → 红 → 橙 | 只用于没有单一产品色、但需要表现"强大"的芯片或性能页 | 当作默认渐变 |
| C9 | 金属灰渐变 | A2、A26、A31、A61 银色产品配灰色金属字 | 银色、钛金属产品的数字用竖向金属灰渐变 | 给彩色产品用 |

**取色流程**：①找到这一页的"产品或内容资产"（产品图、品牌色、截图、壁纸）；②取 1 个主色，必要时取同一光谱上的 3–5 个点；③决定"统一一色"还是"按产品色轮换"；④背景按产品深浅定；⑤其余全部用 ink 灰阶。`launch-tokens.md` 里的固定渐变只在没有任何内容资产时兜底。

---

## 2. 字是插画（T）

> 共同原则：字形变化必须正好演示这个卖点；一页最多一个插画字，其余字保持安静。

| 编号 | 手法 | 演示什么 | 出处 | 怎么做（HTML/CSS） | 禁忌 |
|---|---|---|---|---|---|
| T1 | 句中强调 | 一句话里最重要的数字或词 | A45 "Over **28 billion** transistors"；A93 "**thermal**"；X9、X14 | `<span class="em">` 只给关键词上强调色或渐变，其余 ink-1 | 一句里强调两处以上 |
| T2 | 运动模糊 | 高刷新、流畅 | A14、A16 ProMotion | 同一段字叠 2–3 层，`filter: blur()` 递增并横向位移，主层清晰 | 用在与速度无关的词上 |
| T3 | 速度线 | 网络快、充电快 | A10、A56、A115、A127 "5G" | 字两侧放 6–10 条渐短的竖线或斜线，靠近字的一端最亮 | 线比字还抢眼 |
| T4 | 横向拉宽 | 广角、更宽 | A76 "Ultra Wide"；A102 "ultrawide" 两侧加向外箭头 | `transform: scaleX(1.35)` 或宽字距；两侧可加 ‹ › | 拉宽到字形失真不可读 |
| T5 | 超大字出血 | 气势、单一卖点 | A101 "Macro"；A48、A76 "XDR" 被格子裁切 | 字号大于容器，`overflow:hidden` 裁掉一部分 | 关键字母被裁到读不出 |
| T6 | 裂缝 | 碰撞检测、抗摔 | A70、A71 "Crash Detection" | 两个词之间加一道锯齿裂缝路径，或把字切成上下两半错位 | 用在正面卖点上产生负面联想 |
| T7 | 尘土爆散 | 耐用 | A96 "Most durable" | 字后放粒子或尘土照片 | 粒子盖住字 |
| T8 | 水花水珠 | 防水 | A70 "WR50"；A90 "IP67"；A101 "water resistant"；A117、A128 | 字填水珠纹理或背后放水花实拍 | 用模糊蓝色光晕冒充水 |
| T9 | 像素点填字 | 高像素、点阵屏 | A75 "48MP"；A101、A115 "LiDAR" | 字用 `background-clip:text` 填点阵图案 | 点太细，投影看不见 |
| T10 | 图片填字 | 夜景、显示效果 | A115 "XDR"；A141–A148 "Night mode" | `background:url(); background-clip:text` 填真实照片 | 用渐变色块冒充照片 |
| T11 | 删除线 | 去掉了、不再需要 | A64 "~~Hey~~ Siri"；A94、A111 环保页把 mercury、PVC 划掉 | `text-decoration: line-through` 或手绘笔划覆盖 | 划掉的是我方卖点 |
| T12 | 光标 + 灰色补全 | 预测输入、自动完成 | A64、A66 "Predictive text"；A134 "Compact search" | 前半 ink-1，后半 ink-4，中间一根闪烁竖线 | 补全文字与示例无关 |
| T13 | 手写演示 | 手写、笔 | A134 "Scratch to delete" 被涂掉、"Circle to select" 被圈住、"中a" | 手写体 + SVG 笔划圈选或涂抹 | 手写字不可读 |
| T14 | 书法 | 决心、情绪、文化 | X23 "为小米汽车而战" | 毛笔字图片或书法字体，只用于情绪页 | 用在参数页 |
| T15 | 取景框四角 | 摄像头、拍摄、居中 | A47、A89、A97、A115 "Center Stage" | 四个 L 形角标框住文字，强调色 | 框住与拍摄无关的东西 |
| T16 | 两侧声波 | 声音、麦克风、扬声器 | A13、A28、A47、A89 | 字两侧对称放渐隐的声波竖条或弧线 | 声波比字长 |
| T17 | 同心圆 | 触感、震动、音频范围 | A73、A145 "Haptic Touch"；A92 | 字外围 3–6 圈细同心圆 | — |
| T18 | 字母换成控件 | 自动化、开关 | A138 "Aut◯mations" | 把一个字母换成开关或按钮图形，尺寸与字高一致 | 换掉后读不出原词 |
| T19 | 选区多边形 | 区域识别、检测范围 | A138 "Activity zones" | 文字外画多边形选区，节点带小圆点 | — |
| T20 | 颜色名即色板 | 配色款式 | A126 "Pacific Blue Gold Graphite Silver"；A148 "Black Green Yellow…" | 每个颜色名用它自己的颜色写（深色名在深底上用稍亮版本） | 颜色与真实产品色不符 |
| T21 | 多语混排 | 翻译 | A135 "**Guten** morning"；A140 "Hello! 你好!" | 前半一种语言一个颜色，后半另一种语言 | — |
| T22 | 列表中的焦点行 | 多选一、支持哪些 | A20、A23 多语言问候；A109 新增语言 | 竖排列表，焦点行放大加强调色，其余小号灰 | 两行同时放大 |
| T23 | 字被实物隔开 | 按键、侧面、某个部件 | A13 "Dual Capture"；A34 "Action button"；A103 "Proximity View"；A117 | 两个词左右分开，实物图放在中间 | 实物图太小 |
| T24 | 人或产品在字前 | 景深、场景 | A53 "GPS"；A55 "Titanium" | 巨大字做背景层，抠图的人或产品压在上面 | 遮住关键字母 |
| T25 | 字铺进场景透视 | 道路、空间 | H12 华为"全国都能开的高阶智能驾驶"铺在路面上 | `transform: perspective() rotateX()` 贴合照片的地面 | 透视与照片不一致 |
| T26 | 三维挤出 / 铬金属字 | 主视觉、型号 | A5、A15、A33 "PRO"；A12 "3D Printed" | 使用产品同色的金属渐变 + 多层阴影；最好用真实渲染图 | 用廉价斜面浮雕效果 |
| T27 | 霓虹手写字 | 轻、活力 | A89、A133 "air" | 手写体 + 同色外发光，只用于产品名 | 用在正文 |
| T28 | 标点即实物 | 接口、触点 | A132 "Smart •••• Connector" | 两词之间放实物的触点形状 | — |

---

## 3. 数字必有语境（N）

| 编号 | 手法 | 出处 | 怎么做 | 禁忌 |
|---|---|---|---|---|
| N1 | 电池容器 | A1 "5hrs"；A2 "50hrs"；A12 "42 hours"；A121 "18 hours" | 圆角矩形 + 右侧小凸起，内部填绿色，数字写在里面；电量填充比例按真实值或满格 | 填充比例与数值矛盾 |
| N2 | 形状容器 | A2 红心 "62 BPM"、圆环 "-3.9 YEARS"；A3 VO₂ 卡片 | 数字放进与指标同义的形状里 | 无关形状 |
| N3 | 三层堆叠 | A25、A26、A45、A60、A110 "Up to / 64GB / unified memory" | 第一层 18–24px ink-3 限定词，第二层大数字（产品色），第三层 ink-2 说明；左对齐或居中 | 删掉"Up to"让数字显得更大 |
| N4 | 写清比较对象 | A25 "faster than the top-selling PC desktop"；A146 "lasts 4 hours more than iPhone Xs"；X20 "友商 Mate 30 Pro" | 说明层直接写比较对象和条件 | 只写"快 3 倍"不说比谁 |
| N5 | 句中胶囊 | A50 "Up to [22 hours] battery life"；A95 "Now in (21) countries" | 句子里把数字装进圆角胶囊或圆圈，颜色同 N1 | 胶囊和句子基线不齐 |
| N6 | 对比表单格高亮 | X20 小米充电表只有 "69分钟" 是橙色 | 表格整体白或灰，只有我方关键格上强调色；右下写测试条件 | 给对手标红 |
| N7 | 横条对比 | 原图 08 苹果 M3/M2/M1 | 见 A08 原型；我方满长带渐变，他者 1/倍数长度灰色 | 条长与数值不成比例 |
| N8 | 实物或图标重复 | A61 六台显示器图标；A56 五色手机壳；A126 四色 | 数量 = 重复次数 | 重复次数与真实数量不符 |
| N9 | 按数值缩放的实物 | A49 三颗芯片按晶体管数 25/37/92 billion 递增 | 实物面积与数值成比例 | 只是装饰性大小变化 |
| N10 | 尺寸标注线 | A25 Mac mini "5″ × 5″"；A79 "2.7 pounds / 11.3 mm" 方括号 | 产品旁画工程标注线，数字写在线上 | 标注数值错误 |
| N11 | 里程表数字 | A123、A131 "2030" 上下是渐隐的相邻数字 | 目标年份或计数的滚动感 | — |
| N12 | 简单饼图扇区 | A111、A116 "35% recycled plastic" | 单个百分比用一个扇区 | 多扇区饼图 |
| N13 | 白柱 + 柱顶数值 | X34 小米研发投入五年柱状图 | 白色细柱逐年增高，只在柱顶标数值，无轴线 | 立体柱、渐变柱、网格 |

---

## 4. 版式原型（D）

| 编号 | 原型 | 出处 | 骨架 | 禁忌 |
|---|---|---|---|---|
| D1 | 宣言页 | X1、X5、X7、X8、X14 | 一句话 1–3 行占满屏宽 60–80%；超粗中文（Heavy 人格）或细英文（Light 人格）；关键词上品牌色；可压在场景照片上 | 再加副标题、图标、装饰线 |
| D2 | 人像宣言 | X2、X19、X35 | 演讲者大幅人像占一侧，宣言粗体在另一侧；年度主题可加巨大灰色描边英文做底纹 | 人像被裁坏或与宣言争焦点 |
| D3 | Bento 总结页 | A1–A137 全部 | 4–7 列网格，中心最大格放产品实物（约 2×2 到 3×2），卖点格 1×1 到 2×1；格子类型混用：照片满铺、白卡、黑卡、彩色文字卡、数字容器卡、真实界面卡；格内文字左上或居中，两级：小引子 + 大卖点 | 格子全部同一种类型；没有产品实物；装饰格 |
| D4 | 规格墙 | A114、A118、A130、A136 | 20 个左右只有白字的格子，左上对齐，同一字号，中央一个标题或实物 | 加图标、加颜色 |
| D5 | 结构即版式 | A118、A130、A136 芯片平面布局 | 格子的排列模拟被讲对象的结构（芯片平面、系统分层） | 结构与真实不符 |
| D6 | 我方卡 vs 他者卡 | 原图 01 realme | 见 A01 原型 | — |
| D7 | 节点时间线 | X6、X38 造芯之路 | 一行 4–6 个节点，每个节点配一张实物图和年份 | 节点只有文字 |
| D8 | 并列代际表 | H1 HarmonyOS 2.0/3.0/4.0 | 每代一列，最新一列最亮 | 列宽不等 |
| D9 | 系统名中心格 | A17、A19、A21–A23、A36、A41 | Bento 的中心格是系统名白色大字压在系统壁纸或渐变上 | 渐变与系统壁纸无关 |
| D10 | 整幅摄影 | H31 Pura X Max；A13 "48MP" 压在照片上 | 整屏一张高质量照片，文字压在暗部 | 低质量图片 |

---

## 5. 换话题就换笔调（V）

| 编号 | 话题 | 笔调 | 出处 |
|---|---|---|---|
| V1 | 参数、性能 | 几何无衬线，数字用产品色 | 苹果全部 |
| V2 | 环保、责任 | 绿色手写马克笔（"ZERO WASTE" "RESPONSIBLY MANAGED FORESTS"）、"2030" 外画手绘圆圈、材料实拍当格子背景、"100%" 白色大字 | A69、A74、A80、A85、A87、A91、A94、A98、A111、A113、A116、A123、A131 |
| V3 | 技术标准、型号 | 等宽字 | A72 "MIL-STD 810" "WR100" |
| V4 | 情绪、使命 | 书法、人像、长句宣言 | X2、X19、X23、X35 |
| V5 | 开发者、代码 | 真实代码片段带语法高亮；API 名用等宽字 | A18、A58、A59 |
| V6 | 品牌（Nothing 式） | 点阵字、黑白加一个红点、括号命名 | N2、N5、N17 |
| V7 | 文化（华为式） | 水墨山水、东方母题 | H16 |

---

## 6. 素材（M）

| 编号 | 规则 | 出处 |
|---|---|---|
| M1 | 产品实物渲染是主视觉，放在最大的格子或画面中心 | 苹果全部；S4、S23 |
| M2 | 材料实拍当背景：回收金、稀土磁铁、电路板、铝外壳 | A74、A85、A94 |
| M3 | 文化母题、地域风景 | H2、H16 |
| M4 | 真实界面截图就是证据 | A3、A17、A82、A105 |
| M5 | 产品自身的图形当母题：灯带、芯片、镜头 | N5（Glyph 灯带）、A49（芯片） |
| M6 | 测量感图形：点云、扫描线、等高线 | S17 耳廓点云；A129 等高线 |
| M7 | 反面：模板网站的蓝色粒子、金色描边框、红绸、立体柱状图、密集小卡片 | H15、H18–H21、H25、H27、H29 |

**没有真实素材时**：选不依赖图片的原型（D1 宣言、D4 规格墙、N 系列数字页、T 系列插画字），不要用色块或渐变冒充照片。

---

## 7. 舞台尺度（G）

- G1：演讲者身高约占舞台大屏高度的三分之一（A35、A37、A141–A148），最小格子标签在 1920 画布上不低于约 22px，宣言字不低于约 80px。
- G2：屏幕之外的舞台灯光、多屏结构是设计的一部分（X5、S2、S10）；做单页 PPT 时至少让页面在"被投到大屏、人站在前面"的情境里仍成立。

---

## 8. 品牌风格速查

| 品牌 | 字体声音 | 颜色 | 招牌手法 |
|---|---|---|---|
| 苹果 | SF Pro（Light 数字、Semibold 卖点） | 产品色、浅灰白或黑 | Bento、字插画、三层数字、句中强调 |
| 小米 | MiSans Heavy 超粗中文 | 黑底白字 + 品牌橙关键词 | 宣言页、人像宣言、对比表单格高亮、书法 |
| 华为 | HarmonyOS Sans | 白底或摄影 | 整幅摄影、水墨山水、字进场景透视、代际对照表 |
| 三星 | Samsung One | 三星蓝渐变、白底 | 最高级宣言 + 产品侧面、点云图形、多屏舞台 |
| Nothing | 点阵字 | 黑白 + 红点 | Glyph 灯带母题、括号命名、复古工业 |

字体授权：以上品牌字体都不能随产物分发；本机预览用系统字，交付按 `launch-tokens.md` §4 换可分发字体。


---

## 附录 A：苹果 A1–A148 原图链接

> 来源：apple-summary-slides.vercel.app（社区整理的苹果发布会官方总结页，1920×1080 WebP）。只在浏览器里打开查看，不下载、不进交付物。
> 用法（2026-10-13 修订）：这些链接只供**建库阶段**把原图转写成提示词卡 `launch-prompt-cards/apl/NNN.json` 时使用；做页面时读卡，不打开原图。卡不够密就回到这里打开原图补卡。小米、华为、三星、Nothing 的现场图没有稳定链接，查看方式见笔记文件开头的搜索词。

| 图号 | 名称 | 原图 |
|---|---|---|
| A1 | [Apple Event September 2026]-[AirPods]-[AirPods 5] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202026%5D-%5BAirPods%5D-%5BAirPods%205%5D.webp |
| A2 | [Apple Event September 2026]-[Apple Watch]-[Apple Watch Ultra 4] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202026%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Ultra%204%5D.webp |
| A3 | [Apple Event September 2026]-[Apple Watch]-[Health and Fitness] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202026%5D-%5BApple%20Watch%5D-%5BHealth%20and%20Fitness%5D.webp |
| A4 | [Apple Event September 2026]-[Apple Watch]-[[Apple Event September 2025]-[Apple Watch]-[Apple Watch Series 12] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202026%5D-%5BApple%20Watch%5D-%5B%5BApple%20Event%20September%202025%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%2012%5D.webp |
| A5 | [Apple Event September 2026]-[iPhone]-[iPhone 18 Pro] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202026%5D-%5BiPhone%5D-%5BiPhone%2018%20Pro%5D.webp |
| A6 | [Apple Event September 2026]-[iPhone]-[iPhone Duo] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202026%5D-%5BiPhone%5D-%5BiPhone%20Duo%5D.webp |
| A7 | [WWDC 2026]-[AI]-[Apple Intelligence 2026 Features] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202026%5D-%5BAI%5D-%5BApple%20Intelligence%202026%20Features%5D.webp |
| A8 | [WWDC 2026]-[AI]-[Apple Intelligence 2026] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202026%5D-%5BAI%5D-%5BApple%20Intelligence%202026%5D.webp |
| A9 | [Apple Event September 2025]-[AirPods]-[AirPods Pro 3] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BAirPods%5D-%5BAirPods%20Pro%203%5D.webp |
| A10 | [Apple Event September 2025]-[Apple Watch]-[Apple Watch SE 3] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20SE%203%5D.webp |
| A11 | [Apple Event September 2025]-[Apple Watch]-[Apple Watch Series 11] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%2011%5D.webp |
| A12 | [Apple Event September 2025]-[Apple Watch]-[Apple Watch Ultra 3] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Ultra%203%5D.webp |
| A13 | [Apple Event September 2025]-[iPhone]-[iPhone 17 Air Camera] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BiPhone%5D-%5BiPhone%2017%20Air%20Camera%5D.webp |
| A14 | [Apple Event September 2025]-[iPhone]-[iPhone 17 Air] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BiPhone%5D-%5BiPhone%2017%20Air%5D.webp |
| A15 | [Apple Event September 2025]-[iPhone]-[iPhone 17 Pro] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BiPhone%5D-%5BiPhone%2017%20Pro%5D.webp |
| A16 | [Apple Event September 2025]-[iPhone]-[iPhone 17] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202025%5D-%5BiPhone%5D-%5BiPhone%2017%5D.webp |
| A17 | [WWDC 2025]-[Apple Watch]-[watchOS 26] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202025%5D-%5BApple%20Watch%5D-%5BwatchOS%2026%5D.webp |
| A18 | [WWDC 2025]-[Developers]-[Platforms State of the Union] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202025%5D-%5BDevelopers%5D-%5BPlatforms%20State%20of%20the%20Union%5D.webp |
| A19 | [WWDC 2025]-[Mac]-[macOS 26] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202025%5D-%5BMac%5D-%5BmacOS%2026%5D.webp |
| A20 | [WWDC 2025]-[TV and Home]-[tvOS 26] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202025%5D-%5BTV%20and%20Home%5D-%5BtvOS%2026%5D.webp |
| A21 | [WWDC 2025]-[Vision]-[visionOS 26] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202025%5D-%5BVision%5D-%5BvisionOS%2026%5D.webp |
| A22 | [WWDC 2025]-[iPad]-[iPadOS 26] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202025%5D-%5BiPad%5D-%5BiPadOS%2026%5D.webp |
| A23 | [WWDC 2025]-[iPhone]-[iOS 26] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202025%5D-%5BiPhone%5D-%5BiOS%2026%5D.webp |
| A24 | [Apple Announcement February 2025]-[iPhone]-[iPhone 16e] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Announcement%20February%202025%5D-%5BiPhone%5D-%5BiPhone%2016e%5D.webp |
| A25 | [Apple Announcement October 2024]-[Mac]-[Mac Mini M4] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Announcement%20October%202024%5D-%5BMac%5D-%5BMac%20Mini%20M4%5D.webp |
| A26 | [Apple Announcement October 2024]-[Mac]-[MacBook Pro 14 and 16 M4] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Announcement%20October%202024%5D-%5BMac%5D-%5BMacBook%20Pro%2014%20and%2016%20M4%5D.webp |
| A27 | [Apple Announcement October 2024]-[Mac]-[iMac M4] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Announcement%20October%202024%5D-%5BMac%5D-%5BiMac%20M4%5D.webp |
| A28 | [Apple Event September 2024]-[AirPods]-[AirPods 4] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202024%5D-%5BAirPods%5D-%5BAirPods%204%5D.webp |
| A29 | [Apple Event September 2024]-[AirPods]-[AirPods Pro Hearing Aid] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202024%5D-%5BAirPods%5D-%5BAirPods%20Pro%20Hearing%20Aid%5D.webp |
| A30 | [Apple Event September 2024]-[Apple Watch]-[Apple Watch Series 10] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202024%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%2010%5D.webp |
| A31 | [Apple Event September 2024]-[Apple Watch]-[Apple Watch Ultra 3] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202024%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Ultra%203%5D.webp |
| A32 | [Apple Event September 2024]-[iPhone]-[iPhone 16 Camera] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202024%5D-%5BiPhone%5D-%5BiPhone%2016%20Camera%5D.webp |
| A33 | [Apple Event September 2024]-[iPhone]-[iPhone 16 Pro] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202024%5D-%5BiPhone%5D-%5BiPhone%2016%20Pro%5D.webp |
| A34 | [Apple Event September 2024]-[iPhone]-[iPhone 16] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202024%5D-%5BiPhone%5D-%5BiPhone%2016%5D.webp |
| A35 | [WWDC 2024]-[AI]-[Apple Intelligence] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BAI%5D-%5BApple%20Intelligence%5D.webp |
| A36 | [WWDC 2024]-[Apple Watch]-[watchOS 11] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BApple%20Watch%5D-%5BwatchOS%2011%5D.webp |
| A37 | [WWDC 2024]-[Developers]-[Platforms State of the Union] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BDevelopers%5D-%5BPlatforms%20State%20of%20the%20Union%5D.webp |
| A38 | [WWDC 2024]-[Developers]-[Swift UI - Crafting Expereinces] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BDevelopers%5D-%5BSwift%20UI%20-%20Crafting%20Expereinces%5D.webp |
| A39 | [WWDC 2024]-[Developers]-[Swift UI - Fresh Apps] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BDevelopers%5D-%5BSwift%20UI%20-%20Fresh%20Apps%5D.webp |
| A40 | [WWDC 2024]-[Developers]-[Swift UI - Windowing] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BDevelopers%5D-%5BSwift%20UI%20-%20Windowing%5D.webp |
| A41 | [WWDC 2024]-[Mac]-[macOS 15] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BMac%5D-%5BmacOS%2015%5D.webp |
| A42 | [WWDC 2024]-[TV and Home]-[Audio and Home] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BTV%20and%20Home%5D-%5BAudio%20and%20Home%5D.webp |
| A43 | [WWDC 2024]-[Vision]-[visionOS 2] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BVision%5D-%5BvisionOS%202%5D.webp |
| A44 | [WWDC 2024]-[iPad]-[iPadOS 18] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202024%5D-%5BiPad%5D-%5BiPadOS%2018%5D.webp |
| A45 | [Apple Event May 2024]-[iPad]-[Apple M4 Family] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20May%202024%5D-%5BiPad%5D-%5BApple%20M4%20Family%5D.webp |
| A46 | [Apple Event May 2024]-[iPad]-[Apple Pencil Pro] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20May%202024%5D-%5BiPad%5D-%5BApple%20Pencil%20Pro%5D.webp |
| A47 | [Apple Event May 2024]-[iPad]-[iPad Air 2024] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20May%202024%5D-%5BiPad%5D-%5BiPad%20Air%202024%5D.webp |
| A48 | [Apple Event May 2024]-[iPad]-[iPad Pro 2024] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20May%202024%5D-%5BiPad%5D-%5BiPad%20Pro%202024%5D.webp |
| A49 | [Apple Event October 2023]-[Mac]-[Apple M3 Family] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202023%5D-%5BMac%5D-%5BApple%20M3%20Family%5D.webp |
| A50 | [Apple Event October 2023]-[Mac]-[Macbook Pro 14 and 16 (2023)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202023%5D-%5BMac%5D-%5BMacbook%20Pro%2014%20and%2016%20(2023)%5D.webp |
| A51 | [Apple Event October 2023]-[Mac]-[iMac (2023)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202023%5D-%5BMac%5D-%5BiMac%20(2023)%5D.webp |
| A52 | [Apple Event September 2023]-[Apple Watch]-[Apple Watch Series 9] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202023%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%209%5D.webp |
| A53 | [Apple Event September 2023]-[Apple Watch]-[Apple Watch Ultra 2] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202023%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Ultra%202%5D.webp |
| A54 | [Apple Event September 2023]-[iPhone]-[iPhone 15 Camera] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202023%5D-%5BiPhone%5D-%5BiPhone%2015%20Camera%5D.webp |
| A55 | [Apple Event September 2023]-[iPhone]-[iPhone 15 Pro] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202023%5D-%5BiPhone%5D-%5BiPhone%2015%20Pro%5D.webp |
| A56 | [Apple Event September 2023]-[iPhone]-[iPhone 15] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202023%5D-%5BiPhone%5D-%5BiPhone%2015%5D.webp |
| A57 | [WWDC 2023]-[Apple Watch]-[watchOS 10] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BApple%20Watch%5D-%5BwatchOS%2010%5D.webp |
| A58 | [WWDC 2023]-[Developers]-[New in Swift UI 1] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BDevelopers%5D-%5BNew%20in%20Swift%20UI%201%5D.webp |
| A59 | [WWDC 2023]-[Developers]-[New in Swift UI 2] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BDevelopers%5D-%5BNew%20in%20Swift%20UI%202%5D.webp |
| A60 | [WWDC 2023]-[Mac]-[Apple M2 Ultra Chip] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BMac%5D-%5BApple%20M2%20Ultra%20Chip%5D.webp |
| A61 | [WWDC 2023]-[Mac]-[Mac Pro (2023)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BMac%5D-%5BMac%20Pro%20(2023)%5D.webp |
| A62 | [WWDC 2023]-[Mac]-[Mac Studio (2023)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BMac%5D-%5BMac%20Studio%20(2023)%5D.webp |
| A63 | [WWDC 2023]-[Mac]-[Macbook Air 15] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BMac%5D-%5BMacbook%20Air%2015%5D.webp |
| A64 | [WWDC 2023]-[Mac]-[macOS 13] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BMac%5D-%5BmacOS%2013%5D.webp |
| A65 | [WWDC 2023]-[TV and Home]-[Audio and Home] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BTV%20and%20Home%5D-%5BAudio%20and%20Home%5D.webp |
| A66 | [WWDC 2023]-[iPad]-[iPadOS 17] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BiPad%5D-%5BiPadOS%2017%5D.webp |
| A67 | [WWDC 2023]-[iPhone]-[iOS 17] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202023%5D-%5BiPhone%5D-%5BiOS%2017%5D.webp |
| A68 | [Apple Event September 2022]-[AirPods]-[AirPods Pro 2nd Generation] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BAirPods%5D-%5BAirPods%20Pro%202nd%20Generation%5D.webp |
| A69 | [Apple Event September 2022]-[AirPods]-[AirPods Pro Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BAirPods%5D-%5BAirPods%20Pro%20Environmental%20Goals%5D.webp |
| A70 | [Apple Event September 2022]-[Apple Watch]-[Apple Watch SE (2022)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20SE%20(2022)%5D.webp |
| A71 | [Apple Event September 2022]-[Apple Watch]-[Apple Watch Series 8] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%208%5D.webp |
| A72 | [Apple Event September 2022]-[Apple Watch]-[Apple Watch Ultra] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Ultra%5D.webp |
| A73 | [Apple Event September 2022]-[iPhone]-[iPhone 14 Display] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BiPhone%5D-%5BiPhone%2014%20Display%5D.webp |
| A74 | [Apple Event September 2022]-[iPhone]-[iPhone 14 Pro Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BiPhone%5D-%5BiPhone%2014%20Pro%20Environmental%20Goals%5D.webp |
| A75 | [Apple Event September 2022]-[iPhone]-[iPhone 14 Pro] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BiPhone%5D-%5BiPhone%2014%20Pro%5D.webp |
| A76 | [Apple Event September 2022]-[iPhone]-[iPhone 14] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202022%5D-%5BiPhone%5D-%5BiPhone%2014%5D.webp |
| A77 | [WWDC 2022]-[Apple Watch]-[watchOS 9] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202022%5D-%5BApple%20Watch%5D-%5BwatchOS%209%5D.webp |
| A78 | [WWDC 2022]-[Mac]-[Apple M2 Chip] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202022%5D-%5BMac%5D-%5BApple%20M2%20Chip%5D.webp |
| A79 | [WWDC 2022]-[Mac]-[Macbook Air (2022)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202022%5D-%5BMac%5D-%5BMacbook%20Air%20(2022)%5D.webp |
| A80 | [WWDC 2022]-[Mac]-[Macbook Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202022%5D-%5BMac%5D-%5BMacbook%20Environmental%20Goals%5D.webp |
| A81 | [WWDC 2022]-[Mac]-[Macbook Pro 13 (2022)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202022%5D-%5BMac%5D-%5BMacbook%20Pro%2013%20(2022)%5D.webp |
| A82 | [WWDC 2022]-[iPad]-[iPadOS 16] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202022%5D-%5BiPad%5D-%5BiPadOS%2016%5D.webp |
| A83 | [WWDC 2022]-[iPhone]-[iOS 16] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202022%5D-%5BiPhone%5D-%5BiOS%2016%5D.webp |
| A84 | [Apple Event March 2022]-[Mac]-[Apple M1 Ultra Chip] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BMac%5D-%5BApple%20M1%20Ultra%20Chip%5D.webp |
| A85 | [Apple Event March 2022]-[Mac]-[Mac Studio Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BMac%5D-%5BMac%20Studio%20Environmental%20Goals%5D.webp |
| A86 | [Apple Event March 2022]-[Mac]-[Mac Studio] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BMac%5D-%5BMac%20Studio%5D.webp |
| A87 | [Apple Event March 2022]-[Mac]-[Studio Display Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BMac%5D-%5BStudio%20Display%20Environmental%20Goals%5D.webp |
| A88 | [Apple Event March 2022]-[Mac]-[Studio Display] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BMac%5D-%5BStudio%20Display%5D.webp |
| A89 | [Apple Event March 2022]-[iPad]-[iPad Air (2022)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BiPad%5D-%5BiPad%20Air%20(2022)%5D.webp |
| A90 | [Apple Event March 2022]-[iPhone]-[iPhone SE (2022)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BiPhone%5D-%5BiPhone%20SE%20(2022)%5D.webp |
| A91 | [Apple Event March 2022]-[iPhone]-[iPhone SE Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20March%202022%5D-%5BiPhone%5D-%5BiPhone%20SE%20Environmental%20Goals%5D.webp |
| A92 | [Apple Event October 2021]-[AirPods]-[AirPods 3rd Generation] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202021%5D-%5BAirPods%5D-%5BAirPods%203rd%20Generation%5D.webp |
| A93 | [Apple Event October 2021]-[Mac]-[Macbook 14 and 16 (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202021%5D-%5BMac%5D-%5BMacbook%2014%20and%2016%20(2021)%5D.webp |
| A94 | [Apple Event October 2021]-[Mac]-[Macbook 14 and 16 Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202021%5D-%5BMac%5D-%5BMacbook%2014%20and%2016%20Environmental%20Goals%5D.webp |
| A95 | [Apple Event September 2021]-[Apple Watch]-[Apple Fitness+] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BApple%20Watch%5D-%5BApple%20Fitness%2B%5D.webp |
| A96 | [Apple Event September 2021]-[Apple Watch]-[Apple Watch Series 7] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%207%5D.webp |
| A97 | [Apple Event September 2021]-[iPad]-[iPad (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BiPad%5D-%5BiPad%20(2021)%5D.webp |
| A98 | [Apple Event September 2021]-[iPad]-[iPad Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BiPad%5D-%5BiPad%20Environmental%20Goals%5D.webp |
| A99 | [Apple Event September 2021]-[iPad]-[iPad Mini (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BiPad%5D-%5BiPad%20Mini%20(2021)%5D.webp |
| A100 | [Apple Event September 2021]-[iPad]-[iPadOS 15] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BiPad%5D-%5BiPadOS%2015%5D.webp |
| A101 | [Apple Event September 2021]-[iPhone]-[iPhone 13 Pro] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BiPhone%5D-%5BiPhone%2013%20Pro%5D.webp |
| A102 | [Apple Event September 2021]-[iPhone]-[iPhone 13] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202021%5D-%5BiPhone%5D-%5BiPhone%2013%5D.webp |
| A103 | [WWDC 2021]-[AirPods]-[New features Coming to AirPods Family] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202021%5D-%5BAirPods%5D-%5BNew%20features%20Coming%20to%20AirPods%20Family%5D.webp |
| A104 | [WWDC 2021]-[Apple Watch]-[Health] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202021%5D-%5BApple%20Watch%5D-%5BHealth%5D.webp |
| A105 | [WWDC 2021]-[Apple Watch]-[watchOS 8] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202021%5D-%5BApple%20Watch%5D-%5BwatchOS%208%5D.webp |
| A106 | [WWDC 2021]-[Mac]-[macOS 12] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202021%5D-%5BMac%5D-%5BmacOS%2012%5D.webp |
| A107 | [WWDC 2021]-[TV and Home]-[Home] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202021%5D-%5BTV%20and%20Home%5D-%5BHome%5D.webp |
| A108 | [WWDC 2021]-[iPad]-[iPadOS 15] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202021%5D-%5BiPad%5D-%5BiPadOS%2015%5D.webp |
| A109 | [WWDC 2021]-[iPhone]-[iOS 15] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202021%5D-%5BiPhone%5D-%5BiOS%2015%5D.webp |
| A110 | [Apple Event April 2021]-[Mac]-[iMac (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BMac%5D-%5BiMac%20(2021)%5D.webp |
| A111 | [Apple Event April 2021]-[Mac]-[iMac Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BMac%5D-%5BiMac%20Environmental%20Goals%5D.webp |
| A112 | [Apple Event April 2021]-[TV and Home]-[Apple TV 4K (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BTV%20and%20Home%5D-%5BApple%20TV%204K%20(2021)%5D.webp |
| A113 | [Apple Event April 2021]-[TV and Home]-[Apple TV 4K Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BTV%20and%20Home%5D-%5BApple%20TV%204K%20Environmental%20Goals%5D.webp |
| A114 | [Apple Event April 2021]-[iPad]-[Liquid XDR Display] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BiPad%5D-%5BLiquid%20XDR%20Display%5D.webp |
| A115 | [Apple Event April 2021]-[iPad]-[iPad Pro 2021] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BiPad%5D-%5BiPad%20Pro%202021%5D.webp |
| A116 | [Apple Event April 2021]-[iPad]-[iPad Pro Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BiPad%5D-%5BiPad%20Pro%20Environmental%20Goals%5D.webp |
| A117 | [Apple Event April 2021]-[iPhone]-[AirTag] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20April%202021%5D-%5BiPhone%5D-%5BAirTag%5D.webp |
| A118 | [Apple Event November 2020]-[Mac]-[Apple M1 Chip (1)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20November%202020%5D-%5BMac%5D-%5BApple%20M1%20Chip%20(1)%5D.webp |
| A119 | [Apple Event November 2020]-[Mac]-[Apple M1 Chip (2)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20November%202020%5D-%5BMac%5D-%5BApple%20M1%20Chip%20(2)%5D.webp |
| A120 | [Apple Event November 2020]-[Mac]-[Mac Mini (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20November%202020%5D-%5BMac%5D-%5BMac%20Mini%20(2021)%5D.webp |
| A121 | [Apple Event November 2020]-[Mac]-[Macbook Air (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20November%202020%5D-%5BMac%5D-%5BMacbook%20Air%20(2021)%5D.webp |
| A122 | [Apple Event November 2020]-[Mac]-[Macbook Pro 13 (2021)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20November%202020%5D-%5BMac%5D-%5BMacbook%20Pro%2013%20(2021)%5D.webp |
| A123 | [Apple Event November 2020]-[Mac]-[New M1 Mac Family Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20November%202020%5D-%5BMac%5D-%5BNew%20M1%20Mac%20Family%20Environmental%20Goals%5D.webp |
| A124 | [Apple Event November 2020]-[Mac]-[New M1 Mac Family] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20November%202020%5D-%5BMac%5D-%5BNew%20M1%20Mac%20Family%5D.webp |
| A125 | [Apple Event October 2020]-[TV and Home]-[HomePod Mini] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202020%5D-%5BTV%20and%20Home%5D-%5BHomePod%20Mini%5D.webp |
| A126 | [Apple Event October 2020]-[iPhone]-[iPhone 12 Pro and 12 Pro Max] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202020%5D-%5BiPhone%5D-%5BiPhone%2012%20Pro%20and%2012%20Pro%20Max%5D.webp |
| A127 | [Apple Event October 2020]-[iPhone]-[iPhone 12 and 12 Mini] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20October%202020%5D-%5BiPhone%5D-%5BiPhone%2012%20and%2012%20Mini%5D.webp |
| A128 | [Apple Event September 2020]-[Apple Watch]-[Apple Watch SE (2020)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202020%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20SE%20(2020)%5D.webp |
| A129 | [Apple Event September 2020]-[Apple Watch]-[Apple Watch Series 6] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202020%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%206%5D.webp |
| A130 | [Apple Event September 2020]-[iPad]-[Apple A14 Chip] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202020%5D-%5BiPad%5D-%5BApple%20A14%20Chip%5D.webp |
| A131 | [Apple Event September 2020]-[iPad]-[New iPads Environmental Goals] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202020%5D-%5BiPad%5D-%5BNew%20iPads%20Environmental%20Goals%5D.webp |
| A132 | [Apple Event September 2020]-[iPad]-[iPad (2020)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202020%5D-%5BiPad%5D-%5BiPad%20(2020)%5D.webp |
| A133 | [Apple Event September 2020]-[iPad]-[iPad Air (2020)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202020%5D-%5BiPad%5D-%5BiPad%20Air%20(2020)%5D.webp |
| A134 | [Apple Event September 2020]-[iPad]-[iPadOS 14] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202020%5D-%5BiPad%5D-%5BiPadOS%2014%5D.webp |
| A135 | [WWDC 2020]-[Apple Watch]-[watchOS 7] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202020%5D-%5BApple%20Watch%5D-%5BwatchOS%207%5D.webp |
| A136 | [WWDC 2020]-[Mac]-[Apple Silicon] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202020%5D-%5BMac%5D-%5BApple%20Silicon%5D.webp |
| A137 | [WWDC 2020]-[Mac]-[macOS 11] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202020%5D-%5BMac%5D-%5BmacOS%2011%5D.webp |
| A138 | [WWDC 2020]-[TV and Home]-[New Home Features] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202020%5D-%5BTV%20and%20Home%5D-%5BNew%20Home%20Features%5D.webp |
| A139 | [WWDC 2020]-[iPad]-[iPadOS 14] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202020%5D-%5BiPad%5D-%5BiPadOS%2014%5D.webp |
| A140 | [WWDC 2020]-[iPhone]-[iOS 14] | https://apple-summary-slides-images.b-cdn.net/slides/%5BWWDC%202020%5D-%5BiPhone%5D-%5BiOS%2014%5D.webp |
| A141 | [Apple Event September 2019]-[Apple Store]-[Store experience] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BApple%20Store%5D-%5BStore%20experience%5D.webp |
| A142 | [Apple Event September 2019]-[Apple Watch]-[Apple Watch Series 5 and watchOS 6] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BApple%20Watch%5D-%5BApple%20Watch%20Series%205%20and%20watchOS%206%5D.webp |
| A143 | [Apple Event September 2019]-[iPad]-[iPad (2019) and iPadOS 13] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BiPad%5D-%5BiPad%20(2019)%20and%20iPadOS%2013%5D.webp |
| A144 | [Apple Event September 2019]-[iPhone]-[iPhone 11 Camera System] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BiPhone%5D-%5BiPhone%2011%20Camera%20System%5D.webp |
| A145 | [Apple Event September 2019]-[iPhone]-[iPhone 11 Pro (1)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BiPhone%5D-%5BiPhone%2011%20Pro%20(1)%5D.webp |
| A146 | [Apple Event September 2019]-[iPhone]-[iPhone 11 Pro (2)] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BiPhone%5D-%5BiPhone%2011%20Pro%20(2)%5D.webp |
| A147 | [Apple Event September 2019]-[iPhone]-[iPhone 11 Pro Camera System] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BiPhone%5D-%5BiPhone%2011%20Pro%20Camera%20System%5D.webp |
| A148 | [Apple Event September 2019]-[iPhone]-[iPhone 11] | https://apple-summary-slides-images.b-cdn.net/slides/%5BApple%20Event%20September%202019%5D-%5BiPhone%5D-%5BiPhone%2011%5D.webp |
