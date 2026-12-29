import { computed, inject, type InjectionKey, type ComputedRef } from 'vue'
import { useData } from 'vitepress'
import { contentUiLocale, uiString } from './ui-locale.mjs'

export const uiLocaleKey: InjectionKey<ComputedRef<string>> = Symbol('fundlix:ui-locale')
export function useUi() {
  const { lang } = useData()
  const uiLocale = inject(uiLocaleKey, computed(() => contentUiLocale(lang?.value)))
  const t = (en: string, zh: string, traditional: string) => uiString(uiLocale.value, en, zh, traditional)
  return { uiLocale, t }
}
