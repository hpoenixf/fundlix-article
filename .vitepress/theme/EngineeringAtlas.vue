<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { chapters, meetingPractice } from '../../book.mjs'
import { englishTitles } from '../../book.en.mjs'

const { lang, page } = useData()
const english = computed(() => lang.value.startsWith('en'))
const titles = new Map<string, string>(chapters.flatMap(chapter => chapter.items))
const route = (slug: string) => withBase((english.value ? '/en/' : '/') + (slug === 'principles' ? slug : 'articles/' + slug))
const title = (slug: string) => slug === 'principles'
  ? (english.value ? 'Quick reference for the eight principles' : '八条架构原则速查')
  : (english.value ? englishTitles[slug] : titles.get(slug))
// Group the existing articles by a reader's question. The catalogue owns titles and editions.
const groups = [
  ['根本难题', 'Challenges', '目标清楚了，资源也够吗？', 'What remains uncertain or out of reach?',
    ['agent-architecture-uncertainty-and-complexity', 'agent-uncertainty', 'agent-runtime-constraint-governance-v2', 'agent-software-design', 'what-engineers-add-to-capable-models']],
  ['理论视角', 'Theory', '这次怎么做，下一版怎么改？', 'What should we do now and change later?',
    ['agent-theory-overview', 'agent-information-theory', 'agent-decision-theory', 'agent-control-theory', 'agent-software-design']],
  ['架构原则', 'Principles', '评审时，哪些承诺必须守住？', 'What must survive a design review?',
    ['agent-architecture-principles', 'principles', '019-agent-answer-publication']],
  ['工程架构', 'Architecture', '错误发生在哪儿？哪些部分能独立改？', 'Where did it break? What can change separately?',
    ['agent-six-by-six-engineering-panorama', '017-prompt-to-answer-six-layer-panorama-v3', 'agent-from-four-to-six-layers']],
  ['跨环节能力', 'Capabilities', '交接时，怎样守住用户的约定？', 'Which promises must survive a handoff?',
    ['agent-capability-overview', '011-model-understands-code-authorizes', 'agent-client-interaction-panorama', 'agent-tool-lifecycle-and-model-input', 'fundlix-data-source-to-report-panorama', 'agent-checkpoint-ownership-and-recovery', 'agent-asynchronous-research-time-bound-delivery', 'agent-subagent-context-specialization', '025-agent-langfuse-from-trace-to-trustworthy-observability']],
  ['检验与演进', 'Evaluation', '改过之后，用户受益了吗？', 'Did the change help the user?',
    ['agent-evaluation-and-evolution', '032-ai-development-from-bug-loop-to-task-convergence', 'local-improvement-is-not-system-progress']]
] as const

const notes = [
  ['人的委托要逐步问清。谁能批准，材料是否可信，哪些后果难以撤回，何时交给人接手？时间、Token、调用和费用各有上限。', 'Clarify the goal, who can approve, what to trust, what is hard to undo and when to hand back. Time, tokens, calls and cost have separate limits.'],
  ['哪些信息能帮我们分清情况？这一步值得做吗？偏离目标以后还能怎样纠正？信息论、决策理论、控制论分别回答这三个问题。软件设计关心系统怎样长期演进。', 'Which facts tell cases apart? Which action is worth taking? Can feedback still help us correct it? Software design asks how the system can evolve over time.'],
  ['第二条给模型必要的选择，消除不必要的选择。第八条看系统得维护多少机制。模型升级后重试旧题，精简多余步骤，保留授权和真实回执。', 'Principle 2 keeps useful choices and removes unnecessary ones. Principle 8 concerns the machinery behind them. After an upgrade, retest before removing steps. Preserve authority checks and receipts.'],
  ['一张图循着任务查断点，界面贯穿输入、流式反馈、审批、中断和交付。另一张图看哪些职责可以独立改变。升级模型能力，业务规则也要跟着改吗？', 'Trace one task across the interface, from input and live progress through approval, interruption and delivery. Can model capabilities change independently of business rules?'],
  ['人可以改口、审批和接管。证据与轨迹要能追到原文、版本和关键行动。执行中断后，先核对已有结果，再决定如何恢复。报告能打开，投递却没有回执，就先查原投递，别急着重发。', 'People can revise, approve and take over. Trace sources, versions and key actions. After an interruption, verify existing results before deciding how to resume. If the report opens but delivery is unknown, check the original attempt before sending again.'],
  ['任务内根据观测纠偏。验收时，目标、授权、副作用、时限和预算要一起查。跨版本用同批任务比较，找出原因、修改设计，再验证。', 'Use feedback to correct this task. Check the goal, permission, side effects, deadline and budget together. Across versions, compare matched tasks, explain differences, redesign and retest.']
]
</script>

<template>
  <nav class="engineering-atlas" :aria-label="english ? 'Explore agent engineering' : '按问题阅读 Agent 工程'">
    <a v-if="page.relativePath.endsWith('panorama.md')" class="atlas-entry" :href="route('agent-engineering-overview')">
      {{ english ? 'Open the engineering overview' : '从一份没发来的日报，读懂 Agent 工程' }} <span aria-hidden="true">↗</span>
    </a>
    <details v-for="([zh, en, question, prompt, slugs], i) in groups" :key="en">
      <summary>
        <span class="index" aria-hidden="true">0{{ i + 1 }}</span>
        <span><strong>{{ english ? en : zh }}</strong>{{ english ? prompt : question }}</span>
      </summary>
      <p class="atlas-note">{{ notes[i][english ? 1 : 0] }}</p>
      <ul>
        <li class="atlas-practice">
          <a :href="route(meetingPractice[i][0])"><strong>{{ english ? 'In practice' : '应用篇' }}</strong>{{ title(meetingPractice[i][0]) }}</a>
        </li>
        <li v-for="slug in slugs" :key="slug"><a :href="route(slug)">{{ title(slug) }}</a></li>
      </ul>
    </details>
  </nav>
</template>

<style scoped>
.engineering-atlas { margin: 24px 0 30px; border-block: 1px solid var(--vp-c-divider); }
.engineering-atlas .atlas-entry { display: flex; align-items: center; justify-content: space-between; padding: 14px 4px; font-weight: 650; }
.engineering-atlas > * + details { border-top: 1px solid var(--vp-c-divider); }
.engineering-atlas summary { display: grid; align-items: center; grid-template-columns: 2em 1fr 1em; gap: 9px; list-style: none; cursor: pointer; padding: 12px 5px; font-size: 15px; line-height: 1.55; }
.engineering-atlas summary::-webkit-details-marker { display: none; }
.engineering-atlas summary::after { content: '+'; font-size: 21px; color: var(--vp-c-brand-1); }
.engineering-atlas details[open] summary::after { content: '−'; }
.engineering-atlas .index { font-variant-numeric: tabular-nums; color: var(--vp-c-brand-1); font-weight: 650; }
.engineering-atlas summary strong { display: inline-block; min-width: 8em; margin-right: 1em; }
.engineering-atlas details[open] { background: var(--vp-c-bg-soft); }
.engineering-atlas .atlas-note { margin: 0 20px 8px 44px; color: var(--vp-c-text-2); font-size: 15px; line-height: 1.7; }
.engineering-atlas ul { padding: 0 20px 14px 44px; margin: 0; list-style: none; }
.atlas-practice strong { display: inline-block; margin-inline-end: .65em; font-size: .85em; color: var(--vp-c-text-2); }
.engineering-atlas li { margin: 0; line-height: 1.55; }
.engineering-atlas li a { display: block; padding: 8px 0; font-size: 15px; }
.engineering-atlas :is(summary, a):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media(max-width: 680px) {
  .engineering-atlas .atlas-note { margin-left: 14px; }
  .engineering-atlas ul { padding-left: 14px; }
  .engineering-atlas summary strong { display: block; }
  .engineering-atlas summary { align-items: baseline; }
  .engineering-atlas li a { padding-block: 11px; }
}
</style>
