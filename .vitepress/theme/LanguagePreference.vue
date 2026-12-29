<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { englishArticleSlugs, historicalEnglishArticleSlugs } from '../../book.en.mjs'
import { isEnglishSitePath, localizedSitePath, sharedEnglishCatalogPath } from '../../language-routing.mjs'

type Language = 'zh' | 'en'
const route = useRoute()
import { useUi } from './use-ui'
const { t, uiLocale } = useUi()
const selected = ref<Language>(useData().lang.value.startsWith('en') ? 'en' : 'zh')
const unavailable = ref(false)
const sharedCatalog = ref<string | null>(null)
const englishButton = ref<HTMLButtonElement | null>(null)
// The old saved reading preference must not redirect an explicit content URL.

function relativePath() {
  const base = withBase('/')
  const raw = decodeURI(window.location.pathname)
  const clean = raw.startsWith(base) ? raw.slice(base.length) : raw.replace(/^\//, '')
  return clean.replace(/\/$/, '').replace(/\.html$/, '')
}
function urlFor(lang: Language): string | null {
  const path = localizedSitePath(relativePath(), lang, [...englishArticleSlugs, ...historicalEnglishArticleSlugs])
  if (!path) return null
  // Shareable catalogue state and Fundlix guide bookmarks retain the non-language
  // query during a language choice or a legacy/saved-language redirect.
  const params = new URLSearchParams(window.location.search)
  params.delete('lang')
  const search = /\/(?:catalog|fundlix)$/.test(path) && params.size ? '?' + params.toString() : ''
  return withBase(path) + search + window.location.hash
}
function save(value: Language) {
  selected.value = value
}
function updateUnavailable(language: Language, target: string | null) {
  unavailable.value = language === 'en' && !target
  sharedCatalog.value = unavailable.value ? sharedEnglishCatalogPath(relativePath()) : null
}
function sync() {
  const params = new URLSearchParams(window.location.search)
  const explicit = params.get('lang')
  const queryLanguage = explicit === 'en' ? 'en' : explicit === 'zh' || explicit === 'zh-CN' ? 'zh' : null
  const path = relativePath()
  // Explicitly published English paths, including sibling downloads, win over an old saved preference.
  const englishPath = isEnglishSitePath(path)
  const language: Language = queryLanguage || (englishPath ? 'en' : 'zh')
  save(language)
  const target = urlFor(language)
  updateUnavailable(language, target)
  const differentPath = target && window.location.pathname !== new URL(target, window.location.href).pathname
  if (target && differentPath && queryLanguage) {
    window.location.replace(target)
    return
  }
  if (queryLanguage) {
    params.delete('lang')
    const rest = params.toString()
    const clean = window.location.pathname + (rest ? '?' + rest : '') + window.location.hash
    window.history.replaceState(window.history.state, '', clean)
  }
}
function choose(value: Language) {
  const target = urlFor(value)
  updateUnavailable(value, target)
  if (target) { save(value); window.location.assign(target) }
}
function dismissSharedCatalog() {
  if (!sharedCatalog.value) return
  sharedCatalog.value = null
  unavailable.value = false
  englishButton.value?.focus({ preventScroll: true })
}
function dismissOnEscape(event: KeyboardEvent) {
  if (!sharedCatalog.value) return
  event.preventDefault()
  event.stopPropagation()
  dismissSharedCatalog()
}
onMounted(sync)
watch(() => route.path, () => { if (typeof window !== 'undefined') sync() })
</script>

<template>
  <div class="language-pref" :lang="uiLocale === 'zh' ? 'zh-CN' : uiLocale" :aria-label="t('Article edition','正文语言','正文語言')" @keydown.esc="dismissOnEscape">
    <span class="edition-label">{{ t('Edition','正文','正文') }}</span>
    <button type="button" :class="{ active: selected === 'zh' }" lang="zh-CN" @click="choose('zh')" :aria-pressed="selected === 'zh'">简体中文</button>
    <span aria-hidden="true">/</span>
    <button ref="englishButton" type="button" :class="{ active: selected === 'en' }" lang="en" @click="choose('en')" :aria-pressed="selected === 'en'" :aria-describedby="sharedCatalog ? 'language-shared-status' : undefined">English</button>
    <div v-if="sharedCatalog" class="language-shared-fallback">
      <span id="language-shared-status" role="status">{{ t('No separate English page.','此页没有独立英文版。','此頁沒有獨立英文版。') }}</span>
      <a :href="withBase(sharedCatalog)">{{ t('English catalog →','英文目录 →','英文目錄 →') }}</a>
      <button type="button" class="language-shared-dismiss" :aria-label="t('Dismiss English page notice','关闭提示','關閉提示')" @click="dismissSharedCatalog">×</button>
    </div>
    <span v-else-if="unavailable" class="language-unavailable" role="status" :title="t('Full English translation not published; showing the Chinese original','暂无英文版，正在阅读中文原文','暫無英文版，正在閱讀中文原文')">{{ t('Chinese original','中文原文','中文原文') }}</span>
  </div>
</template>
