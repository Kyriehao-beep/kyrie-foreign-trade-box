import {
  AlertTriangle,
  Boxes,
  Check,
  FileText,
  Info,
  PackageCheck,
  Plane,
  Printer,
  Ship,
  Truck,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { createEmptyDraft, createLineItem, type DocumentDraft, type LineItem } from '../../domain/documents'
import { loadDraft, saveDraft } from '../../services/storage'
import { useI18n } from '../../i18n'
import {
  calculateCartonCbm,
  CONTAINER_CBM,
  DEFAULT_CARTON_CBM_INPUT,
  SAMPLE_CARTON_CBM_INPUT,
  type CartonCbmInput,
  type ContainerType,
  type ShippingMethod,
} from './cartonCbm'

const STORAGE_KEY = 'ktb_carton_cbm'

const METHOD_ICONS: Record<ShippingMethod, typeof Truck> = { express: Truck, air: Plane, sea: Ship }

const CONTAINER_ORDER: ContainerType[] = ['20GP', '40GP', '40HQ']

/* ------------------------------ 局部输入控件 ------------------------------ */

function NumField({
  label,
  value,
  onChange,
  suffix,
  hint,
  scope,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  suffix?: string
  hint?: string
  scope?: string
}) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      <span className="flex flex-wrap items-center gap-1">
        {label}
        {scope ? (
          <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-normal text-slate-500">
            {scope}
          </Badge>
        ) : null}
        {suffix ? <span className="text-slate-400">/ {suffix}</span> : null}
      </span>
      {hint ? <span className="ms-1 text-[10px] text-slate-400">({hint})</span> : null}
      <Input
        className="mt-1.5"
        type="number"
        step="any"
        min={0}
        value={Number.isFinite(value) ? value : ''}
        aria-label={label}
        onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      />
    </label>
  )
}

function Metric({ label, value, unit, sub, scope }: { label: string; value: string; unit: string; sub?: string; scope?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
      <p className="flex items-center gap-1 text-[11px] text-slate-500">
        {label}
        {scope ? <span className="rounded bg-white px-1 text-[9px] text-slate-400">{scope}</span> : null}
      </p>
      <p className="mt-0.5 text-xl font-semibold tabular-nums text-ink">
        {value}
        <span className="ms-1 text-xs font-normal text-slate-400">{unit}</span>
      </p>
      {sub ? <p className="mt-0.5 text-[10px] text-slate-400">{sub}</p> : null}
    </div>
  )
}

/* ------------------------------ 主组件 ------------------------------ */

export function CartonCbmCalculator() {
  const navigate = useNavigate()
  const { t, locale } = useI18n()
  const [input, setInput] = useState<CartonCbmInput>(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CartonCbmInput>
        return { ...DEFAULT_CARTON_CBM_INPUT, ...parsed }
      }
    } catch {
      /* 忽略损坏的本地数据，回退默认 */
    }
    return DEFAULT_CARTON_CBM_INPUT
  })
  const [writeStatus, setWriteStatus] = useState<{ ok: boolean; msg: string } | null>(null)

  const calc = useMemo(() => calculateCartonCbm(input), [input])

  // 本地持久化（仅本工具使用的独立键，不触碰其它草稿）。
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(input))
    } catch {
      /* 存储不可用时静默 */
    }
  }, [input])

  const set = <K extends keyof CartonCbmInput>(key: K) => (value: CartonCbmInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }))

  const loadSample = () => {
    setInput(SAMPLE_CARTON_CBM_INPUT)
    setWriteStatus(null)
  }

  const clearAll = () => {
    if (!window.confirm(t('cbm.confirmClear'))) return
    setInput(DEFAULT_CARTON_CBM_INPUT)
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    setWriteStatus(null)
  }

  const printSummary = () => window.print()

  const writeToPackingList = () => {
    if (!calc.result) return
    const r = calc.result
    const existing = loadDraft('PL').value
    const base: DocumentDraft = existing ?? createEmptyDraft('PL')
    const items: LineItem[] = base.items.length ? base.items : [createLineItem()]
    const first: LineItem = { ...items[0] }
    first.quantity = input.productQty
    first.cartons = r.cartonCount
    first.netWeight = r.perPieceNetKg
    first.grossWeight = r.perPieceGrossKg
    first.volume = r.perPieceVolumeM3
    const updated: DocumentDraft = {
      ...base,
      items: [first, ...items.slice(1)],
      updatedAt: new Date().toISOString(),
    }
    const res = saveDraft(updated)
    if (res.ok) {
      setWriteStatus({ ok: true, msg: t('cbm.writeOk') })
    } else {
      setWriteStatus({ ok: false, msg: t('cbm.writeFail') })
    }
  }

  const bringToQuote = () => {
    if (!calc.result || calc.result.avgFreightPerUnitCNY <= 0) return
    navigate(`/quote?freight=${encodeURIComponent(calc.result.avgFreightPerUnitCNY.toFixed(4))}`)
  }

  const r = calc.result
  const hasPallet = input.palletQty > 0
  const numberLocale = locale === 'zh' ? 'zh-CN' : locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : locale === 'fr' ? 'fr-FR' : locale === 'ru' ? 'ru-RU' : 'en-GB'
  const fmt = (n: number, digits = 2): string =>
    (Number.isFinite(n) ? n : 0).toLocaleString(numberLocale, { maximumFractionDigits: digits, minimumFractionDigits: 0 })

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* ==================== 左：输入 ==================== */}
      <Card className="p-0 print:hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-brand-50 to-white px-5 py-4 dark:from-[#0f3a31] dark:to-[#15231f]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-brand-600">{t('cbm.title')}</p>
              <p className="text-xs text-slate-500">{t('cbm.subtitle')}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={loadSample}>{t('cbm.loadSample')}</Button>
            <Button size="sm" variant="ghost" onClick={clearAll}>{t('cbm.clear')}</Button>
          </div>
        </div>

        <div className="space-y-5 p-5">
          <section>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('cbm.secProduct')}</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              <NumField label={t('cbm.qty')} value={input.productQty} onChange={set('productQty')} scope={t('f.pieces')} />
              <NumField label={t('cbm.unitsPerCarton')} value={input.unitsPerCarton} onChange={set('unitsPerCarton')} suffix={t('f.pcsPerCarton')} />
            </div>
          </section>

          <section>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('cbm.secSize')}</p>
            <div className="grid grid-cols-3 gap-x-4 gap-y-3">
              <NumField label={t('cbm.len')} value={input.cartonLengthCm} onChange={set('cartonLengthCm')} suffix={t('f.cm')} scope={t('f.perCarton')} />
              <NumField label={t('cbm.wid')} value={input.cartonWidthCm} onChange={set('cartonWidthCm')} suffix={t('f.cm')} scope={t('f.perCarton')} />
              <NumField label={t('cbm.hgt')} value={input.cartonHeightCm} onChange={set('cartonHeightCm')} suffix={t('f.cm')} scope={t('f.perCarton')} />
            </div>
          </section>

          <section>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('cbm.secWeight')}</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              <NumField label={t('cbm.gross')} value={input.grossWeightPerCartonKg} onChange={set('grossWeightPerCartonKg')} suffix={t('f.kg')} scope={t('f.perCarton')} />
              <NumField label={t('cbm.net')} value={input.netWeightPerCartonKg} onChange={set('netWeightPerCartonKg')} suffix={t('f.kg')} scope={t('f.perCarton')} />
            </div>
          </section>

          <section>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('cbm.secPallet')}</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
              <NumField label={t('cbm.palletQty')} value={input.palletQty} onChange={set('palletQty')} />
              <NumField label={t('cbm.len')} value={input.palletLengthCm} onChange={set('palletLengthCm')} suffix={t('f.cm')} />
              <NumField label={t('cbm.wid')} value={input.palletWidthCm} onChange={set('palletWidthCm')} suffix={t('f.cm')} />
              <NumField label={t('cbm.hgt')} value={input.palletHeightCm} onChange={set('palletHeightCm')} suffix={t('f.cm')} />
            </div>
          </section>

          <section>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('cbm.secMethod')}</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(METHOD_ICONS) as ShippingMethod[]).map((value) => {
                const Icon = METHOD_ICONS[value]
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => set('method')(value)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      input.method === value
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {t(`cbm.method.${value}`)}
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-[11px] text-slate-400">{t('cbm.methodNote')}</p>
          </section>

          <section>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('cbm.secFreight')}</p>
            <NumField
              label={t('cbm.freightTotal')}
              value={input.estimatedFreightCNY}
              onChange={set('estimatedFreightCNY')}
              suffix={t('f.cny')}
              scope={t('f.perOrder')}
              hint={t('cbm.freightHint')}
            />
          </section>
        </div>
      </Card>

      {/* ==================== 右：结果 ==================== */}
      <div className="space-y-6">
        {/* 打印专用抬头（仅打印可见） */}
        <div className="hidden rounded-xl border border-slate-200 bg-white p-4 print:block">
          <p className="text-sm font-semibold text-ink">{t('cbm.printTitle')}</p>
          <p className="text-xs text-slate-500">{t('cbm.printTime', { time: new Date().toLocaleString(numberLocale) })}</p>
        </div>

        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <p className="text-sm font-semibold text-ink">{t('cbm.results')}</p>
            <Button size="sm" variant="ghost" onClick={printSummary}>
              <Printer className="me-1.5 h-4 w-4" />
              {t('cbm.print')}
            </Button>
          </div>

          <div className="p-5">
            {!calc.ok ? (
              <div className="rounded-lg bg-red-50 px-3 py-3 text-xs leading-relaxed text-red-700">
                <p className="font-medium">{t('cbm.fixInputs')}</p>
                <ul className="mt-1 list-disc ps-5">
                  {calc.errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            ) : r ? (
              <>
                {/* 总箱数 */}
                <div className="rounded-2xl bg-gradient-to-br from-ocean to-blue-700 p-5 text-white">
                  <p className="text-[11px] text-white/60">{t('cbm.cartonsTotal')}</p>
                  <p className="mt-0.5 text-3xl font-semibold tabular-nums">{fmt(r.cartonCount, 0)} {t('cbm.cartonsUnit')}</p>
                  {r.remainderUnits > 0 ? (
                    <p className="mt-1 text-[11px] text-white/70">
                      {t('cbm.remainder', { full: fmt(Math.floor(input.productQty / Math.max(1, input.unitsPerCarton)), 0), last: fmt(r.lastCartonUnits, 0) })}
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-white/70">{t('cbm.exact')}</p>
                  )}
                </div>

                {/* 指标网格 */}
                <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
                  <Metric label={t('cbm.cartonVol')} value={fmt(r.cartonVolumeM3, 4)} unit="m³" scope={t('f.perCarton')} sub={`${fmt(input.cartonLengthCm, 0)}×${fmt(input.cartonWidthCm, 0)}×${fmt(input.cartonHeightCm, 0)} cm`} />
                  <Metric label={t('cbm.totalVol')} value={fmt(r.totalCBM, 3)} unit="m³" scope={t('f.perOrder')} />
                  <Metric label={t('cbm.totalGross')} value={fmt(r.totalGrossKg, 1)} unit="kg" scope={t('f.perOrder')} />
                  <Metric label={t('cbm.totalNet')} value={fmt(r.totalNetKg, 1)} unit="kg" scope={t('f.perOrder')} />
                  <Metric
                    label={t('cbm.dimWeight')}
                    value={r.dimensionalWeightKg == null ? t('cbm.na') : fmt(r.dimensionalWeightKg, 1)}
                    unit={r.dimensionalWeightKg == null ? '' : 'kg'}
                    scope={t('f.perOrder')}
                    sub={r.dimensionalWeightKg == null ? t('cbm.byActual') : `1 CBM ≈ ${input.method === 'air' ? '167' : '200'} kg`}
                  />
                  <Metric label={t('cbm.chargeable')} value={fmt(r.chargeableWeightKg, 1)} unit="kg" scope={t('f.perOrder')} sub={t('cbm.chargeableSub')} />
                </div>

                {/* 托盘信息 */}
                {hasPallet ? (
                  <div className="mt-3 rounded-xl bg-slate-50/60 p-3 text-xs text-slate-600">
                    {t('cbm.palletInfo', { qty: fmt(input.palletQty, 0), perPallet: fmt(r.palletVolumeM3, 4), total: fmt(r.totalPalletCBM, 3) })}
                  </div>
                ) : null}

                {/* 柜型装载估算 */}
                <div className="mt-4">
                  <p className="text-xs font-semibold text-ink">{t('cbm.containerTitle')}</p>
                  <div className="mt-2 space-y-2">
                    {CONTAINER_ORDER.map((c) => {
                      const pct = r.containerUtilization[c]
                      const widthPct = Math.min(pct, 1) * 100
                      const over = pct > 1
                      return (
                        <div key={c} className="flex items-center gap-3">
                          <span className="w-12 shrink-0 text-xs font-medium text-slate-600">{c}</span>
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${over ? 'bg-amber-500' : 'bg-brand-500'}`}
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                          <span className={`w-16 shrink-0 text-end text-xs tabular-nums ${over ? 'text-amber-600' : 'text-slate-600'}`}>
                            {(pct * 100).toFixed(1)}%
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t('cbm.containerNote')}</span>
                  </p>
                </div>

                {/* 平均运费 */}
                {r.avgFreightPerUnitCNY > 0 ? (
                  <div className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-700">
                    {t('cbm.avgFreight', { avg: fmt(r.avgFreightPerUnitCNY, 3), total: fmt(input.estimatedFreightCNY, 0), qty: fmt(input.productQty, 0) })}
                  </div>
                ) : null}

                {/* 联动操作 */}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Button size="sm" onClick={writeToPackingList}>
                    <PackageCheck className="me-1.5 h-4 w-4" />
                    {t('cbm.writePL')}
                  </Button>
                  <Button size="sm" variant="outline" onClick={bringToQuote} disabled={r.avgFreightPerUnitCNY <= 0}>
                    <FileText className="me-1.5 h-4 w-4" />
                    {t('cbm.toQuote')}
                  </Button>
                </div>
                {r.avgFreightPerUnitCNY <= 0 ? (
                  <p className="mt-2 text-[11px] text-slate-400">{t('cbm.toQuoteHint')}</p>
                ) : null}

                {writeStatus ? (
                  <p
                    className={`mt-3 rounded-lg px-3 py-2 text-xs ${writeStatus.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}
                  >
                    {writeStatus.ok ? <Check className="me-1 inline h-3.5 w-3.5" /> : null}
                    {writeStatus.msg}
                    {writeStatus.ok ? (
                      <a href="/documents" className="ms-1 font-medium underline">
                        {t('cbm.goDocs')}
                      </a>
                    ) : null}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </Card>

        {/* 隐私 / 估算说明 */}
        <p className="flex items-start gap-1.5 px-1 text-[11px] leading-relaxed text-slate-400 print:hidden">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('cbm.privacy')}</span>
        </p>
      </div>
    </div>
  )
}
