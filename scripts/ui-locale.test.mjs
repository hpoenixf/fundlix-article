import test from 'node:test'
import assert from 'node:assert/strict'
import { projectTheme, uiLabel } from '../.vitepress/theme/ui-theme.mjs'
import { uiLocales, validUiLocale, contentUiLocale } from '../.vitepress/theme/ui-locale.mjs'
test('three interface preferences are independent from the two real search indexes', () => {
  assert.deepEqual(uiLocales,['zh','zh-Hant','en'])
  assert.equal(validUiLocale('fr'),null)
  assert.equal(contentUiLocale('en-US'),'en')
  const base = { nav:[{text:'全部文章',link:'/catalog'}], sidebar:{'/':[{text:'模块维度',items:[{text:'深层文章原文',link:'/articles/real'}]}]},search:{provider:'local',options:{locales:{root:{other:'fixed'},en:{other:'fixed'}}}} }
  for(const locale of uiLocales) for(const index of ['root','en']){
    const before=structuredClone(base), theme=projectTheme(base,locale,index)
    assert.deepEqual(base,before)
    assert.equal(theme.nav[0].link,'/catalog')
    assert.equal(theme.sidebar['/'][0].items[0].text,'深层文章原文')
    assert.equal(theme.search.options.locales[index].other,'fixed')
    assert.equal(theme.search.options.locales[index].translations.button.buttonText,locale==='zh-Hant'?'搜尋文章':locale==='en'?'Search articles':'搜索文章')
    assert.deepEqual(Object.keys(theme.search.options.locales).sort(),['en','root'])
  }
  assert.equal(uiLabel('zh-Hant','模块维度'),'模組維度')
})

import { readFileSync } from 'node:fs'
test('native page, home and doc layout slots each own exactly one real edition switch', () => {
  const theme=readFileSync(new URL('../.vitepress/theme/index.ts', import.meta.url),'utf8')
  assert.match(theme, /'page-top':.*h\(LanguagePreference\)/)
  assert.match(theme, /'home-hero-info-after':.*h\(LanguagePreference\)/)
  assert.match(theme, /'doc-before':.*h\(LanguagePreference\)/)
  assert.doesNotMatch(theme, /'nav-bar-content-after':.*LanguagePreference/)
})


test('language selection uses a font-independent decorative chevron and keeps the native select', () => {
  const source = readFileSync(new URL('../.vitepress/theme/UiLocaleSelect.vue', import.meta.url), 'utf8')
  assert.match(source, /<svg class="locale-chevron"[^>]*aria-hidden="true"[^>]*focusable="false"/)
  assert.ok(!source.includes('⌄'))
  assert.match(source, /<select[^>]*:aria-label=/)
  assert.match(source, /v-for="locale in uiLocales"/)
})
