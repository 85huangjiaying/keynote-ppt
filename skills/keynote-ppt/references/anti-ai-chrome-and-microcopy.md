# 反 AI 微文案与界面残影

## 1. 问题不是“小字”，而是没有信息职责的小字

`细线 + 极小等宽英文 + 点阵背景` 是生成式演示最常见的伪技术语法。它借用仪表盘、终端和设计稿标注的外观，却没有提供对象、关系、证据或操作，因此会产生明显的 AI 味。

典型无效文案包括：`FIELD GUIDE`、`NEXT STEP`、`SYSTEM MAP`、`CONTEXT FIELD`、`ENGINEERING STACK`、`KEY INSIGHT`、`FUTURE VISION`。如果页面标题、位置或图形已经表达同一含义，这些字只是气氛标签。

判断原则：

- 小字重要，就把它放大并纳入阅读层级。
- 小字不重要，就删除。
- 小字只因“这里有点空”而存在，说明构图或主视觉尚未解决。
- 英文只在它比中文更准确时保留，不为制造科技感机械翻译。

## 2. Visible Text Contract

每个可见文字元素必须属于以下角色之一：

| 角色 | 职责 | 示例 |
| --- | --- | --- |
| `claim` | 本页结论或必要标题 | Agent 能观察结果并决定下一步 |
| `evidence` | 支持结论的事实、数字或引文 | 成功率 87%、原始文档摘录 |
| `object-label` | 标识图中的真实对象 | Context Window、Tool、Environment |
| `action-label` | 说明关系或箭头的动作 | 选择、调用、观察、重试 |
| `data-label` | 单位、刻度、口径、状态或时间 | 120 ms、2026、执行中 |
| `source` | 来源与方法说明 | 来源：项目日志；示意模型 |
| `navigation` | 真实页码、章节位置或必要路径 | 03 / 12、第二章 |
| `taxonomy` | 两个以上真实同级领域形成的共享分类系统 | AI、洞察、品牌、内容 |
| `legal` | 必须出现的版权、保密或合规信息 | 内部资料、版权声明 |
| `required-status` | 真实系统状态或操作反馈 | 已授权、等待确认、失败 |

除此之外默认不可见。Speaker notes、制作说明、设计方向名、模板标签、流程备注和自我解释不进入画面。

写页面计划时增加：

```yaml
visible_text_roles:
  - text: Context Window
    role: object-label
    why_visible: 标识有限上下文边界
  - text: 调用
    role: action-label
    why_visible: 说明模型到工具的动作
removed_chrome:
  - AGENT SYSTEMS · FIELD GUIDE
  - NEXT STEP
```

## 3. Microcopy Gate

微型文字只允许承担 `source|legal|object-label|action-label|data-label|navigation|taxonomy|required-status`。实现时标注：

```html
<span data-role="microcopy" data-purpose="data-label">120 ms</span>
<span data-role="microcopy" data-purpose="source">来源：项目日志</span>
```

以下情况直接失败：

- 为风格服务的英文 kicker、眉题、伪坐标、伪状态、伪章节标签
- 只重复标题、箭头、位置或颜色已经表达的意思
- 字号缩小只是为了塞入更多解释
- 中文页面出现无必要的英文翻译或全大写装饰词
- 同一页散落多组来源、版本、日期与状态，形成假控制台

来源与合规信息可以小，但应合并到一个稳定位置。需要解释的方法、限制或背景超过一行时，改为正文、图注或演讲者备注，不能缩成灰色噪声。

`taxonomy` 是重要例外：小字可以沿页面外围形成一个有意义的分类带，但必须有两个以上真实同级项、共享同一对齐和对比规则，并为内容提供领域地图。单个 `FIELD GUIDE` 或 `NEXT STEP` 不能被声明成 taxonomy。

## 4. Semantic Line Gate

线条只能承担以下职责：

| `data-purpose` | 含义 |
| --- | --- |
| `relation` | 连接两个对象并表达关系 |
| `axis` | 时间、数量或空间的共同基线 |
| `boundary` | 权限、上下文、容器或阶段边界 |
| `scale` | 刻度、范围或比较尺度 |
| `measurement` | 尺寸、距离、误差或阈值 |
| `trajectory` | 状态、信号或对象的真实路径 |

```html
<div data-role="semantic-line" data-purpose="axis" data-meaning="agent-level-progression"></div>
```

标题下划线、角落短线、分区细线和发光横线若没有上述职责就删除。线不是“高级感”的默认修辞。

## 5. 三个强制测试

### 删除测试

删除“线 + 小字”组合。如果结论、关系、阅读顺序和证据都不变，永久删除。

### 25% / 投影测试

在 25% 缩略图和真实投影距离下检查：

- 消失后不影响理解：它是噪声。
- 消失后影响理解：它太小，应放大或重构。

不存在“重要但可以看不清”的第三种情况。

### 冗余测试

逐项问：这段文字是否只是在翻译标题、重复图形、命名版式或说明设计者意图？是则删除。标签只命名对象或动作，不命名气氛。

## 6. Agent 主题特别检查

Agent 演示最容易被伪技术 chrome 污染。默认删除：

- `AGENT SYSTEMS · FIELD GUIDE`
- `NEXT STEP`
- `CONTEXT FIELD`
- `ENGINEERING STACK`
- `TIME HORIZON`
- `MESSAGE / WINDOW / RUN / SYSTEM`

只有当这些词是图中真实层级、对象、协议或变量时才可保留，并直接锚定对应结构。页面要靠 Context Window、Action Boundary、Tool Call、Observation Return、权限、状态、预算和停止条件形成技术感，不靠终端式装饰文字。

## 7. 美术总监终审

终审逐页圈出所有小于正文的文字和所有独立线条：

1. 说不出角色与职责，删除。
2. 角色成立但看不清，放大或重构。
3. 英文不是专名、代码、标准或更准确术语，改中文或删除。
4. 一页有两组以上“线 + 小字”气氛标签，视为生成式模板症状，退回构图。
5. 删除后画面空，不能把它加回来；应重做主视觉比例、负空间或内容关系。
