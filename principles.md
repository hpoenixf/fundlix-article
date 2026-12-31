---
title: Agent 架构设计的八条原则
description: 跟着一条排队中的日报推送，从模型选择、事实依据走到故障范围和长期演进。八条原则各有专题，两种方法分别检查用户结果和改动收益。
---

# Agent 架构设计的八条原则

07:49，八点的日报推送已经排队。07:50，用户说：“今天别给我推送日报了，报告照常做。明早照旧。” **你在什么时候，才敢回一句“办好了”？**

可以直接从这条推送出发，带着三个问题往下走：模型越来越聪明，我们应该给它什么？模型的行为无法完全预测，我们必须守住什么？模型不断进步，哪些旧办法可以放弃？想看背后的理论推导，可随时阅读[架构总论《Agent 架构设计的两大难题：不确定性与复杂性》](/articles/agent-architecture-uncertainty-and-complexity)和[《既然大模型已经这么聪明了，我们还要做什么？》](/articles/what-engineers-add-to-capable-models)，不必先读完它们。

八条原则和两项检验方法各有专题。第二条分上下篇，先看有哪些选择，再看行动之后还剩哪些。想跟一次请求走完整个系统，可以看[六层调用全景](/articles/017-prompt-to-answer-six-layer-panorama-v3)。

![控制论串起语义、选择、上下文和执行，信息隐藏串起责任、故障、演进和机制，两组判断都要检验用户任务与改动收益。](./visuals/principles/reading-map.svg)

*两条主线帮助定位问题。两种检验方法可以用在任意一条原则上。* [放大查看](./visuals/principles/reading-map.svg)

## 管理不确定性

控制论提醒我们，先说清要守住什么，再看系统能观察什么、能采取哪些行动。模型可以换一种说法，用户约定的期次不能跟着变。

| 专题 | 回到这条推送 |
| --- | --- |
| <span id="judgment"></span><span id="principle-1"></span> **[01 · 语义交给模型，事实和规则交给系统](/articles/runtime-model-protocol-boundary-agent-article-v2)** | “明早照旧”指什么？模型可以解释，账户、时区和有效订阅由系统核实。 |
| <span id="choice"></span> **[02 · 给模型必要的选择，消除不必要的选择](/articles/agent-tool-choice-and-control)** · [下篇：记忆与顺序](/articles/agent-memory-and-control-order) | 只想安静一天，为什么要让模型先退订、再重建？提供“跳过本期推送”，另保留澄清范围的机会。 |
| <span id="context"></span><span id="principle-5"></span> **[03 · 上下文是工作台，事实要有自己的出处](/articles/agent-context-governance-principles)** | 对话摘要只剩“别发了”。换一个进程，能查到原话和已生效的期次吗？ |
| <span id="effects"></span><span id="principle-3"></span> **[04 · 提议、批准、执行、生效是不同的事实](/articles/019-agent-answer-publication)** | 页面说“已静音”时，投递方还可能照旧发出吗？找到可以作出承诺的那次写入。 |

## 管理复杂性

再用信息隐藏的思路追问，谁非得知道这条规则？即使今天能准确拦截，若五个地方各算一次“今天”，换个时区就可能出现五种答案。

| 专题 | 回到这条推送 |
| --- | --- |
| <span id="ownership"></span><span id="principle-2"></span> **[05 · 复杂度归属真正掌握它的模块](/articles/agent-model-runtime-mcp-skill-boundaries)** | 用户跨了时区，谁说了算？让订阅服务确定期次，其他地方引用同一个结果。 |
| <span id="failure"></span><span id="principle-4"></span> **[06 · 局部失败，只影响依赖它的部分](/articles/agent-veto-authority-and-run-termination)** | 查不到静音状态，推送要先停。生成报告的授权仍然有效，正文就可以继续做。 |
| <span id="evolution"></span><span id="principle-7"></span> **[07 · 按变化原因划分边界，让能力独立演进](/articles/agent-independent-evolution-panorama)** | 换推送渠道，旧任务还认得原来的静音约定吗？换模型，又有谁需要跟着改？ |
| <span id="sufficiency"></span><span id="principle-6"></span> **[08 · 坚持最小充分机制](/articles/code-cheaper-systems-harder-to-evolve)** | 已有逐期投递记录，能否直接表达这次例外？先找一个它处理不了的场景，再决定要不要加表。 |

## 两种检验方法

先把成功写成能观察的结果，再判断哪项改动带来了差异。用户拿到了想要的结果，仍有可能只是旧版本来就做得到。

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
