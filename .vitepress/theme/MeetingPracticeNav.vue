<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { meetingPractice } from '../../book.mjs'
import { englishTitles } from '../../book.en.mjs'

const { lang, page } = useData()
const en = computed(() => lang.value.startsWith('en'))
const route = (slug: string) => withBase((en.value ? '/en/' : '/') + slug)
const topics = [
  ['根本难题', 'Challenges'], ['理论视角', 'Theory'], ['架构原则', 'Principles'],
  ['工程架构', 'Architecture'], ['跨环节能力', 'Capabilities'], ['检验与演进', 'Evaluation']
]
const steps = computed(() => meetingPractice.map(([slug, title]: string[], i: number) => ({
  topic: topics[i][en.value ? 1 : 0],
  slug,
  title: en.value ? englishTitles[slug] : title,
  href: route('articles/' + slug)
})))
const current = computed(() => steps.value.findIndex(step => page.value.relativePath.endsWith('/' + step.slug + '.md')))
const next = computed(() => steps.value[current.value + 1])
const worksheet = computed(() => withBase('/visuals/' + (en.value ? 'en/' : '') + 'agent-meeting-brief/review.html'))
</script>

<template>
  <nav id="practice" class="meeting-nav" :aria-label="en ? 'Architecture in practice' : '架构原则应用篇'">
    <details :key="page.relativePath">
      <summary>
        {{ en ? 'In practice · From meeting to task board' : '应用篇 · 从会议到待办' }}
        <span>{{ current >= 0 ? steps[current].topic + ' · ' + (current + 1) + ' / ' + steps.length : (en ? 'Six short cases' : '六篇短文') }}</span>
      </summary>
      <ol>
        <li v-for="(step, i) in steps" :key="step.slug">
          <span v-if="current === i" aria-current="page"><small>{{ step.topic }}</small>{{ step.title }}</span>
          <a v-else :href="step.href"><small>{{ step.topic }}</small>{{ step.title }}</a>
        </li>
      </ol>
    </details>
    <a v-if="next" class="meeting-next" :href="next.href">
      <span>{{ current < 0 ? (en ? 'Start here' : '从这里开始') : (en ? 'Next' : '下一篇') }}</span>
      {{ next.title }} <span aria-hidden="true">→</span>
    </a>
    <a v-else class="meeting-next" :href="route('principles')">{{ en ? 'Return to the eight principles' : '回到八条架构原则' }} →</a>
    <a class="sheet" :href="worksheet" target="_blank" rel="noopener">{{ en ? 'Fill in a one-page design review' : '拿自己的项目填一页评审单' }} ↗</a>
  </nav>
</template>

<style scoped>
.meeting-nav { margin: 22px 0; padding: 12px 16px; border-left: 3px solid var(--vp-c-brand-1); background: var(--vp-c-bg-soft); font-size: 15px; line-height: 1.55; scroll-margin-top: 100px; }
.meeting-nav summary { padding-block: 6px; cursor: pointer; font-weight: 650; }
.meeting-nav summary span, .meeting-next span:first-child { display: inline-block; color: var(--vp-c-text-2); font-size: 13px; font-weight: 500; margin-inline: .5em; }
.meeting-nav ol { margin: 8px 0 14px; padding-inline-start: 1.6em; }
.meeting-nav li { margin: 0; }
.meeting-nav li small { color: var(--vp-c-text-2); font-weight: 500; }
.meeting-nav li::marker { color: var(--vp-c-text-2); }
.meeting-nav li > * { display: grid; grid-template-columns: 5em minmax(0, 1fr); gap: .45em; align-items: baseline; padding-block: 7px; line-height: 1.55; }
.meeting-nav [aria-current] { font-weight: bold; }
.meeting-nav > a { display: block; padding-block: 6px; }
.meeting-nav .meeting-next span:first-child { margin-left: 0; }
.meeting-nav .sheet { font-size: 14px; }
.meeting-nav :is(summary,a):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (pointer:coarse) { .meeting-nav :is(a, summary) { box-sizing: border-box; min-height: 44px; padding-block: 11px; } }
@media print { .meeting-nav { display: none; } }
</style>
