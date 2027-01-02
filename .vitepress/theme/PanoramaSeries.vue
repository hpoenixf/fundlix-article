<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { chapters, panoramaSeriesSlugs, architectureSeriesSlugs } from '../../book.mjs'
import { englishArticlePath, englishTitles } from '../../book.en.mjs'

const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const chineseTitles = new Map<string, string>(
  chapters.flatMap((chapter: { items: Array<[string, string]> }) => chapter.items)
)

// Descriptions are editorial labels, not another index of article IDs or ownership.
const descriptions: Record<string, { zh: [string, string, string?]; en: [string, string, string?] }> = {
  'agent-engineering-overview': {
    zh: ['工程总论', '三份公告都没变，和压根没查，手机都很安静。用户凭什么放心出门？'],
    en: ['ENGINEERING OVERVIEW', 'Three unchanged notices and a job that never ran both leave a quiet phone. What lets the user trust it?']
  },
  'agent-uncertainty': {
    zh: ['不确定性', '同一个费率，为什么有两个答案？从资料、口径和判断追到证据。'],
    en: ['UNCERTAINTY', 'Two answers about one fee. Locate the gap in the source, definition or inference.']
  },
  'agent-theory-overview': {
    zh: ['理论总论', '把周五的预约提前，又不能丢原号。用四种眼光审查同一个改期按钮。'],
    en: ['FOUR PERSPECTIVES', 'Move an appointment without risking Friday. Examine one button from four perspectives.']
  },
  'agent-information-theory': {
    zh: ['信息论', '再查一份资料值多少比特？用八份季报对比新证据与重复消息。'],
    en: ['INFORMATION THEORY', 'Use eight reports to measure what another source adds, in bits.']
  },
  'agent-decision-theory': {
    zh: ['决策理论', '只剩三分钟，先打电话还是先打印？翻十张卡片算一次查询的价值。'],
    en: ['DECISION THEORY', 'With three minutes left, call or print? Ten cards reveal the value of one more lookup.']
  },
  'agent-control-theory': {
    zh: ['控制论', '离签到还差十二张名牌，打印机已经在工作。现在还要补几张？'],
    en: ['CONTROL THEORY', 'Twelve badges are missing at check-in. How many more should the printer start?']
  },
  'agent-software-design': {
    zh: ['软件设计', '更正公告迟到了。分清该让调用方知道的条件，以及可以留在模块里的变化。'],
    en: ['SOFTWARE DESIGN', 'A correction arrives late. What should the caller know and what can stay inside a module?']
  },
  'agent-architecture-principles': {
    zh: ['原则总论', '撤销一份已分享的报告。八条原则在一次评审里会怎样互相制约？'],
    en: ['DESIGN REVIEW', 'Revoke a shared report. Follow eight principles through conflicting design choices.']
  },
  'agent-capability-overview': {
    zh: ['跨环节总论', '值班表换了，旧群消息还在排队。一次改口要传到哪些环节？'],
    en: ['CROSS-CUTTING CAPABILITIES', 'The roster changed while a message was queued. Trace the updated request across the system.']
  },
  'agent-evaluation-and-evolution': {
    zh: ['检验与演进', '从一格漏掉单位的数据开始，找出值得修的地方，再决定下一版要保留什么。'],
    en: ['TESTING AND EVOLUTION', 'Start with a missing unit. Reproduce the failure and decide which fix earns a place in the next version.']
  },
  'agent-tool-lifecycle-and-model-input': {
    zh: ['工具与行动', '从工具被发现到模型读回结果，沿一次调用找出证据消失的位置。'],
    en: ['TOOL LIFECYCLE', 'Trace a tool from discovery to the next model input and find where evidence went missing.']
  },
  '011-model-understands-code-authorizes': {
    zh: ['身份与授权', '从用户委托到子任务，再到恢复，核对哪项权限仍然有效。'],
    en: ['IDENTITY AND PERMISSION', 'Which permissions carry from the request to a child task and through recovery?']
  },
  'agent-runtime-constraint-governance-v2': {
    zh: ['资源治理', '时间、调用和上下文各有上限。追查一次研究把交付的机会花在了哪里。'],
    en: ['RESOURCES', 'Time, calls and context have separate limits. Where did this task lose its chance to deliver?']
  },
  'agent-checkpoint-ownership-and-recovery': {
    zh: ['中断与恢复', '进程停了，哪些事实还在？分清读回、继续和重新执行。'],
    en: ['RECOVERY', 'After a crash, distinguish reading, continuing and repeating an action.']
  },
  'agent-asynchronous-research-time-bound-delivery': {
    zh: ['发布与交付', '用户离开后，研究能否按时交付？核对报告、截止时间与通知回执。'],
    en: ['DELIVERY', 'Can research arrive on time after the user leaves? Check the report, deadline and receipt.']
  },
  'financial-agent-from-talk-to-research': {
    zh: ['专业研究全景', '从用户目的定义研究产物，沿组合比较理解事实、方法与计算怎样形成有用的判断，并在前提变化时修订。'],
    en: ['PROFESSIONAL RESEARCH', 'Define research by the user’s purpose, then follow a portfolio comparison from facts and methods to a useful judgment that can be revised.']
  },
  'agent-spec-driven-development-panorama': {
    zh: ['Spec 研发全景', '沿一次文件接入变更，贯通需求澄清、设计、规范增量、实施、复核、验收与归档，理解承诺怎样变成可交接的结果。'],
    en: ['SPEC-DRIVEN DEVELOPMENT', 'Follow a file-ingestion change through clarification, design, specification deltas, implementation, review, acceptance and archiving.']
  },
  'ai-coding-quality-panorama': {
    zh: ['AI Coding 质量全景', '从业务约定、可理解的变化和有辨别力的检查，贯通审查、实际交付与持续演进，判断何时有理由接受一次改动。'],
    en: ['AI CODING QUALITY', 'Connect behavior contracts, understandable changes, discriminating checks, review, actual delivery and evolution to judge when a change deserves acceptance.']
  },
  'agent-vs-backend-development-panorama': {
    zh: ['Agent 开发全景', '从后台应用中的模型决策出发，串起工具、状态、恢复与交付，再推演持久运行、个性化和长期个人助手。'],
    en: ['AGENT DEVELOPMENT', 'Connect model-driven decisions with tools, state, recovery and delivery, then explore durable work, personalization and long-term personal assistants.']
  },
  '017-prompt-to-answer-six-layer-panorama-v3': {
    zh: ['系统运行全景', '沿 L1–L6 梳理输入、身份、Main/Child、工具、发布和界面，读懂一次任务如何在真实交接中推进。'],
    en: ['SYSTEM RUNTIME', 'Follow L1–L6 from input and identity through Main/Child, tools, publication and UI to understand the full execution lifecycle.']
  },
  'agent-task-session-run-worker-schedule': {
    zh: ['运行身份全景', '沿一段基金比较对话，分清 Run、模型回合、请求尝试与工具动作，再看澄清、重试、进程接管和定时执行如何延续工作。'],
    en: ['EXECUTION IDENTITY', 'Follow one conversation through runs, model turns, request attempts and tool actions, then distinguish replies, retries, process recovery and scheduled work.']
  },
  'financial-agent-system-panorama': {
    zh: ['金融业务全景', '从投资者、机构和责任治理三个视角，分清研究、金融数据、业务授权与真实交易效果。'],
    en: ['FINANCIAL SYSTEMS', 'Connect investors, institutions and accountability while distinguishing research, financial data, authorization and real effects.']
  },
  'agent-architecture-uncertainty-and-complexity': {
    zh: ['架构总论', '一条已排队的日报推送还能拦住吗？手机没响，背后有三种可能。看工程师怎样查清事实、赶在截止前行动、守住明早的约定。'],
    en: ['AGENT ARCHITECTURE', 'Can you stop a queued push? A quiet phone has three explanations. Which evidence, action and design can keep tomorrow’s promise?']
  },
  'what-engineers-add-to-capable-models': {
    zh: ['工程价值', '同一个模型，为什么一边说涨了 20%，另一边说跌了 10%？分清缺口径、缺数据和缺方法，再决定哪些工作值得做。'],
    en: ['ENGINEERING VALUE', 'One model reports both a 20% gain and a 10% loss. Find out when a label helps, when evidence is missing and when a Skill earns its place.']
  },
  'runtime-model-protocol-boundary-agent-article-v2': {
    zh: ['语义与事实', '模型说任务做完了，程序该相信哪一部分？沿着一次调用划分语义判断、规则和执行记录。', '语义交给模型，事实和规则交给系统'],
    en: ['JUDGMENT AND FACT', 'Trace a tool call and distinguish a model’s interpretation from the rules and records that establish what happened.', 'Let the Model Interpret Intent and the System Own Facts and Rules']
  },
  'agent-tool-choice-and-control': {
    zh: ['控制论上篇 · 工具与选择', '两套规则都把四条提醒减到两条，为什么留下来的时刻完全不同？用回放判断该把什么选择留给模型。'],
    en: ['CONTROL I · TOOL CHOICE', 'Two filters keep two alerts each, at entirely different times. Replay the decisions to see what the model should choose.']
  },
  'agent-memory-and-control-order': {
    zh: ['控制论下篇 · 记忆与顺序', '刷新一次，旧版就丢了。用十万局抽屉游戏和十六条执行轨迹，检验何时排除、何时复查、何时应该先保住证据。'],
    en: ['CONTROL II · MEMORY AND ORDER', 'A refresh loses the old report. Run 100,000 searches and trace sixteen cases to see when to exclude, revisit or save evidence first.']
  },
  '019-agent-answer-publication': {
    zh: ['发布与生效', '正文保存了，报告却打不开。查清发布回执能证明什么，用户还缺什么。', '提议、批准、执行、生效与目标达成是不同的事实'],
    en: ['PUBLICATION', 'The answer was saved, yet the report will not open. What can a receipt establish, and what does the user still need?', 'Proposal, Approval, Execution, Effect and Goal Attainment Are Distinct Facts']
  },
  'agent-model-runtime-mcp-skill-boundaries': {
    zh: ['模块分工', '模型、运行时、工具和技能各自需要知道什么？找出一条规则真正应该维护在哪里。', '复杂度归属真正掌握它的模块'],
    en: ['OWNERSHIP', 'Decide which rules belong to the model, runtime, tool or skill and where to maintain them.', 'Let the Module That Understands the Complexity Own It']
  },
  'agent-veto-authority-and-run-termination': {
    zh: ['故障范围', '一份资料打不开，哪些结论还成立？跟随失败、重试和恢复判断何时应该结束任务。', '局部失败，只影响依赖它的部分'],
    en: ['FAILURE SCOPE', 'When one source fails, which claims survive? Follow retries, recovery and the final decision to stop.', 'Limit Failures to What Depends on Them']
  },
  'code-cheaper-systems-harder-to-evolve': {
    zh: ['最小充分机制', '加了一张可选图表，谁开始为它付费？看清普通路径的成本与旧机制退出的条件。', '坚持最小充分机制'],
    en: ['SUFFICIENCY', 'Who pays for an optional chart? Count the costs on the ordinary path and decide when an old mechanism can retire.', 'Use the Simplest Mechanism That Suffices']
  },
  '032-ai-development-from-bug-loop-to-task-convergence': {
    zh: ['用户任务验收', '从一份迟迟交不出的周报，倒推第一份可用结果需要什么证据。', '用用户任务定义成功'],
    en: ['USER OUTCOMES', 'Work back from a missing weekly report to the evidence needed for a first usable result.', 'Define Success by the User’s Task']
  },
  'local-improvement-is-not-system-progress': {
    zh: ['对照与归因', '同一批任务里，谁获益、谁退步？从局部指标走到用户结果，查清差异来自哪里。', '用对照测评证明改动有效'],
    en: ['COMPARISON', 'Compare the same tasks, including regressions, and trace a local metric to its consequences for users.', 'Test Improvements with Controlled Comparisons']
  },
  'agent-context-governance-principles': {
    zh: ['上下文治理·原则篇', '目标、依据、边界、记忆、探索与进展怎样形成同一份任务视图，让每一步判断围绕目标展开。', '上下文是工作台，事实要有自己的出处'],
    en: ['CONTEXT · PRINCIPLES', 'How goals, evidence, boundaries, memory, discovery and progress form one task view and keep decisions aligned with the goal.', 'Context Is a Workbench. Facts Need Sources.']
  },
  'agent-context-governance-actions': {
    zh: ['上下文治理·行动篇', '从系统提示词和记忆召回，到结果回读、进展更新、纠正遗忘、压缩与接续，讲清具体交接。'],
    en: ['CONTEXT · PRACTICE', 'Connect system prompts, memory recall and forgetting, exact readback, progress updates, compaction and continuation.']
  },
  '025-agent-langfuse-from-trace-to-trustworthy-observability': {
    zh: ['可观测全景', '贯通模型请求、工具、实际输入、发布与历史回查，分清原始执行事实、遥测副本和观察缺口。'],
    en: ['OBSERVABILITY', 'Connect model requests, tools, actual inputs, publication and readback while preserving original facts and observation gaps.']
  },
  'honest-agent-evaluation': {
    zh: ['测评全景', '从声明、样本与分母，到裁判、实际交付、可比对照和成本，判断一项研究到底证明了什么。'],
    en: ['EVALUATION', 'Follow claims, samples, denominators, graders, delivered content, comparable trials and cost to understand what a result establishes.']
  },
  'fundlix-credential-lifecycle-panorama': {
    zh: ["凭据管理全景","从一次任务领用 Key 出发，分清环境权限、交接方式和撤销的两道边界。"],
    en: ["CREDENTIAL LIFECYCLE","Follow one model job through environment scope, secure delivery, rotation and revocation."]
  },
  'fundlix-data-source-to-report-panorama': {
    zh: ["数据到报告全景","沿两个 SOFR 日期回查数字、时点、缺值与来源，分清安装、联网和可复算。"],
    en: ["DATA TO REPORT","Trace two SOFR dates through installation, network access, missing values and report evidence."]
  },
  'fundlix-eval-release-evidence-panorama': {
    zh: ["发布评测全景","追踪一次真实发版，分清十份原答、九项合格与一次受到约束的发布判断。"],
    en: ["RELEASE EVALUATION","Follow one release through ten original answers, nine passes and a scoped release decision."]
  },
  'fundlix-operations-panorama': {
    zh: ['运维全景', '拿一份晨报检验整条交付链，看看同包发行、后台交接和故障恢复如何避免漏发或重复发送。'],
    en: ['OPERATIONS', 'Follow a morning report through release verification, worker handoff and recovery without sending it twice.']
  },
  'agent-subagent-context-specialization': {
    zh: ['Subagent 全景', '讲透独立上下文、专业方法、真实依赖、成果交接、恢复和总开销，让局部自主回到整体交付。'],
    en: ['SUBAGENTS', 'Connect context isolation, methods, dependencies, handoffs, recovery and total cost so local autonomy serves one delivered result.']
  },
  'agent-long-horizon-research-panorama': {
    zh: ['超长研究全景', '把研究循环、上下文减负、阶段交付、中断恢复、显式接续与用户调整串成一条持续工作的路径。'],
    en: ['LONG-HORIZON RESEARCH', 'Connect research loops, context reduction, staged delivery, recovery, explicit continuation and user adjustments across time.']
  },
  'vertical-financial-agent-principles-panorama': {
    zh: ['金融垂类原则', '沿基金组合研究区分通用执行框架、金融领域能力和业务产品，说明何时值得自研运行时。'],
    en: ['FINANCIAL DOMAIN PRINCIPLES', 'Distinguish general agent execution, financial domain capabilities and business products, including when a custom runtime is justified.']
  },
  'etf-agent-framework-comparison-panorama': {
    zh: ['金融架构对照', '用同一基金研究任务回看早期四类架构设计，区分通用框架与领域责任；现行 Fundlix 模块另见公开地图。'],
    en: ['FRAMEWORK COMPARISON', 'Revisit four historical designs through one fund-research task; separate reusable frameworks from domain ownership. See the current Fundlix map for public implementation.']
  },
  'agent-knowledge-retrieval-end-to-end': {
    zh: ['RAG 全链路全景', '用一份公告走完解析切块、混合检索、上下文与引用回答，对照主流框架和项目实现。'],
    en: ['END-TO-END RAG', 'Follow a notice through parsing, chunking, retrieval, context and cited answers, with framework and implementation comparisons.']
  },
  'agent-independent-evolution-panorama': {
    zh: ['架构演进全景', '沿基金研究任务，从业务契约、依赖方向、状态归属与服务编排出发，设计可独立迭代的模型与 Harness，并用独立 Eval 保障业务。', '按变化原因划分边界，让能力独立演进'],
    en: ['INDEPENDENT EVOLUTION', 'Design independent evolution around business contracts, dependency direction, state ownership, service orchestration and independent Eval.', 'Separate What Changes for Different Reasons']
  },
  'agent-from-four-to-six-layers': {
    zh: ['应用六层全景', '沿一份基金日报看客户端、模型与 Harness、检索和外部服务、持久化及部署怎样独立演进，并用观测与测评决定能否切换。'],
    en: ['SIX-LAYER APPLICATION', 'Follow one fund brief through client, model and harness, retrieval and integrations, then storage and deployment. Use observability and evaluation to decide when a change is ready.']
  },
  'agent-six-by-six-engineering-panorama': {
    zh: ['双六层工程全景', '昨天还空着的净值，今天怎么有了数字？沿六个环节追查一份报告，再用六种产品责任检验模型、执行引擎和数据源的升级。'],
    en: ['SIX STAGES, SIX RESPONSIBILITIES', 'A number appears overnight in an old report. Trace it across six stages, then plan regression tests for changes to the model, harness and data provider.']
  },
  'private-to-open-agent-rebuild-retrospective': {
    zh: ['迁移复盘全景', '回看怎样从私有工作中辨认真问题，在公开实现中保留交付契约、验证失败，再把反例和测评带进下一次建设。'],
    en: ['REBUILD RETROSPECTIVE', 'Trace how private research exposed real failure modes, how an open rebuild tested delivery contracts, and what counterexamples and evaluation carry forward.']
  },
  'agent-client-interaction-panorama': {
    zh: ['客户端交互全景', '沿提出需求、阶段阅读、补充与停止、来源核查和离页重开，组织一段可理解、可干预、可续接的研究体验。'],
    en: ['CLIENT INTERACTION', 'Follow requests, early reading, amendments, stopping, evidence inspection and reopening to design understandable, controllable research.']
  }
}
const cards = computed(() => panoramaSeriesSlugs.map((slug: string) => {
  const copy = descriptions[slug][english.value ? 'en' : 'zh']
  return {
    slug,
    type: copy[2] ? `${copy[0]} · ${copy[2]}` : copy[0],
    summary: copy[1],
    title: english.value
      ? (englishTitles as Record<string, string>)[slug]
      : chineseTitles.get(slug),
    href: english.value ? englishArticlePath(slug) : '/articles/' + slug
  }
}))
const core = new Map([
  ['agent-engineering-overview', 13],
  ['agent-architecture-uncertainty-and-complexity', 34],
  ['agent-theory-overview', 9],
  ['agent-architecture-principles', 11],
  ['agent-six-by-six-engineering-panorama', 39],
  ['agent-capability-overview', 8],
  ['agent-evaluation-and-evolution', 11]
])
const quality = new Set([
  '032-ai-development-from-bug-loop-to-task-convergence', 'local-improvement-is-not-system-progress',
  'agent-spec-driven-development-panorama', 'ai-coding-quality-panorama',
  '025-agent-langfuse-from-trace-to-trustworthy-observability', 'honest-agent-evaluation',
  'fundlix-eval-release-evidence-panorama', 'fundlix-operations-panorama', 'private-to-open-agent-rebuild-retrospective'
])
function section(slug: string) {
  if (core.has(slug)) return 0
  if (quality.has(slug)) return 4
  if (architectureSeriesSlugs.includes(slug)) return 1
  if (slug.includes('financial-') || slug === 'fundlix-data-source-to-report-panorama' || slug === 'etf-agent-framework-comparison-panorama') return 3
  return 2
}
const headings = [
  ['七篇总论', 'Seven overviews'],
  ['理论与八条原则', 'Theory and the eight principles'],
  ['运行时与核心能力', 'Runtime and capabilities'],
  ['金融研究与业务落地', 'Financial research and applications'],
  ['质量、评测与运维演进', 'Quality, evaluation and operations']
]
const sections = computed(() => headings.map(([zh, en], i) => ({
  heading: english.value ? en : zh,
  items: cards.value.filter(card => section(card.slug) === i)
})))
</script>

<template>
  <section v-for="({heading, items}, i) in sections" :key="heading" :aria-label="heading">
    <component :is="i ? 'details' : 'div'" class="panorama-group">
      <summary v-if="i">{{ heading }} <small>{{ items.length }}</small></summary>
      <div class="panorama-series-grid">
        <article v-for="card in items" :key="card.slug" class="panorama-series-card">
          <p class="panorama-series-card__category">{{ card.type }}<span v-if="!i && !english"> · 约 {{ core.get(card.slug) }} 分钟</span></p>
          <h3><a :href="withBase(card.href)">{{ card.title }}</a></h3>
          <p v-if="i">{{ card.summary }}</p>
        </article>
      </div>
    </component>
  </section>
</template>

<style scoped>
.panorama-group summary { cursor:pointer; padding:18px 0; font-weight:650; border-top:1px solid var(--vp-c-divider); }
.panorama-group summary small { float:right; color:var(--vp-c-text-2); }
.panorama-group summary:focus-visible { outline:2px solid var(--vp-c-brand-1); }
.panorama-group .panorama-series-grid { grid-template-columns:1fr; gap:8px; }
.panorama-group .panorama-series-card { position:relative; padding:14px 18px; border-radius:10px; }
.panorama-group .panorama-series-card p { margin:0; }
.panorama-group h3 { font-size:1rem; line-height:1.5; margin:4px 0; }
.panorama-group h3 a { text-decoration:none; color:var(--vp-c-text-1); }
.panorama-group h3 a::after { content:''; position:absolute; inset:0; }
.panorama-group h3 a:hover { color:var(--vp-c-brand-1); }
</style>
