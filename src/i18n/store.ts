// 语言状态放在一个极小的外部 store 里，而不是 React Context。
// 原因：营销页 / 工作台 / 导出模块都会用到文案，用 store + useSyncExternalStore
// 可以避免每个入口都要包一层 Provider，也方便在非组件代码里直接取当前语言。
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, isLocale, localeMeta, type Locale } from './config'
import { dictionaries } from './dictionaries'

let current: Locale = detectInitialLocale()
const listeners = new Set<() => void>()

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE
  // 1) 分享链接优先：?lang=zh 可以直接把中文版发给中文客户
  try {
    const fromQuery = new URLSearchParams(window.location.search).get('lang')
    if (isLocale(fromQuery)) {
      // 记下来，避免站内跳转（会丢掉 query）后又跳回英文
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, fromQuery)
      } catch {
        /* 存不下也不影响本次会话 */
      }
      return fromQuery
    }
  } catch {
    /* URL 不可用时忽略 */
  }
  // 2) 用户上次的选择
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    /* 隐私模式下 localStorage 可能抛错 */
  }
  // 3) 默认英文（站点主要面向海外访客）
  return DEFAULT_LOCALE
}

export function getLocale(): Locale {
  return current
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setLocale(next: Locale, options: { persist?: boolean } = {}): void {
  if (!isLocale(next)) return
  const { persist = true } = options
  if (next === current) {
    applyDocumentLocale(next)
    return
  }
  current = next
  if (persist) {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
    } catch {
      /* 存不下就算了，本次会话内仍然生效 */
    }
  }
  applyDocumentLocale(next)
  listeners.forEach((listener) => listener())
}

/** 同步 <html lang> 与 <html dir>，让字体、断行和 RTL 布局跟着语言走。 */
export function applyDocumentLocale(locale: Locale): void {
  if (typeof document === 'undefined') return
  const meta = localeMeta(locale)
  document.documentElement.lang = meta.htmlLang
  document.documentElement.dir = meta.dir
}

/**
 * 取词。回退链：当前语言 → 英文 → 中文 → key 本身。
 * 英文是完整字典，所以其它语言缺词时至少能读到英文，不会出现 key 裸露。
 */
export function translate(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  const raw = dictionaries[locale]?.[key] ?? dictionaries.en[key] ?? dictionaries.zh[key] ?? key
  if (!vars) return raw
  return raw.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  )
}

// 模块加载时先把 <html lang/dir> 设对，避免首帧闪烁。
applyDocumentLocale(current)
