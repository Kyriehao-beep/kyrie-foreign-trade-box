import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_LOCALE, LOCALES } from './config'
import { dictionaries } from './dictionaries'
import { translate } from './store'

describe('language setup', () => {
  it('defaults to English so overseas visitors land on the English site', () => {
    expect(DEFAULT_LOCALE).toBe('en')
  })

  it('ships every locale listed in the switcher', () => {
    for (const locale of LOCALES) {
      expect(dictionaries[locale.code], `missing dictionary for ${locale.code}`).toBeTruthy()
    }
  })

  it('keeps every locale on the same key set as English', () => {
    const englishKeys = Object.keys(dictionaries.en).sort()
    for (const locale of LOCALES) {
      const keys = Object.keys(dictionaries[locale.code]).sort()
      const missing = englishKeys.filter((key) => !keys.includes(key))
      const extra = keys.filter((key) => !englishKeys.includes(key))
      expect(missing, `${locale.code} is missing keys`).toEqual([])
      expect(extra, `${locale.code} has keys English does not`).toEqual([])
    }
  })

  it('has no empty strings anywhere', () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(dictionaries[locale.code])) {
        expect(value.trim(), `${locale.code}.${key} is empty`).not.toBe('')
      }
    }
  })

  it('interpolates named variables and leaves unknown ones untouched', () => {
    expect(translate('en', 'worldBar.selectHint', { count: 3 })).toContain('3')
    expect(translate('zh', 'worldBar.selectHint', { count: 2 })).toContain('2')
    expect(translate('en', 'worldBar.selectHint')).toContain('{count}')
  })

  it('falls back to English, then Chinese, then the key itself', () => {
    expect(translate('fr', 'nav.home')).toBe('Accueil')
    // 英文是完整字典，所以任何语言缺词都会落到英文，而不是露出 key。
    expect(translate('ar', 'brand.name')).toBe("Kyrie's Trade Box")
    expect(translate('en', 'this.key.does.not.exist')).toBe('this.key.does.not.exist')
  })

  it('marks Arabic as right-to-left', () => {
    expect(LOCALES.find((locale) => locale.code === 'ar')?.dir).toBe('rtl')
    expect(LOCALES.filter((locale) => locale.dir === 'rtl')).toHaveLength(1)
  })

  it('detects the default locale from a clean browser', async () => {
    vi.resetModules()
    window.localStorage.clear()
    const fresh = await import('./store')
    expect(fresh.getLocale()).toBe('en')
    // 恢复成测试统一使用的中文，避免影响同文件里的其它用例。
    fresh.setLocale('zh', { persist: false })
  })

  it('reads ?lang=zh so a Chinese link can be shared directly', async () => {
    vi.resetModules()
    window.localStorage.clear()
    window.history.replaceState(null, '', '/?lang=zh')
    const fresh = await import('./store')
    expect(fresh.getLocale()).toBe('zh')
    window.history.replaceState(null, '', '/')
    fresh.setLocale('zh', { persist: false })
  })
})
