<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const t = (zh: string, en: string) => lang.value.startsWith('en') ? en : zh
const reordered = ref(false)
const earlier = ref(false)
const rows = computed(() => {
  const lin = {
    id: 'A',
    task: t('小林 · 交两版首页草图', 'Lin · Deliver two homepage sketches'),
    date: earlier.value ? t('周四下班前', 'Thursday, close of business') : t('周五下班前', 'Friday, close of business'),
    status: earlier.value ? t('有改动', 'Changed') : t('已确认', 'Approved')
  }
  const zhou = {
    id: 'B',
    task: t('小周 · 问法务周四能否看完文案', 'Zhou · Ask Legal about a Thursday review'),
    date: t('未定截止日', 'No deadline agreed'),
    status: t('未选', 'Unchecked')
  }
  return reordered.value ? [zhou, lin] : [lin, zhou]
})
</script>

<template>
  <section class="meeting-approval" :aria-label="t('模拟确认后的改动', 'Simulate edits after approval')">
    <div class="original">{{ t('原确认 · 小林，周五下班前交两版首页草图', 'Approved · Lin, two homepage sketches by close of business Friday') }}</div>
    <div class="actions">
      <button type="button" :aria-pressed="reordered" @click="reordered = !reordered">
        <span aria-hidden="true">{{ reordered ? '✓' : '⇅' }}</span> {{ t('交换两行', 'Swap rows') }}
      </button>
      <button type="button" :aria-pressed="earlier" @click="earlier = !earlier">
        <span aria-hidden="true">{{ earlier ? '✓' : '−1' }}</span> {{ t('提前一天', 'Due a day earlier') }}
      </button>
    </div>
    <ol>
      <li v-for="(row, index) in rows" :key="row.id">
        <span class="number">{{ index + 1 }}</span>
        <span>{{ row.task }}<small>{{ row.date }}</small></span>
        <strong :class="{ changed: row.id === 'A' && earlier }">{{ row.status }}</strong>
      </li>
    </ol>
    <div class="decision" :class="{ changed: earlier }" aria-live="polite" aria-atomic="true">
      <strong>{{ earlier ? t('先不建卡', 'Hold the write') : t('可建 1 张', 'One card eligible') }}</strong>
      <span v-if="earlier">{{ t('周五改成了周四。先给主持人看改动，小周那行仍然不建。', 'Friday became Thursday. Show the chair the change. Leave Zhou’s item alone.') }}</span>
      <span v-else-if="reordered">{{ t('小林移到了第二行，任务和日期没变。只建第二行。', 'Lin is now second. The task and date still match. Create only row two.') }}</span>
      <span v-else>{{ t('只建第一行，负责人是小林。', 'Only the first row, assigned to Lin.') }}</span>
    </div>
    <small>{{ t('本页模拟，假设权限仍有效。再点一次可撤回改动。', 'Local exercise with unchanged permissions. Select an option again to undo it.') }}</small>
  </section>
</template>

<style scoped>
.meeting-approval { margin: 1.4rem 0; padding: 16px; background: var(--vp-c-bg-soft); border: 1px solid var(--vp-c-divider); border-radius: 12px; font-size: 15px; line-height: 1.6; }
.original { font-weight: 650; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin-block: 14px; }
.actions button { padding: 7px 13px; min-height: 44px; border-radius: 7px; font-size: 14px; font-weight: 600; border: 1px solid var(--vp-c-brand-1); background: var(--vp-c-bg); color: var(--vp-c-brand-1); }
.actions button[aria-pressed="true"] { background: var(--vp-c-brand-1); color: var(--vp-c-bg); }
.actions button:focus-visible { outline: 3px solid var(--vp-c-brand-1); outline-offset: 3px; }
.meeting-approval ol { margin: 0; padding: 0; list-style: none; }
.meeting-approval li { display: grid; grid-template-columns: 1em 1fr auto; gap: .5em; padding: 10px 0; border-top: 1px solid var(--vp-c-divider); align-items: baseline; margin: 0; }
.meeting-approval small, .number { display: block; color: var(--vp-c-text-2); font-size: 13px; }
.meeting-approval li strong { font-size: 13px; color: var(--vp-c-text-2); }
.meeting-approval .decision { display: grid; gap: 3px; background: var(--vp-c-bg); padding: 10px 13px; margin: 6px 0 10px; border-left: 3px solid var(--vp-c-brand-1); }
.meeting-approval .decision strong { color: var(--vp-c-brand-1); }
.meeting-approval .decision.changed { border-color: var(--vp-c-warning-1); }
.meeting-approval li .changed, .meeting-approval .decision.changed strong { color: var(--vp-c-warning-1); }
@media print { .actions { display: none; } .meeting-approval { break-inside: avoid; } }
</style>
