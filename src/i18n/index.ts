import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { localeMeta, type Locale } from './config'
import { getLocale, setLocale, subscribe, translate } from './store'

export type { Locale } from './config'
export { LOCALES, DEFAULT_LOCALE, LOCALE_STORAGE_KEY, isLocale, localeMeta } from './config'
export { getLocale, setLocale, subscribe, translate } from './store'

export interface I18n {
  locale: Locale
  dir: 'ltr' | 'rtl'
  setLocale: (next: Locale) => void
  t: (key: string, vars?: Record<string, string | number>) => string
}

/**
 * 组件里取文案的统一入口。
 * 调用它会订阅语言变化，切换语言后当前组件自动重渲染。
 */
export function useI18n(): I18n {
  const locale = useSyncExternalStore(subscribe, getLocale, getLocale)

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale],
  )

  return useMemo(
    () => ({ locale, dir: localeMeta(locale).dir, setLocale, t }),
    [locale, t],
  )
}
