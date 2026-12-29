<script lang="ts" setup>
import { computed, provide, ref, onMounted } from 'vue'
import { useData } from 'vitepress'
import { dataSymbol } from 'vitepress/dist/client/app/data.js'
import { contentUiLocale, validUiLocale, uiLocaleStorageKey } from './ui-locale.mjs'
import { uiLocaleKey } from './use-ui'
import { projectTheme } from './ui-theme.mjs'
const original = useData()
const preference = ref<string | null>(null)
const uiLocale = computed(() => preference.value || contentUiLocale(original.lang.value))
onMounted(() => {
  try { preference.value = validUiLocale(localStorage.getItem(uiLocaleStorageKey)) } catch {}
})
function choose(locale: string) {
  if (!validUiLocale(locale)) return
  preference.value = locale
  try { localStorage.setItem(uiLocaleStorageKey, locale) } catch {}
}
provide(uiLocaleKey, uiLocale)
provide('fundlix:choose-ui', choose)
// VitePress 1.6.4's injected data is scoped to the layout. Only override theme
// presentation; the original site, lang, localeIndex, page, frontmatter and SEO
// remain untouched. In particular localeIndex selects the actual search index.
provide(dataSymbol, { ...original,
  theme: computed(() => projectTheme(original.theme.value, uiLocale.value, original.localeIndex.value))
})
</script>
<template><slot /></template>
