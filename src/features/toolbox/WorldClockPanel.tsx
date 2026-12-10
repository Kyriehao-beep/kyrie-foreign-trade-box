import { Clock3, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import { cityLabel, formatCityTime, isBusinessHour, regionLabel, TRADE_CITIES } from '../../domain/time'
import { useI18n } from '../../i18n'

export function WorldClockPanel() {
  const { t, locale } = useI18n()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section>
      <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-brand-600">{t('clk.title')}</p><h2 className="mt-1 text-2xl font-semibold">{t('clk.subtitle')}</h2></div><Clock3 className="h-6 w-6 text-slate-400" /></div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{TRADE_CITIES.map((city) => { const current = formatCityTime(city.timeZone, now, locale); const working = isBusinessHour(city.timeZone, now); return <Card key={city.name} className="p-4 shadow-none"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold">{cityLabel(city, locale)}</p><p className="text-xs text-slate-400">{regionLabel(city, locale)}</p></div><Badge className={working ? '' : 'bg-slate-100 text-slate-500'}>{working ? <Sun className="me-1 h-3 w-3" /> : <Moon className="me-1 h-3 w-3" />}{working ? t('clk.working') : t('clk.off')}</Badge></div><p className="mt-5 text-2xl font-semibold tabular-nums">{current.time}</p><p className="mt-1 text-xs text-slate-500">{current.date}</p></Card> })}</div>
    </section>
  )
}
