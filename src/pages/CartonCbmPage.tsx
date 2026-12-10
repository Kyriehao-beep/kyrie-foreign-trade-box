import { CartonCbmCalculator } from '../features/toolbox/CartonCbmCalculator'
import { useI18n } from '../i18n'

export function CartonCbmPage() {
  const { t } = useI18n()
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-brand-600">{t('carton.eyebrow')}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t('carton.title')}</h1>
        <p className="mt-4 leading-7 text-slate-600">
          {t('carton.desc')}
        </p>
      </div>
      <div className="mt-10">
        <CartonCbmCalculator />
      </div>
    </main>
  )
}
