// UI preferences are not page locale, route locale, search index or document metadata.
export const uiLocales = Object.freeze(['zh', 'zh-Hant', 'en'])
export const uiLocaleStorageKey = 'fundlix:ui-locale'
export const validUiLocale = value => uiLocales.includes(value) ? value : null
export const contentUiLocale = language => language?.startsWith('en') ? 'en' : 'zh'
export const uiString = (locale, en, zh, traditional) => locale === 'en' ? en : locale === 'zh-Hant' ? traditional : zh
