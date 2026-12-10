import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'
import { setLocale } from '../i18n/store'

// jsdom does not implement matchMedia; polyfill for components that use prefers-reduced-motion.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })
}

// jsdom does not implement IntersectionObserver; mock for Reveal scroll-animation component.
if (typeof window !== 'undefined' && !window.IntersectionObserver) {
  class MockIntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return [] }
  }
  window.IntersectionObserver = MockIntersectionObserver as any
}

// 站点默认语言是英文（面向海外访客），但现有断言都基于中文文案。
// 测试统一跑中文，语言切换本身由 src/i18n/i18n.test.ts 单独覆盖。
beforeEach(() => {
  setLocale('zh', { persist: false })
})
