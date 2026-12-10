import { ArrowRightLeft, RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { loadRates, type RateResult } from '../../services/rates'
import { useI18n } from '../../i18n'

const CURRENCIES = ['USD', 'CNY', 'EUR', 'GBP', 'JPY', 'HKD', 'AUD', 'CAD', 'SGD', 'AED'] as const

export function ExchangeConverter() {
  const { t, locale } = useI18n()
  const [amount, setAmount] = useState(1000)
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('CNY')
  const [result, setResult] = useState<RateResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    void loadRates(from).then((next) => { if (active) { setResult(next); setLoading(false) } })
    return () => { active = false }
  }, [from])

  const converted = useMemo(() => amount * (result?.rates[to] ?? 0), [amount, result, to])
  const selectClass = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-100'
  const numberLocale = locale === 'zh' ? 'zh-CN' : locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : locale === 'fr' ? 'fr-FR' : locale === 'ru' ? 'ru-RU' : 'en-GB'

  return (
    <Card className="p-5 lg:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-brand-600">{t('fx.title')}</p><h2 className="mt-1 text-2xl font-semibold">{t('fx.subtitle')}</h2></div>{result ? <Badge className={result.source === 'online' ? '' : 'bg-amber-50 text-amber-700'}>{result.source === 'online' ? t('fx.online') : t('fx.offline')}</Badge> : null}</div>
      <div className="mt-7 grid items-end gap-4 md:grid-cols-[1fr_1fr_auto_1fr]">
        <div>
          <label htmlFor="exchange-amount" className="text-xs font-medium text-slate-600">{t('fx.amount')}</label>
          <Input id="exchange-amount" name="exchange-amount" className="mt-1.5" type="number" inputMode="decimal" value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
        </div>
        <div>
          <label htmlFor="exchange-from" className="text-xs font-medium text-slate-600">{t('fx.from')}</label>
          <select id="exchange-from" name="exchange-from" className={`${selectClass} mt-1.5`} value={from} onChange={(event) => setFrom(event.target.value)}>{CURRENCIES.map((code) => <option key={code} value={code}>{t(`cur.${code}`)} ({code})</option>)}</select>
        </div>
        <Button type="button" variant="outline" aria-label={t('fx.swap')} onClick={() => { setFrom(to); setTo(from) }}><ArrowRightLeft className="h-4 w-4" /></Button>
        <div>
          <label htmlFor="exchange-to" className="text-xs font-medium text-slate-600">{t('fx.to')}</label>
          <select id="exchange-to" name="exchange-to" className={`${selectClass} mt-1.5`} value={to} onChange={(event) => setTo(event.target.value)}>{CURRENCIES.map((code) => <option key={code} value={code}>{t(`cur.${code}`)} ({code})</option>)}</select>
        </div>
      </div>
      <div className="mt-6 rounded-2xl bg-ink p-6 text-white"><p className="text-xs text-white/60">{t('fx.result')}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{loading ? <RefreshCw className="h-6 w-6 animate-spin" /> : `${converted.toLocaleString(numberLocale, { maximumFractionDigits: 2 })} ${to}`}</p><p className="mt-3 text-xs text-white/50">{t('fx.asOf', { date: result?.asOf ?? t('fx.fetching') })} · {t('fx.note')}</p></div>
    </Card>
  )
}
