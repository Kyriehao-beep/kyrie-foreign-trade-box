import { TRIAL_DAYS } from '../features/membership/staticConfig'
import type { I18n } from './index'
import type { Locale } from './config'

/**
 * 价格文案的插值变量。
 * 所有页面统一从这里取，避免各处手写导致口径不一致（价格只改字典，不改页面）。
 */
export function pricingVars(t: I18n['t']): Record<string, string | number> {
  return {
    trial: t('pricing.trial'),
    monthly: t('pricing.monthly'),
    yearly: t('pricing.yearly'),
    lifetime: t('pricing.lifetime'),
    scope: t('pricing.lifetimeScope'),
    lifetimeScope: t('pricing.lifetimeScope'),
    lifetimeExcludes: t('pricing.lifetimeExcludes'),
    noAutoCharge: t('pricing.noAutoCharge'),
    days: TRIAL_DAYS,
  }
}

/**
 * 金额按语言格式化：西语 / 葡语 / 法语用逗号做小数位，其余用点。
 * 只保留必要的小数位（9.9 → 9,9；299 → 299），不补零。
 */
export function formatAmount(amount: number, locale: Locale): string {
  const intlLocale = locale === 'zh' ? 'zh-CN' : locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : locale === 'fr' ? 'fr-FR' : locale === 'ru' ? 'ru-RU' : 'en-GB'
  return new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 2 }).format(amount)
}

