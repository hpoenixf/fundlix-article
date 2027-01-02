<script setup>
import { ref } from 'vue'

const { english } = defineProps({ english: Boolean })
const useRecord = ref(false)
const labels = english
  ? ['Sunday’s export', 'Saturday’s handout log']
  : ['周日导出名单', '周六发号记录']
</script>

<template>
  <section class="bib-check" :aria-label="english ? 'Check a reprint' : '验一张补印的号码布'">
    <strong>{{ english ? 'Which record should we check against?' : '拿哪份记录验收？' }}</strong>
    <div class="choices">
      <button v-for="(label, i) in labels" :key="label" type="button"
        :aria-pressed="useRecord === (i === 1)" @click="useRecord = i === 1">{{ label }}</button>
    </div>
    <div class="comparison">
      <div>{{ english ? 'Li Xiang’s reprint' : '李响的补印结果' }}<b>003</b></div>
      <div>{{ english ? 'Expected number' : '验收时用的标准答案' }}<b>{{ useRecord ? '002' : '003' }}</b></div>
    </div>
    <p aria-live="polite">
      <template v-if="useRecord">{{ english ? 'Fail. Li Xiang received 002 on Saturday. Wang Ning has 003.' : '不通过。李响昨晚领的是 002。003 在王宁手里。' }}</template>
      <template v-else>{{ english ? 'Pass. The printer and the test both used row 3 of the same export.' : '通过。打印和验收用的都是今天这张表的第三行。' }}</template>
    </p>
  </section>
</template>

<style scoped>
.bib-check { margin: 1.5em 0; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.choices, .comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 14px; text-align: center; font-size: 14px; line-height: 1.5; }
.choices button { border: 1px solid var(--vp-c-divider); border-radius: 6px; padding: 8px 5px; font: inherit; color: inherit; cursor: pointer; }
.choices button[aria-pressed=true] { color: white; background: #09665b; }
.choices button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.comparison div { display: flex; flex-direction: column; justify-content: space-between; }
.comparison b { display: block; font: bold 26px/1.6 monospace; }
.bib-check p { margin: 10px 0 0; font-size: 15px; line-height: 1.65; border-top: 1px solid var(--vp-c-divider); padding-top: 10px; }
</style>
