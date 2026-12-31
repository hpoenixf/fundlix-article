<script lang="ts" setup>
import { inject } from 'vue'
import { useUi } from './use-ui'
import { uiLocales } from './ui-locale.mjs'
const { uiLocale, t } = useUi()
const choose = inject<(locale: string) => void>('fundlix:choose-ui', () => {})
const names = { zh: '简体中文', 'zh-Hant': '繁體中文', en: 'English' }
</script>
<template>
  <label class="ui-locale-control" :lang="uiLocale === 'zh' ? 'zh-CN' : uiLocale">
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" width="16" height="16" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
    <select :value="uiLocale" :aria-label="t('Interface language','界面语言','介面語言')" @change="choose(($event.target as HTMLSelectElement).value)">
      <option v-for="locale in uiLocales" :key="locale" :lang="locale === 'zh' ? 'zh-CN' : locale" :value="locale">{{ names[locale] }}</option>
    </select>
    <svg class="locale-chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m4 6 4 4 4-4"/></svg>
  </label>
</template>
<style scoped>
.ui-locale-control { display:flex; align-items:center; gap:4px; border-inline-start:1px solid var(--vp-c-divider); padding-inline-start:8px; margin-inline:4px; }
select { min-height:44px; min-width:44px; max-width:110px; appearance:none; font-size:13px; color:var(--vp-c-text-1); background:var(--vp-c-bg); cursor:pointer; }
.locale-chevron { flex: 0 0 14px; pointer-events: none; }
select:focus-visible { outline:2px solid var(--vp-c-brand-1); outline-offset:2px; }
@media(max-width:400px){.ui-locale-control{padding-inline-start:3px;margin-inline:2px}.ui-locale-control svg{display:none}.locale-chevron{display:none}select{max-width:96px}}
</style>
