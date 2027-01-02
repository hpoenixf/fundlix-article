<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { useUi } from './use-ui'

const { t } = useUi()
const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const article = (path: string) => withBase(`${english.value ? '/en' : ''}${path}`)
// The product series has one canonical directory on the independent product
// site. Keep its article inventory there rather than copying it into Notes.
const product = computed(() => `https://fundlix.net/${english.value ? '' : 'zh-CN/'}learn/`)
</script>

<template>
  <section class="home-series" aria-labelledby="home-series-heading">
    <h2 id="home-series-heading">{{ t('Read a series', '专题系列', '專題系列') }}</h2>
    <p class="series-intro">{{ t('Two distinct paths through engineering principles and everyday financial questions.', '两条独立阅读主线：深入理解 Agent 架构，或从真实生活问题学习金融与产品。', '兩條獨立閱讀主線：深入理解 Agent 架構，或從真實生活問題學習金融與產品。') }}</p>
    <div class="series-grid">
      <article class="series-card" aria-labelledby="architecture-series-heading">
        <div class="series-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>
          <h3 id="architecture-series-heading">{{ t('Agent architecture series', 'Agent 架构设计系列', 'Agent 架構設計系列') }}</h3>
        </div>
        <p>{{ t('Explore three challenges, four perspectives and eight principles. Test the outcome and the change.', '从三大难题、四种理论视角读到八条原则，再检验用户结果和改动收益。', '從三大難題、四種理論視角讀到八條原則，再檢驗使用者結果和改動收益。') }}</p>
        <ul>
          <li><a :href="article('/articles/agent-engineering-overview')">{{ t('Agent engineering overview and map', 'Agent 工程总论与全景图', 'Agent 工程總論與全景圖') }}</a></li>
          <li><a :href="article('/articles/agent-architecture-uncertainty-and-complexity')">{{ t('Three challenges in agent architecture', '不确定性、资源有限性与复杂性', '不確定性、資源有限性與複雜性') }}</a></li>
          <li><a :href="article('/articles/what-engineers-add-to-capable-models')">{{ t('The value of Agent engineering', '大模型已经这么聪明了，我们还要做什么？', '大模型已經這麼聰明了，我們還要做什麼？') }}</a></li>
        </ul>
        <a class="series-action" :href="article('/principles')">{{ t('Explore the eight principles and complete series', '进入八条原则与完整系列', '進入八條原則與完整系列') }} <span aria-hidden="true">→</span></a>
      </article>
      <article class="series-card" aria-labelledby="product-series-heading">
        <div class="series-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V2M2 22h20"/></svg>
          <h3 id="product-series-heading">{{ t('Fundlix product series', 'Fundlix 产品系列', 'Fundlix 產品系列') }}</h3>
        </div>
        <p>{{ t('Financial literacy, wealth and life planning, and reliable personal financial records with Agent and Pass.', '结合 Agent 和 Pass，读懂金融计算、家庭财富规划，以及个人财务资料管理。', '結合 Agent 和 Pass，讀懂金融計算、家庭財富規劃，以及個人財務資料管理。') }}</p>
        <ul>
          <li><a :href="product + '#finance'">{{ t('Finance and calculations', '金融知识与计算', '金融知識與計算') }}</a></li>
          <li><a :href="product + '#wealth-life'">{{ t('Wealth and life', '财富与人生', '財富與人生') }}</a></li>
          <li><a :href="product + '#financial-records'">{{ t('Pass: financial records and safety', 'Pass：财务资料与安全', 'Pass：財務資料與安全') }}</a></li>
        </ul>
        <a class="series-action" :href="product">{{ t('Explore all product articles', '进入完整产品文章系列', '進入完整產品文章系列') }} <span aria-hidden="true">→</span></a>
      </article>
    </div>
  </section>
</template>

<style scoped>
.home-series{margin:0 0 32px}.home-series h2{margin:0;border:0;padding:0}.series-intro{margin:6px 0 16px;color:var(--vp-c-text-2);font-size:14px;line-height:1.6}.series-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.series-card{min-width:0;display:flex;flex-direction:column;padding:18px;border:1px solid var(--vp-c-divider);border-radius:12px;background:var(--vp-c-bg-soft)}.series-title{display:flex;align-items:center;gap:10px}.series-title svg{width:26px;height:26px;flex:none;color:var(--vp-c-brand-1)}.series-title h3{margin:0;font-size:19px;line-height:1.45}.series-card p{margin:12px 0 8px;font-size:14px;line-height:1.65;color:var(--vp-c-text-2)}.series-card ul{list-style:none;margin:0 0 14px;padding:0}.series-card li{margin:0}.series-card li a{display:inline-flex;align-items:center;min-height:44px;line-height:1.5;font-size:14px;text-decoration:none}.series-card li a:hover{text-decoration:underline}.series-action{display:flex;justify-content:space-between;gap:12px;align-items:center;min-height:44px;margin-top:auto;padding-top:10px;border-top:1px solid var(--vp-c-divider);font-weight:600;font-size:15px;line-height:1.5;text-decoration:none}.series-action span{flex:none}.series-card a:focus-visible{outline:2px solid var(--vp-c-brand-1);outline-offset:3px}@media(max-width:640px){.series-grid{grid-template-columns:minmax(0,1fr)}.series-card{padding:16px}}
</style>
