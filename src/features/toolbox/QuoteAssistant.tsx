import {
  Calculator,
  Copy,
  Check,
  FileText,
  ImagePlus,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Info,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Badge } from '../../components/ui/badge'
import { loadRates } from '../../services/rates'
import { CustomServiceNudge } from '../marketing/CustomServiceNudge'
import { useI18n } from '../../i18n'
import { localeMeta, type Locale } from '../../i18n/config'
import {
  DEFAULT_QUOTE_INPUT,
  belowBreakEvenAdvice,
  computeQuote,
  type QuoteInput,
  type QuoteMode,
  type QuoteResult,
} from '../../domain/quote'

/* ------------------------------ formatting ------------------------------ */

function numberLocaleOf(locale: string): string {
  return locale === 'zh' ? 'zh-CN' : locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : locale === 'fr' ? 'fr-FR' : locale === 'ru' ? 'ru-RU' : 'en-GB'
}

const f2 = (n: number, locale: string): string =>
  (Number.isFinite(n) ? n : 0).toLocaleString(numberLocaleOf(locale), {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })
const f0 = (n: number, locale: string): string =>
  Math.round(Number.isFinite(n) ? n : 0).toLocaleString(numberLocaleOf(locale))
const pct = (n: number): string => `${((Number.isFinite(n) ? n : 0) * 100).toFixed(1)}%`

/* ------------------------------ sales copy ------------------------------ */

type T = (key: string, vars?: Record<string, string | number>) => string

function generateSalesCopy(input: QuoteInput, r: QuoteResult, t: T, locale: string): { email: string; whatsapp: string; points: string[] } {
  const product = input.productName.trim() || t('qa.productFallback')
  const qty = f0(input.qty, locale)
  const price = `$${f2(r.unitPriceUSD, locale)}`
  const totalPrice = `$${f2(r.orderAmountUSD, locale)}`
  const lead = t('qa.leadTime')

  const email = t('qa.email', { product, qty, price, total: totalPrice, lead, mode: r.mode })
  const whatsapp = t('qa.wa', { product, qty, price, total: totalPrice, lead, mode: r.mode })

  const points = [
    t('qa.p1', {
      price,
      mode: r.mode,
      fx: r.fxRate,
      target: f2(r.targetUSD, locale),
      profit: f0(r.targetOrderProfitCNY, locale),
      rate: pct(r.targetProfitRate),
    }),
    t('qa.p2', { be: f2(r.breakEvenUSD, locale), cost: f2(r.orderCostCNY, locale) }),
    t('qa.p3', {
      drop: (r.fxDropRate * 100).toFixed(0),
      profit: f0(r.fxDropOrderProfitCNY, locale),
      unit: f2(r.fxDropUnitProfitCNY, locale),
    }),
    t('qa.p4', { lead }),
    t('qa.p5'),
  ]

  return { email, whatsapp, points }
}

/* ------------------------------ PI HTML ------------------------------ */

function generatePIHTML(input: QuoteInput, r: QuoteResult, imageSrc: string | null, t: T, locale: Locale): string {
  const esc = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const product = esc(input.productName.trim() || t('f.productName'))
  const today = new Date().toISOString().slice(0, 10)
  const piNo = `PI-${Date.now().toString(36).toUpperCase()}`
  const imageTag = imageSrc
    ? `<img src="${imageSrc}" style="max-width:200px;max-height:200px;border-radius:8px;border:1px solid #e5e7eb;" />`
    : `<div style="width:200px;height:150px;background:#f3f4f6;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#9ca3af;font-size:12px;">${t('qa.pi.imgPlaceholder')}</div>`

  const b = r.breakdown
  const meta = localeMeta(locale)

  return `<!DOCTYPE html>
<html lang="${meta.htmlLang}" dir="${meta.dir}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${t('qa.pi.title')}</title>
<style>
  body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#1f2937;max-width:800px;margin:0 auto;padding:24px 16px;font-size:13px;line-height:1.6}
  h1{font-size:22px;color:#0f6e59;margin:0 0 4px}
  .sub{color:#6b7280;font-size:12px;margin-bottom:20px}
  table{width:100%;border-collapse:collapse;margin:12px 0}
  th{background:#eefaf6;text-align:start;padding:8px 10px;font-size:12px;color:#0f6e59;border-bottom:2px solid #0f6e59}
  td{padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:12px}
  .text-right{text-align:end}
  .total-row{background:#f0fdf4;font-weight:600}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}
  .label{color:#6b7280;font-size:11px;letter-spacing:.05em}
  .value{font-size:14px;color:#111827}
  .footer{margin-top:24px;padding-top:12px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:11px}
  .badge{display:inline-block;background:#0f6e59;color:white;font-size:10px;padding:2px 8px;border-radius:4px;vertical-align:middle;margin-inline-start:8px}
  @media print{body{padding:0} .no-print{display:none}}
</style></head><body>
<div style="display:flex;justify-content:space-between;align-items:flex-start">
  <div><h1>${t('qa.pi.title')}<span class="badge">${piNo}</span></h1><p class="sub">${t('qa.pi.date')}: ${today} &nbsp;|&nbsp; ${t('qa.pi.valid')} &nbsp;|&nbsp; ${t('qa.pi.rate')}: ${r.fxRate}</p></div>
  <div>${imageTag}</div>
</div>

<div class="grid">
  <div><p class="label">${t('qa.pi.seller')}</p><p class="value">[${t('f.companyName')}]<br/>[${t('f.address')}]<br/>[${t('f.email')}] &nbsp;|&nbsp; [${t('f.phone')}]</p></div>
  <div><p class="label">${t('qa.pi.buyer')}</p><p class="value">[${t('f.companyName')}]<br/>[${t('f.address')}]<br/>[${t('f.email')}] &nbsp;|&nbsp; [${t('f.phone')}]</p></div>
</div>

<table>
  <thead><tr><th>${t('qa.pi.no')}</th><th>${t('qa.pi.product')}</th><th class="text-right">${t('qa.pi.qty')}</th><th class="text-right">${t('qa.pi.price')}</th><th class="text-right">${t('qa.pi.amount')}</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>${product}</td><td class="text-right">${f0(r.qty, locale)}</td><td class="text-right">$${f2(r.unitPriceUSD, locale)}</td><td class="text-right">$${f2(r.orderAmountUSD, locale)}</td></tr>
    <tr class="total-row"><td colspan="4" class="text-right">${t('qa.pi.total')}</td><td class="text-right">$${f2(r.orderAmountUSD, locale)}</td></tr>
  </tbody>
</table>

<div class="grid">
  <div>
    <p class="label">${t('qa.pi.internal')}</p>
    <table>
      <tr><td>${t('qa.pi.cost')}</td><td class="text-right">¥${f2(b.purchaseTaxIncl, locale)}</td></tr>
      <tr><td style="color:#059669">${t('qa.pi.rebate')}</td><td class="text-right" style="color:#059669">-¥${f2(b.rebateDeduction, locale)}</td></tr>
      <tr><td>${t('qa.pi.pack')}</td><td class="text-right">¥${f2(b.packaging, locale)}</td></tr>
      <tr><td>${t('qa.pi.domestic')}</td><td class="text-right">¥${f2(b.domesticFee, locale)}</td></tr>
      <tr><td>${t('qa.pi.freight')}</td><td class="text-right">¥${f2(b.intlFreight, locale)}</td></tr>
      <tr><td>${t('qa.pi.insurance')}</td><td class="text-right">¥${f2(b.insurance, locale)}</td></tr>
      <tr><td>${t('qa.pi.misc')}</td><td class="text-right">¥${f2(b.orderDomesticMisc, locale)}</td></tr>
      <tr><td>${t('qa.pi.domFreight')}</td><td class="text-right">¥${f2(b.orderDomesticFreight, locale)}</td></tr>
      <tr><td>${t('qa.pi.fees')}</td><td class="text-right">¥${f2(b.revenueBasedFees, locale)}</td></tr>
      <tr style="font-weight:700;background:#f9fafb"><td>${t('qa.pi.orderCost')}</td><td class="text-right">¥${f2(r.orderCostCNY, locale)}</td></tr>
      <tr style="font-weight:700;background:#f9fafb"><td>${t('qa.pi.orderProfit')}</td><td class="text-right">¥${f2(r.orderProfitCNY, locale)}</td></tr>
    </table>
  </div>
  <div>
    <p class="label">${t('qa.pi.terms')}</p>
    <table>
      <tr><td>${t('qa.pi.priceTerm')}</td><td>${r.mode} ${t('qa.pi.port')}</td></tr>
      <tr><td>${t('qa.pi.payment')}</td><td>${t('qa.pi.paymentValue')}</td></tr>
      <tr><td>${t('qa.pi.lead')}</td><td>${t('qa.pi.leadValue')}</td></tr>
      <tr><td>${t('qa.pi.validity')}</td><td>${t('qa.pi.validityValue')}</td></tr>
      <tr><td>${t('qa.pi.packing')}</td><td>${t('qa.pi.packingValue')}</td></tr>
    </table>
  </div>
</div>

<div class="footer no-print">
  <p>${t('qa.pi.footer')}</p>
</div>
</body></html>`
}

/* ------------------------------ sub components ------------------------------ */

function NumField({
  label,
  value,
  onChange,
  suffix,
  step,
  hint,
  unit,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  suffix?: string
  step?: number
  hint?: string
  /** "per unit" / "per order" badge shown next to the label. */
  unit?: string
}) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      <span className="flex flex-wrap items-center gap-1">
        {label}
        {unit ? (
          <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-normal">
            {unit}
          </Badge>
        ) : null}
        {suffix ? <span className="text-slate-400">/ {suffix}</span> : null}
      </span>
      {hint ? <span className="ms-1 text-[10px] text-slate-400">({hint})</span> : null}
      <Input
        className="mt-1.5"
        type="number"
        step={step ?? 'any'}
        value={Number.isFinite(value) ? value : ''}
        aria-label={label}
        onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      />
    </label>
  )
}

/** A single result metric. The unit tag is mandatory so per-unit and per-order can never be mixed up. */
function Metric({
  label,
  value,
  unit,
  sub,
  tone,
}: {
  label: string
  value: string
  unit: string
  sub?: string
  tone?: 'good' | 'warn' | 'bad'
}) {
  const toneClass = tone === 'bad' ? 'text-red-300' : tone === 'good' ? 'text-emerald-300' : tone === 'warn' ? 'text-amber-300' : ''
  return (
    <div className="rounded-xl bg-white/10 p-3">
      <p className="flex items-center gap-1 text-[11px] text-white/60">
        {label}
        <span className="rounded bg-white/15 px-1 text-[9px] text-white/70">{unit}</span>
      </p>
      <p className={`mt-0.5 text-xl font-semibold tabular-nums ${toneClass}`}>{value}</p>
      {sub ? <p className="mt-0.5 text-[10px] text-white/50">{sub}</p> : null}
    </div>
  )
}

function CostRow({ label, value, negative }: { label: string; value: string; negative?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-2 text-sm">
      <span className="text-slate-600">{label}</span>
      <span className={`font-medium tabular-nums ${negative ? 'text-emerald-600' : 'text-ink'}`}>
        {negative ? '-' : ''}
        {value}
      </span>
    </div>
  )
}

function useCopy(timeoutMs = 2000): { copied: boolean; copy: (text: string) => void } {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const copy = useCallback((text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), timeoutMs)
      })
      .catch(() => {})
  }, [])
  return { copied, copy }
}

/* ------------------------------ main component ------------------------------ */

export function QuoteAssistant() {
  const { t, locale } = useI18n()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [input, setInput] = useState<QuoteInput>(DEFAULT_QUOTE_INPUT)

  const [fxSource, setFxSource] = useState<'online' | 'offline' | ''>('')
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [showCopy, setShowCopy] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const { copied: copiedEmail, copy: copyEmail } = useCopy()
  const { copied: copiedWA, copy: copyWA } = useCopy()
  const { copied: copiedPoint, copy: copyPoint } = useCopy()

  const steps = [
    { id: 1 as const, title: t('qa.step1'), desc: t('qa.step1d') },
    { id: 2 as const, title: t('qa.step2'), desc: t('qa.step2d') },
    { id: 3 as const, title: t('qa.step3'), desc: t('qa.step3d') },
  ]

  // Pull the live USD->CNY rate; silently falls back to the offline reference rate.
  useEffect(() => {
    let active = true
    void loadRates('USD').then((r) => {
      if (active && r.rates.CNY) {
        setInput((prev) => ({ ...prev, fxRate: Number(r.rates.CNY.toFixed(4)) }))
        setFxSource(r.source)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const set = <K extends keyof QuoteInput>(key: K) => (value: QuoteInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }))

  // 入向联动：装箱 CBM 计算器「带入报价助手」通过 ?freight=<平均运费/件(元)> 跳转，
  // 自动填入单件国际运费并切到 CIF（海运/空运/快递的运费均计入 CIF）。
  const [searchParams] = useSearchParams()
  useEffect(() => {
    const freight = searchParams.get('freight')
    if (freight == null || freight === '') return
    const f = Number(freight)
    if (Number.isFinite(f) && f > 0) {
      setInput((prev) => ({ ...prev, unitIntlFreight: f, mode: 'CIF' }))
    }
  }, [searchParams])

  const result = useMemo(() => computeQuote(input), [input])
  const copyData = useMemo(() => generateSalesCopy(input, result, t, locale), [input, result, locale, t])

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      window.alert(t('qa.imgBig'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => setImageSrc(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleDownloadPI = () => {
    const html = generatePIHTML(input, result, imageSrc, t, locale)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `PI-${(input.productName.trim() || 'quote').replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setDownloaded(true)
  }

  const isCIF = input.mode === 'CIF'
  const perUnit = t('f.perUnit')
  const perOrder = t('f.perOrder')

  return (
    <Card id="quote-assistant" className="overflow-hidden p-0">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-brand-50 to-white dark:from-[#0f3a31] dark:to-[#15231f] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-brand-600">{t('qa.title')}</p>
            <p className="text-xs text-slate-500">{t('qa.subtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {fxSource ? (
            <Badge variant="outline" className="text-[10px] font-normal">
              {t('qa.fxTag', { source: fxSource === 'online' ? t('fx.online') : t('fx.offline') })}
            </Badge>
          ) : null}
          <Button size="sm" onClick={handleDownloadPI}>
            <FileText className="me-1.5 h-4 w-4" />
            {t('qa.makePi')}
          </Button>
        </div>
      </div>

      {/* step bar */}
      <div className="flex flex-wrap items-stretch gap-2 border-b border-slate-100 bg-white px-5 py-3 sm:px-6">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-start transition ${
                step === s.id ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                  step === s.id ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {s.id}
              </span>
              <span>
                <span className="block text-xs font-medium">{s.title}</span>
                <span className="block text-[10px] text-slate-400">{s.desc}</span>
              </span>
            </button>
            {i < steps.length - 1 ? <ArrowRight className="h-3.5 w-3.5 text-slate-300 rtl:rotate-180" /> : null}
          </div>
        ))}
      </div>

      <div className="p-5 sm:p-6">
        {/* ==================== STEP 1: quick quote ==================== */}
        {step === 1 ? (
          <section>
            <h3 className="text-sm font-semibold text-ink">{t('qa.s1')}</h3>
            <p className="mt-1 text-xs text-slate-500">{t('qa.s1d')}</p>

            <div className="mt-4 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="group flex h-24 w-24 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 transition hover:border-brand-300 hover:bg-brand-50/50"
                aria-label={t('qa.uploadAria')}
              >
                {imageSrc ? (
                  <img src={imageSrc} alt="" className="h-full w-full rounded-xl object-cover" />
                ) : (
                  <>
                    <ImagePlus className="h-6 w-6 text-slate-400 group-hover:text-brand-500" />
                    <p className="mt-1 text-[10px] text-slate-400">{t('qa.upload')}</p>
                  </>
                )}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
              <div className="min-w-[200px] flex-1">
                <label className="block text-xs font-medium text-slate-600">
                  {t('qa.product')}
                  <Input
                    className="mt-1.5"
                    placeholder={t('qa.productPh')}
                    value={input.productName}
                    aria-label={t('qa.product')}
                    onChange={(e) => set('productName')(e.target.value)}
                  />
                </label>
                <p className="mt-2 text-[11px] text-slate-400">{t('qa.imageNote')}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-3">
              <NumField label={t('qa.qty')} value={input.qty} onChange={set('qty')} suffix={t('f.pieces')} unit={perOrder} />
              <NumField
                label={t('qa.unitCost')}
                value={input.unitCostTaxIncl}
                onChange={set('unitCostTaxIncl')}
                suffix={t('f.cny')}
                unit={perUnit}
                hint={t('qa.unitCostHint')}
              />
              <NumField label={t('qa.unitPack')} value={input.unitPackaging} onChange={set('unitPackaging')} suffix={t('f.cny')} unit={perUnit} />
              <NumField
                label={t('qa.margin')}
                value={input.targetMarginRate}
                onChange={set('targetMarginRate')}
                suffix="%"
                hint={t('qa.marginHint')}
              />
              <NumField
                label={t('qa.target')}
                value={input.customerTargetUSD}
                onChange={set('customerTargetUSD')}
                suffix="USD"
                unit={perUnit}
                hint={t('qa.targetHint')}
              />
              <NumField label={t('qa.fx')} value={input.fxRate} onChange={set('fxRate')} step={0.0001} />
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-slate-600">{t('qa.terms')}</p>
              <div className="flex gap-2">
                {(['FOB', 'CIF'] as QuoteMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => set('mode')(m)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      input.mode === m
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">{t('qa.cifNote')}</p>
            </div>
          </section>
        ) : null}

        {/* ==================== STEP 2: advanced fees ==================== */}
        {step === 2 ? (
          <section>
            <h3 className="text-sm font-semibold text-ink">{t('qa.s2')}</h3>
            <p className="mt-1 text-xs text-slate-500">{t('qa.s2d')}</p>

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('qa.taxGroup')}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4">
                <NumField label={t('qa.vat')} value={input.vatRate} onChange={set('vatRate')} suffix="%" hint={t('qa.vatHint')} />
                <NumField label={t('qa.rebate')} value={input.rebateRate} onChange={set('rebateRate')} suffix="%" hint={t('qa.rebateHint')} />
                <NumField label={t('qa.unitDomestic')} value={input.unitDomesticFee} onChange={set('unitDomesticFee')} suffix={t('f.cny')} unit={perUnit} />
                <NumField
                  label={t('qa.unitFreight')}
                  value={input.unitIntlFreight}
                  onChange={set('unitIntlFreight')}
                  suffix={t('f.cny')}
                  unit={perUnit}
                  hint={isCIF ? t('qa.cifIn') : t('qa.fobOut')}
                />
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('qa.orderGroup')}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4">
                <NumField label={t('qa.misc')} value={input.orderDomesticMisc} onChange={set('orderDomesticMisc')} suffix={t('f.cny')} unit={perOrder} />
                <NumField label={t('qa.domFreight')} value={input.orderDomesticFreight} onChange={set('orderDomesticFreight')} suffix={t('f.cny')} unit={perOrder} />
                <NumField
                  label={t('qa.insRate')}
                  value={input.insuranceRate}
                  onChange={set('insuranceRate')}
                  suffix="%"
                  hint={isCIF ? t('qa.insHint') : t('qa.fobOut')}
                />
                <NumField label={t('qa.fxRisk')} value={input.fxRiskRate} onChange={set('fxRiskRate')} suffix="%" hint={t('qa.fxRiskHint')} />
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('qa.revGroup')}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-3">
                <NumField label={t('qa.platform')} value={input.platformRate} onChange={set('platformRate')} suffix="%" />
                <NumField label={t('qa.collection')} value={input.collectionRate} onChange={set('collectionRate')} suffix="%" />
                <NumField label={t('qa.commission')} value={input.commissionRate} onChange={set('commissionRate')} suffix="%" />
              </div>
            </div>

            {result.invalid.feeRate || result.invalid.margin || result.invalid.insurance ? (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {result.invalid.feeRate ? t('qa.invalidFee') : ''}
                {result.invalid.margin ? t('qa.invalidMargin') : ''}
                {result.invalid.insurance ? t('qa.invalidIns') : ''}
              </p>
            ) : null}
          </section>
        ) : null}

        {/* ==================== STEP 3: results ==================== */}
        {step === 3 ? (
          <section className="space-y-5">
            {/* the six mandatory metrics */}
            <div>
              <h3 className="text-sm font-semibold text-ink">{t('qa.s3')}</h3>
              <p className="mt-1 text-xs text-slate-500">{t('qa.s3d')}</p>
              <div className="mt-4 rounded-2xl bg-gradient-to-br from-ocean to-blue-700 p-5 text-white">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  <Metric label={t('qa.mUnitCost')} value={`¥${f2(result.unitCostCNY, locale)}`} unit={perUnit} sub={t('qa.mUnitCostSub')} />
                  <Metric label={t('qa.mUnitPrice')} value={`$${f2(result.unitPriceUSD, locale)}`} unit={perUnit} sub={`≈ ¥${f2(result.unitPriceCNY, locale)}`} />
                  <Metric label={t('qa.mOrderCost')} value={`¥${f2(result.orderCostCNY, locale)}`} unit={perOrder} sub={t('qa.mOrderCostSub', { qty: f0(result.qty, locale) })} />
                  <Metric label={t('qa.mOrderAmount')} value={`$${f2(result.orderAmountUSD, locale)}`} unit={perOrder} sub={`≈ ¥${f2(result.orderAmountCNY, locale)}`} />
                  <Metric
                    label={t('qa.mUnitProfit')}
                    value={`¥${f2(result.unitProfitCNY, locale)}`}
                    unit={perUnit}
                    sub={t('qa.mUnitProfitSub', { rate: pct(result.unitProfitRate) })}
                    tone={result.unitProfitCNY > 0 ? 'good' : 'bad'}
                  />
                  <Metric
                    label={t('qa.mOrderProfit')}
                    value={`¥${f2(result.orderProfitCNY, locale)}`}
                    unit={perOrder}
                    sub={t('qa.mOrderProfitSub')}
                    tone={result.orderProfitCNY > 0 ? 'good' : 'bad'}
                  />
                </div>
              </div>
            </div>

            {/* price anchors */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-ink">{t('qa.anchors')}</p>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{t('qa.breakEven')}</p>
                  <p className="mt-0.5 text-lg font-semibold tabular-nums text-amber-600">${f2(result.breakEvenUSD, locale)}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{t('qa.breakEvenSub')}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{t('qa.suggested')}</p>
                  <p className="mt-0.5 text-lg font-semibold tabular-nums text-brand-600">${f2(result.suggestedUSD, locale)}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{t('qa.suggestedSub')}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{t('qa.customer')}</p>
                  <p className="mt-0.5 text-lg font-semibold tabular-nums">${f2(result.targetUSD, locale)}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{t('qa.customerSub')}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{t('qa.marginLabel')}</p>
                  <p
                    className={`mt-0.5 text-lg font-semibold tabular-nums ${
                      result.targetProfitRate > 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {pct(result.targetProfitRate)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{t('qa.marginSub')}</p>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">
                  {t('qa.fxDrop', { rate: (result.fxDropRate * 100).toFixed(0) })}
                </p>
                <p
                  className={`mt-0.5 text-lg font-semibold tabular-nums ${
                    result.fxDropUnitProfitCNY > 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  ¥{f2(result.fxDropUnitProfitCNY, locale)}
                  <span className="ms-1 text-xs font-normal text-slate-500">{t('qa.perUnitSuffix')}</span>
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">{t('qa.orderSuffix')} ¥{f2(result.fxDropOrderProfitCNY, locale)}</p>
              </div>

              {result.targetBelowBreakEven ? (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-700">
                  {belowBreakEvenAdvice(result)}
                </p>
              ) : result.targetUSD > 0 ? (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs leading-relaxed text-emerald-800">
                  {t('qa.above', { gap: f2(result.targetGapUSD, locale), profit: f0(result.targetOrderProfitCNY, locale) })}
                </p>
              ) : null}
            </div>

            {/* breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">{t('qa.breakdown')}</p>
                <span className="text-sm font-semibold text-ink">{t('qa.orderCost')} ¥{f2(result.orderCostCNY, locale)}</span>
              </div>
              <div className="mt-2">
                <CostRow label={t('qa.pi.cost')} value={`¥${f2(result.breakdown.purchaseTaxIncl, locale)}`} />
                <CostRow label={t('qa.pi.rebate')} value={`¥${f2(result.breakdown.rebateDeduction, locale)}`} negative />
                <CostRow label={t('qa.pi.pack')} value={`¥${f2(result.breakdown.packaging, locale)}`} />
                <CostRow label={t('qa.pi.domestic')} value={`¥${f2(result.breakdown.domesticFee, locale)}`} />
                <CostRow label={t('qa.pi.freight')} value={`¥${f2(result.breakdown.intlFreight, locale)}`} />
                <CostRow label={t('qa.pi.insurance')} value={`¥${f2(result.breakdown.insurance, locale)}`} />
                <CostRow label={t('qa.pi.misc')} value={`¥${f2(result.breakdown.orderDomesticMisc, locale)}`} />
                <CostRow label={t('qa.pi.domFreight')} value={`¥${f2(result.breakdown.orderDomesticFreight, locale)}`} />
                <CostRow label={t('qa.pi.fees')} value={`¥${f2(result.breakdown.revenueBasedFees, locale)}`} />
                <div className="mt-1 flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-semibold">
                  <span>{t('qa.quoteBefore')}</span>
                  <span className="text-brand-600">¥{f2(result.orderAmountCNY, locale)}</span>
                </div>
              </div>
            </div>

            {/* sales copy */}
            <div className="rounded-2xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setShowCopy(!showCopy)}
                className="flex w-full items-center justify-between px-4 py-3 text-start text-sm font-semibold text-ink"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-brand-500" />
                  {t('qa.script')}
                </span>
                {showCopy ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>

              {showCopy ? (
                <div className="border-t border-slate-100 px-4 pb-4">
                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-slate-500">{t('qa.emailTpl')}</p>
                      <Button size="sm" variant="ghost" onClick={() => copyEmail(copyData.email)}>
                        {copiedEmail ? (
                          <>
                            <Check className="me-1 h-3.5 w-3.5" />
                            {t('qa.copied')}
                          </>
                        ) : (
                          <>
                            <Copy className="me-1 h-3.5 w-3.5" />
                            {t('qa.copy')}
                          </>
                        )}
                      </Button>
                    </div>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700">
                      {copyData.email}
                    </pre>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-slate-500">{t('qa.waTpl')}</p>
                      <Button size="sm" variant="ghost" onClick={() => copyWA(copyData.whatsapp)}>
                        {copiedWA ? (
                          <>
                            <Check className="me-1 h-3.5 w-3.5" />
                            {t('qa.copied')}
                          </>
                        ) : (
                          <>
                            <Copy className="me-1 h-3.5 w-3.5" />
                            {t('qa.copy')}
                          </>
                        )}
                      </Button>
                    </div>
                    <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700">
                      {copyData.whatsapp}
                    </pre>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs font-medium text-slate-500">{t('qa.points')}</p>
                    <ul className="mt-2 space-y-2">
                      {copyData.points.map((point, i) => (
                        <li key={i} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600">
                          <button
                            type="button"
                            onClick={() => copyPoint(point)}
                            className="mt-0.5 shrink-0 text-slate-400 hover:text-brand-500"
                            aria-label={t('qa.copyAria')}
                          >
                            {copiedPoint ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>

            {downloaded ? (
              <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
                {t('qa.piDone')}
              </p>
            ) : null}

            <CustomServiceNudge />
          </section>
        ) : null}

        {/* step navigation */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={step === 1}
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
          >
            <ArrowLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
            {t('qa.prev')}
          </Button>
          <p className="hidden items-start gap-2 text-[11px] text-slate-400 sm:flex">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('qa.privacy')}</span>
          </p>
          {step < 3 ? (
            <Button size="sm" onClick={() => setStep((s) => (s === 1 ? 2 : 3))}>
              {t('qa.next')}
              <ArrowRight className="ms-1.5 h-4 w-4 rtl:rotate-180" />
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setStep(1)}>
              {t('qa.backToEdit')}
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
