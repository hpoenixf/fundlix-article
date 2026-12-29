// Literal UI dictionaries. Never traverse or convert article content or titles.
import labels from './ui-labels.json' with { type: 'json' }
import { uiString } from './ui-locale.mjs'
const map = new Map(labels.flatMap(row => row.map(label => [label,row])))
export function uiLabel(locale, label) {
  const row = map.get(label)
  return row ? uiString(locale,...row) : label
}
const localize = (entries, locale) => entries?.map(entry => ({
  ...entry,
  // Link texts on article routes are real article titles, not translated UI.
  text: /(?:^|\/)articles\//.test(entry.link || '') ? entry.text : uiLabel(locale,entry.text),
  ...(entry.items ? { items: localize(entry.items, locale) } : {})
}))
export function projectTheme(theme, locale, index) {
  const t = (en,zh,hant) => uiString(locale,en,zh,hant)
  const button = t('Search articles','搜索文章','搜尋文章')
  const translations = {
    button: { buttonText:button, buttonAriaLabel:button },
    modal: {
      displayDetails:t('Display detailed list','展开结果','展開結果'),
      resetButtonTitle:t('Reset search','清除查询','清除查詢'),
      backButtonTitle:t('Close search','关闭搜索','關閉搜尋'),
      noResultsText:t('No results for','没有找到相关内容','找不到相關內容'),
      footer:{
        selectText:t('to select','选择','選擇'),navigateText:t('to navigate','导航','導覽'),closeText:t('to close','关闭','關閉'),
        selectKeyAriaLabel:t('enter','回车键','Enter 鍵'),navigateUpKeyAriaLabel:t('up arrow','向上箭头','向上箭頭'),navigateDownKeyAriaLabel:t('down arrow','向下箭头','向下箭頭'),closeKeyAriaLabel:t('escape','退出键','Esc 鍵')
      }
    }
  }
  const options = theme.search?.options || {}
  const sidebar = Array.isArray(theme.sidebar) ? localize(theme.sidebar,locale) : Object.fromEntries(Object.entries(theme.sidebar || {}).map(([route,entries])=>[route, localize(Array.isArray(entries)?entries:entries.items,locale)]))
  return {...theme, nav:localize(theme.nav,locale),sidebar,
    outline:{...(typeof theme.outline==='object'?theme.outline:{}),label:t('On this page','本页目录','本頁目錄')},
    docFooter:{...theme.docFooter,prev:t('Previous','上一篇','上一篇'),next:t('Next','下一篇','下一篇')},
    lastUpdated:{...theme.lastUpdated,text:t('Last updated','最近修订','最近修訂')},
    returnToTopLabel:t('Back to top','返回顶部','返回頂部'),
    sidebarMenuLabel:t('Menu','目录','目錄'),
    darkModeSwitchLabel:t('Toggle appearance','切换外观','切換外觀'),
    lightModeSwitchTitle:t('Switch to light theme','切换浅色主题','切換淺色主題'),
    darkModeSwitchTitle:t('Switch to dark theme','切换深色主题','切換深色主題'),
    skipToContentLabel:t('Skip to content','跳到正文','跳至正文'),
    editLink: theme.editLink && {...theme.editLink,text:t('Improve this page on GitHub','在 GitHub 改进此页','在 GitHub 改善此頁')},
    search:theme.search?.provider==='local' ? {...theme.search,options:{...options,locales:{...options.locales,[index]:{...options.locales?.[index],translations}}}}:theme.search
  }
}
