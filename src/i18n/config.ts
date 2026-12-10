// 站点语言清单。
// 默认语言为英文：站点会投放到 LinkedIn 等海外渠道，首次访问优先展示英文。
// 新增语言只需：1) 在 LOCALES 里加一条；2) 新建对应的字典文件；3) 在 dictionaries.ts 注册。

export type Locale = 'en' | 'zh' | 'es' | 'pt' | 'ru' | 'ar' | 'fr'

export interface LocaleMeta {
  code: Locale
  /** 语言自称（下拉里显示的名字，不翻译） */
  native: string
  /** 缩写，窄屏时显示 */
  short: string
  dir: 'ltr' | 'rtl'
  /** <html lang> 取值，影响断行、字体与屏幕阅读器发音 */
  htmlLang: string
}

export const LOCALES: LocaleMeta[] = [
  { code: 'en', native: 'English', short: 'EN', dir: 'ltr', htmlLang: 'en' },
  { code: 'zh', native: '简体中文', short: '中文', dir: 'ltr', htmlLang: 'zh-CN' },
  { code: 'es', native: 'Español', short: 'ES', dir: 'ltr', htmlLang: 'es' },
  { code: 'pt', native: 'Português', short: 'PT', dir: 'ltr', htmlLang: 'pt' },
  { code: 'ru', native: 'Русский', short: 'RU', dir: 'ltr', htmlLang: 'ru' },
  { code: 'ar', native: 'العربية', short: 'AR', dir: 'rtl', htmlLang: 'ar' },
  { code: 'fr', native: 'Français', short: 'FR', dir: 'ltr', htmlLang: 'fr' },
]

export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALE_STORAGE_KEY = 'ktb_locale_v1'

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && LOCALES.some((item) => item.code === value)
}

export function localeMeta(locale: Locale): LocaleMeta {
  return LOCALES.find((item) => item.code === locale) ?? LOCALES[0]
}
