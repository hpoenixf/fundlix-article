---
title: Agent 架构设计的八条原则
description: 跟着一条排队中的日报推送，从模型选择、事实依据走到故障范围和长期演进。八条原则各有专题，两种方法分别检查用户结果和改动收益。
---

# Agent 架构设计的八条原则

07:49，八点的日报推送已经排队。07:50，用户说：“今天别给我推送日报了，报告照常做。明早照旧。” **你在什么时候，才敢回一句“办好了”？**

先确认谁能改动哪一期，再看拦不拦得住。时间、Token、调用次数和费用都有限。要是只够再查一次，该查哪条记录？[工程总论与全景图](/articles/agent-engineering-overview)从一次委托讲起。

<MeetingPracticeNav />

<details>
<summary>展开阅读路线，按难题、理论与工程实践选读</summary>

- [三大难题](/articles/agent-architecture-uncertainty-and-complexity) · [不确定性](/articles/agent-uncertainty) · [资源有限性](/articles/agent-runtime-constraint-governance-v2) · [复杂性](/articles/agent-software-design) · [工程价值](/articles/what-engineers-add-to-capable-models)
- [四种视角](/articles/agent-theory-overview) · [信息论](/articles/agent-information-theory) · [决策理论](/articles/agent-decision-theory) · [控制论](/articles/agent-control-theory) · [软件设计](/articles/agent-software-design)
- [设计评审](/articles/agent-architecture-principles) · [双六层全景](/articles/agent-six-by-six-engineering-panorama) · [跨环节能力](/articles/agent-capability-overview) · [检验与演进](/articles/agent-evaluation-and-evolution)

</details>

![从用户的目标出发，分清事实、保留行动机会、划清模块职责，再检查结果和改动收益。](./visuals/principles/reading-map.svg)

*想看一次设计取舍怎样展开？读[八条原则的设计评审示例](/articles/agent-architecture-principles)。* [放大查看](./visuals/principles/reading-map.svg)

## 管理不确定性

手机没响，怎样分清静音成功、任务停了和手机离线？[信息论](/articles/agent-information-theory)帮我们挑出有用的证据。[控制论](/articles/agent-control-theory)还要追问，等证据到手时，有没有办法改变结果？

| 专题 | 回到这条推送 |
| --- | --- |
| <span id="judgment"></span><span id="principle-1"></span> **[01 · 语义交给模型，事实和规则交给系统](/articles/runtime-model-protocol-boundary-agent-article-v2)** | “明早照旧”指什么？模型可以解释，账户、时区和有效订阅由系统核实。 |
| <span id="choice"></span> **[02 · 给模型必要的选择，消除不必要的选择](/articles/agent-tool-choice-and-control)** · [下篇：记忆与顺序](/articles/agent-memory-and-control-order) | 只想安静一天，为什么要让模型先退订、再重建？提供“跳过本期推送”，另保留澄清范围的机会。 |
| <span id="context"></span><span id="principle-5"></span> **[03 · 上下文是工作台，事实要有自己的出处](/articles/agent-context-governance-principles)** | 对话摘要只剩“别发了”。换一个进程，能查到原话和已生效的期次吗？ |
| <span id="effects"></span><span id="principle-3"></span> **[04 · 提议、批准、执行、生效与目标达成是不同的事实](/articles/019-agent-answer-publication)** | 永久关闭推送也能让今天安静。操作生效了，明早还能照旧吗？ |

## 管理复杂性

再用[信息隐藏](/articles/agent-software-design)的思路追问，谁非得知道这条规则？即使今天能准确拦截，若五个地方各算一次“今天”，换个时区就可能出现五种答案。

| 专题 | 回到这条推送 |
| --- | --- |
| <span id="ownership"></span><span id="principle-2"></span> **[05 · 复杂度归属真正掌握它的模块](/articles/agent-model-runtime-mcp-skill-boundaries)** | 用户跨了时区，谁说了算？让订阅服务确定期次，其他地方引用同一个结果。 |
| <span id="failure"></span><span id="principle-4"></span> **[06 · 局部失败，只影响依赖它的部分](/articles/agent-veto-authority-and-run-termination)** | 查不到静音状态，推送要先停。生成报告的授权仍然有效，正文就可以继续做。 |
| <span id="evolution"></span><span id="principle-7"></span> **[07 · 按变化原因划分边界，让能力独立演进](/articles/agent-independent-evolution-panorama)** | 换推送渠道，旧任务还认得原来的静音约定吗？换模型，又有谁需要跟着改？ |
| <span id="sufficiency"></span><span id="principle-6"></span> **[08 · 坚持最小充分机制](/articles/code-cheaper-systems-harder-to-evolve)** | 逐期记录能表达这次例外吗？换模型后，撤掉旧提示、Skill 或固定步骤再试。谁有权改、改动是否生效，仍得查证。 |

## 两种检验方法

这一次，先验目标、授权和副作用，再核对约好的时限和预算。硬条件要同时满足。都办妥了，才比较哪种方案更快、更省。要判断新版本好在哪里，再拿同一批任务做[对照](/articles/agent-evaluation-and-evolution)。

| 专题 | 回到这条推送 |
| --- | --- |
| <span id="outcome"></span><span id="principle-8"></span> **[A · 用用户任务定义成功](/articles/032-ai-development-from-bug-loop-to-task-convergence)** | 今天安静，今天的报告能打开，明早恢复。关掉全部服务也能让手机安静，能通过后两项吗？ |
| <span id="comparison"></span><span id="principle-9"></span> **[B · 用对照测评证明改动有效](/articles/local-improvement-is-not-system-progress)** | 把同一批已排队任务交给新旧版本回放。哪些误发消失了，哪些本该发的消息也丢了？ |

## 评审时还可以从哪里入手？

前面按原理组织八条原则和两种检验方法。下面换个顺序：从设计评审或代码审查时遇到的具体问题出发，再按关联编号回到相应原则或检验方法。

| 场景 | 具体检查 | 延伸阅读 |
| --- | --- | --- |
| <span id="method-1"></span> **新功能取舍**<br/>关联： [07](#evolution) · [08](#sufficiency) · [B](#comparison) | 例如给报告加可选图表：没有选择图表的用户，是否也被迫等待渲染、承担额外输入成本？新功能未来能否安全撤掉？ | [五不与系统演化](/articles/code-cheaper-systems-harder-to-evolve) |
| <span id="method-2"></span> **职责设计与拒绝评审**<br/>关联： [05](#ownership) · [06](#failure) | 上传资料失败、引用失效或保存失败时，先查是谁记录了事实、谁有权拒绝、拒绝应该影响哪一部分，不额外设置万能审批者。 | [Model/Runtime/Skill 分工](/articles/agent-model-runtime-mcp-skill-boundaries) · [否决权复盘](/articles/agent-veto-authority-and-run-termination) · [Subagent 重构事件复盘](/articles/agent-refactor-with-stable-contracts#一个-subagent-改动-为什么拖住了我们整整一天) |
| <span id="method-3"></span> **证据传递与投影**<br/>关联： [03](#context) · [04](#effects) | 报告引用一页资料时，确认那页确实被读取，引用对应原文，而不是只因为摘要里出现了一个链接就算有依据。 | [金融 Agent 证据链](/articles/financial-agent-trustworthy-evidence-chain) · [模型能力呈现与工具表面](/articles/agent-model-capability-presentation-tool-surface) |
| <span id="method-4"></span> **完整设计与分期交付**<br/>关联： [08](#sufficiency) · [A](#outcome) | 可以考虑完整方案，但实施先沿**首份用户可取得的结果**排序必要依赖；外围能力不自动提前，阶段完成和整个产品完成分开。 | [任务收敛与周报三期交付复盘](/articles/032-ai-development-from-bug-loop-to-task-convergence#做了一整晚-周报还停在外围-我们为什么把一个大-spec-拆成三期) · [Spec 与 Evidence](/articles/026-agent-spec-evidence-workflow) |
| <span id="method-5"></span> **验证与故障归因**<br/>关联： [06](#failure) · [A](#outcome) · [B](#comparison) | 确定性不变量用工程判断和边界回归；模型行为及用户效果按风险选择实际对照；诊断必须先定位真正失败的 Owner。 | [假绿测试](/articles/honest-agent-evaluation) · [失败归因](/articles/agent-failure-is-a-boundary-problem) · [Spec 研发流程](/articles/026-agent-spec-evidence-workflow) |
| <span id="method-6"></span> **机制退出与工程知识**<br/>关联： [07](#evolution) · [08](#sufficiency) | 旧方案不仅存在于代码，也可能留在 Spec、Skill、Prompt 与测试中；现行约束有唯一维护处，历史原样保留，知识按任务加载。 | [工程知识的加载、记忆与退役](/articles/027-agent-context-document-history) · [五不与删除成本](/articles/code-cheaper-systems-harder-to-evolve) |
| <span id="method-7"></span> **按 Interface 区分稳定性与演进方式**<br/>关联： [04](#effects) · [05](#ownership) · [07](#evolution) | “报告已保存”这类对外承诺要稳定；摘要写法、检索方法可以继续试验。按具体使用者和后果决定测试强度，而不是把整个模块一律锁死。对于可编辑实体，先区分不可变身份、可变配置与历史证据，再判断更新还是重建。 | [差异化演进契约：稳定什么，改变什么](/articles/agent-differentiated-evolution-contracts) · [重构前，先确认不能改变的承诺](/articles/agent-refactor-with-stable-contracts#一、先写下这次不能改掉什么) · [盯盘任务为何需要重建](/articles/editing-recurring-task-identity) |

## 继续学习

如果希望从入门按顺序走到可运行的研究系统，可以[从第 01 站开始走完 15 站学习路线](/articles/agent-in-15-minutes)；每站都保留完整路线与下一站入口。也可以按主题浏览[全部文章](/catalog)。
