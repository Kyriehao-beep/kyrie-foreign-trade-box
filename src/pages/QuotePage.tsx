import { QuoteAssistant } from '../features/toolbox/QuoteAssistant'
import { useI18n } from '../i18n'

export function QuotePage() {
  const { t } = useI18n()
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-brand-600">{t('quote.eyebrow')}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t('quote.title')}</h1>
        <p className="mt-4 leading-7 text-slate-600">
          {t('quote.desc')}
        </p>
      </div>
      <div className="mt-10">
        <QuoteAssistant />
      </div>
    </main>
  )
}
