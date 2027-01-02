<script setup>
import { ref } from 'vue'

const { english } = defineProps({ english: Boolean })
const stage = ref(0)
const runners = english ? ['An Ran', 'Chen Chen', 'Li Xiang', 'Wang Ning'] : ['安然', '陈晨', '李响', '王宁']
const stages = english ? ['Saturday', 'Late entry', 'Keep bibs'] : ['周六发号', '周日补报', '保留原号']
const numbers = [[0, 1, 2, 3], [1, 2, 3, 4], [4, 1, 2, 3]]
const notes = english ? [
  'Three runners have picked up their bibs. An Ran has yet to register.',
  'The new list gives 003 to Li Xiang. Wang Ning still has the original 003.',
  'An Ran is first on the list with 004. Li Xiang gets a reprint of 002. Wang Ning keeps 003.'
] : [
  '三名跑者各领一张号码布。安然还没报名。',
  '新表里的 003 是李响，昨天的 003 还在王宁手里。给李响补印就会撞号。',
  '安然仍排在第一行，号码是 004。李响补印 002，王宁继续用 003。'
]
const bib = n => n ? String(n).padStart(3, '0') : '—'
</script>

<template>
  <section class="bibs">
    <strong>{{ english ? 'What happens when one more runner signs up?' : '补报一个人，谁的号码变了？' }}</strong>
    <div class="row">
      <button v-for="(label, i) in stages" :key="i" type="button" :aria-pressed="stage === i" @click="stage = i">{{ label }}</button>
    </div>
    <div class="row">
      <div v-for="(runner, i) in runners" :key="runner" :class="{ changed: stage === 1 && i > 0 }">
        {{ runner }}
        <b>{{ bib(numbers[stage][i]) }}</b>
        <small>{{ i ? (english ? 'Sat ' : '昨晚 ') + bib(i) : (english ? 'Late entry' : '补报名') }}</small>
      </div>
    </div>
    <p aria-live="polite">{{ notes[stage] }}</p>
  </section>
</template>

<style scoped>
.bibs { padding: 14px; border-radius: 12px; background: var(--vp-c-bg-soft); }
.row { display: flex; gap: 5px; margin-top: 14px; }
.row > * { flex: 1; min-width: 0; border: 1px solid var(--vp-c-divider); border-radius: 6px; text-align: center; padding: 8px 1px; font-size: 14px; line-height: 1.55; overflow-wrap: anywhere; }
button[aria-pressed=true] { color: #fff; background: #09665b; }
button:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.row b { display: block; font: bold 21px/1.6 monospace; }
.row .changed { border-color: #c67a26; background: var(--vp-c-warning-soft); }
.bibs p { margin: 12px 0 0; font-size: 15px; }
</style>
