<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
const { lang } = useData()
const t = (zh: string, en: string) => lang.value.startsWith('en') ? en : zh
// A fixed teaching case. No clock, account, model or delivery service is used.
const delay = ref(90)
const tokens = ref(800)
const available = ref(true)
const deadline = 120
const reserve = 40
const limit = deadline - reserve
const canRead = computed(() => available.value && tokens.value >= 600)
const wait = computed(() => canRead.value ? Math.min(delay.value, limit) : 0)
function clock(seconds: number) {
  const stamp = 7 * 3600 + 58 * 60 + seconds
  return [Math.floor(stamp / 3600), Math.floor(stamp / 60) % 60, stamp % 60]
    .map(n => String(n).padStart(2, '0')).join(':')
}
const policy = computed(() => {
  if (!available.value) return t('调用已用完，直接用模板告知缺口。', 'No calls remain. Use the fallback notice now.')
  if (tokens.value < 600) return t('附件放不下，直接用模板告知缺口。', 'The attachment will not fit. Use the fallback notice now.')
  return delay.value <= limit
    ? t('及时查到新增要求，按差异填好通知。', 'The change is known in time. Fill the notice with the new requirement.')
    : t('到点停止等候，告知用户附件尚未查完。', 'The cutoff arrives first. Tell the user the attachment is still unverified.')
})
</script>

<template>
  <details class="attachment-window">
    <summary>{{ t('动手试试，最后一次调用还用得上吗？', 'Try it. Can we still use the last call?') }}</summary>
    <div class="window-body">
      <p>{{ t('假设附件里确有新要求。读完并找出差异要一次调用，输入需 600 个 Token。两种通知都用模板，整理和提交共需 40 秒。截止时间为 08:00:00，含这一秒。', 'Assume a requirement changed. Finding it takes one call and 600 input tokens. Either template takes 40 seconds to prepare and submit. Submission by 08:00:00 counts, including that instant.') }}</p>
      <label>{{ t('查明变化用时', 'Time to verify') }} <b>{{ delay }} {{ t('秒', 's') }}</b>
        <input type="range" min="10" max="180" step="10" v-model.number="delay">
      </label>
      <label>{{ t('剩余输入额度', 'Input tokens left') }} <b>{{ tokens }} Token{{ t('', 's') }}</b>
        <input type="range" min="0" max="1200" step="100" v-model.number="tokens">
      </label>
      <label class="last-call"><input type="checkbox" v-model="available"> {{ t('还剩一次模型调用', 'One model call remains') }}</label>
      <div class="rail" aria-hidden="true">
        <span :style="{width: (wait / deadline * 100) + '%'}"></span>
        <span :style="{width: (reserve / deadline * 100) + '%'}"></span>
      </div>
      <div class="ticks" aria-hidden="true"><span>07:58</span><span>08:00</span></div>
      <div class="readout" aria-live="polite" aria-atomic="true">
        <strong>{{ t('取证', 'Checking') }} {{ wait }} s　{{ t('整理与提交', 'Preparing and submitting') }} {{ reserve }} s</strong>
        <p>{{ policy }} {{ t('按此假设，', 'Under these assumptions, submit at ') }}{{ clock(wait + reserve) }}{{ t(' 提交。', '.') }}</p>
        <p v-if="canRead && delay > limit">{{ t('如果必须等到读完才整理，提交会推迟到 ', 'Waiting for the result first would push submission to ') }}{{ clock(delay + reserve) }}{{ t('，超过期限 ', ', late by ') }}{{ delay - limit }} {{ t('秒。', 'seconds.') }}</p>
        <p v-else-if="!canRead">{{ t('再多给一分钟，能补上这个缺口吗？', 'Would an extra minute fix this shortage?') }}</p>
      </div>
      <small>{{ t('教学推演，只算到提交。渠道是否送达、用户是否读到，另查回执。', 'Illustration through submission only. Delivery and reading require separate evidence.') }}</small>
    </div>
  </details>
</template>

<style scoped>
.attachment-window { margin: 22px 0; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-soft); border-radius: 12px; }
.attachment-window summary { cursor: pointer; padding: 14px 18px; font-weight: 650; color: var(--vp-c-brand-1); }
.attachment-window summary:focus-visible, .attachment-window input:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.window-body { padding: 0 18px 18px; font-size: 15px; font-variant-numeric: tabular-nums; }
.window-body p { margin: 0 0 12px; line-height: 1.7; }
.window-body label, .ticks { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 2px 8px; }
.window-body input { accent-color: var(--vp-c-brand-1); cursor: pointer; }
.window-body input[type=range] { width: 100%; height: 32px; }
.window-body .last-call { justify-content: flex-start; cursor: pointer; min-height: 42px; }
.rail { height: 16px; border-radius: 5px; display: flex; overflow: hidden; background: var(--vp-c-divider); }
.rail span { background: #2770ba; }
.rail span + span { background: #c77728; }
.ticks, .window-body small { color: var(--vp-c-text-2); font-size: 13px; }
.readout { margin: 8px 0; border-radius: 8px; padding: 12px; background: var(--vp-c-bg); }
.readout p { margin: 5px 0 0; }
</style>
