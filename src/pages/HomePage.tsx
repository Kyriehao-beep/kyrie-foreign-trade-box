import { ArrowRight, Calculator, Check, FileText, ShieldCheck, Sparkles, TrendingUp, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Reveal } from '../components/Reveal'
import { PLANS } from '../features/membership/staticConfig'
import { QuickStartDialog } from '../features/documents/QuickStartDialog'
import { ToolShortcuts } from '../features/toolbox/ToolShortcuts'
import { useI18n } from '../i18n'
import { formatAmount, pricingVars } from '../i18n/pricing'

// 价格一律取自 staticConfig，页面不重复维护一份，避免各处口径打架。
const homePlans = PLANS.map((plan) => ({ ...plan, highlight: plan.id === 'yearly' }))

// 三个核心工具卡（首页只展示最关键的三个，其余在工作台内可达）。
const coreTools = [
  { icon: Calculator, titleKey: 'home.tool1Title', descKey: 'home.tool1Desc', to: '/quote', tagKey: 'home.tool1Tag' },
  { icon: FileText, titleKey: 'home.tool2Title', descKey: 'home.tool2Desc', to: '/documents' },
  { icon: Users, titleKey: 'home.tool3Title', descKey: 'home.tool3Desc', to: '/follow-up', tagKey: 'home.tool3Tag' },
]

// 三个核心痛点（对应首屏三句话）。
const painPoints = [
  { icon: Calculator, titleKey: 'home.pain1Title', textKey: 'home.pain1Text' },
  { icon: FileText, titleKey: 'home.pain2Title', textKey: 'home.pain2Text' },
  { icon: Users, titleKey: 'home.pain3Title', textKey: 'home.pain3Text' },
]

const demoTabs = [
  { id: 'quote', labelKey: 'home.demo.tabQuote' },
  { id: 'doc', labelKey: 'home.demo.tabDoc' },
  { id: 'follow', labelKey: 'home.demo.tabFollow' },
] as const

function WorkbenchDemo() {
  const { t } = useI18n()
  const [tab, setTab] = useState<(typeof demoTabs)[number]['id']>('quote')
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-wrap gap-1 border-b border-line bg-slate-50/60 p-2" role="tablist" aria-label={t('home.demo.aria')}>
        {demoTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] rounded-xl px-4 text-sm font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${tab === item.id ? 'bg-white text-brand-700 shadow-soft' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t(item.labelKey)}
          </button>
        ))}
      </div>
      <div className="p-5 sm:p-6">
        {tab === 'quote' ? (
          <div>
            <p className="text-xs font-medium text-slate-500">{t('home.demo.quoteCaption')}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {[
                [t('home.demo.breakEven'), '$12.30'],
                [t('home.demo.suggested'), '$15.54'],
                [t('home.demo.margin'), '20%'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line bg-slate-50/60 p-4">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="num mt-1 text-xl font-semibold text-ink">{value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-500">{t('home.demo.quoteNote')}</p>
          </div>
        ) : null}
        {tab === 'doc' ? (
          <div>
            <p className="text-xs font-medium text-slate-500">{t('home.demo.docCaption')}</p>
            <div className="mt-3 rounded-xl border border-line bg-white p-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <span className="text-sm font-semibold">{t('home.demo.docTitle')}</span>
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">{t('home.demo.docDone')}</span>
              </div>
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {[
                  [t('home.demo.buyer'), 'ABC Trading Co., Ltd.'],
                  [t('home.demo.incoterm'), 'FOB Shanghai'],
                  [t('home.demo.currency'), 'USD'],
                  [t('home.demo.total'), '$15,540.00'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2"><span className="text-slate-500">{k}</span><span className="num truncate font-medium text-ink">{v}</span></div>
                ))}
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-500">{t('home.demo.docNote')}</p>
          </div>
        ) : null}
        {tab === 'follow' ? (
          <div>
            <p className="text-xs font-medium text-slate-500">{t('home.demo.followCaption')}</p>
            <ol className="mt-3 space-y-2">
              {[
                ['home.demo.stageInquiry', 'home.demo.statusDone'],
                ['home.demo.stageQuoted', 'home.demo.statusActive'],
                ['home.demo.stageOrdered', 'home.demo.statusPending'],
                ['home.demo.stageShipped', 'home.demo.statusPending'],
                ['home.demo.stagePaid', 'home.demo.statusPending'],
              ].map(([stageKey, statusKey], i) => (
                <li key={stageKey} className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white">{i + 1}</span>
                  <span className="flex-1 text-sm font-medium text-ink">{t(stageKey)}</span>
                  <span className="text-xs text-slate-500">{t(statusKey)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm leading-6 text-slate-500">{t('home.demo.followNote')}</p>
          </div>
        ) : null}
      </div>
    </Card>
  )
}

function SectionHeading({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold text-brand-600">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">{title}</h2>
      {desc ? <p className="mt-3 text-slate-600">{desc}</p> : null}
    </div>
  )
}

export function HomePage() {
  const { t, locale } = useI18n()
  const vars = pricingVars(t)
  const [quickStartOpen, setQuickStartOpen] = useState(false)

  return (
    <main>
      {/* ───────── 1. Hero ───────── */}
      <section className="border-b border-line/70 bg-white">
        <div className="mx-auto grid max-w-shell items-center gap-12 px-5 py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-28">
          <div>
            <Badge><Sparkles className="me-1.5 h-3.5 w-3.5" />{t('home.badge')}</Badge>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-5xl">{t('home.title')}</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">{t('home.subtitle')}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => setQuickStartOpen(true)}>{t('home.ctaStart')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Button>
              <Button asChild size="lg" variant="outline"><a href="#pain">{t('home.ctaSeeProblems')}</a></Button>
            </div>
            <div className="mt-8 grid gap-2 text-sm text-slate-500">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />{t('home.trust1')}</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />{t('home.trust2', vars)}</span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-xl">
            <WorkbenchDemo />
          </div>
        </div>
      </section>

      {/* ───────── 2. 三个核心痛点 ───────── */}
      <section id="pain" className="bg-paper">
        <div className="mx-auto max-w-shell px-5 py-20 lg:px-8">
          <Reveal>
            <SectionHeading eyebrow={t('home.painEyebrow')} title={t('home.painTitle')} desc={t('home.painDesc')} />
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {painPoints.map((item, i) => {
              const Icon = item.icon
              return (
                <Reveal key={item.titleKey} delay={i * 70}>
                  <div className="h-full rounded-card border border-line bg-white p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-fast hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                    <h3 className="mt-5 text-lg font-semibold text-ink">{t(item.titleKey)}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{t(item.textKey)}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ───────── 3. 三个核心工具 ───────── */}
      <section className="bg-white">
        <div className="mx-auto max-w-shell px-5 py-20 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeading eyebrow={t('home.toolsEyebrow')} title={t('home.toolsTitle')} />
              <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/quote">{t('home.toolsCta')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link></Button>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {coreTools.map((tool, i) => {
              const Icon = tool.icon
              return (
                <Reveal key={tool.titleKey} delay={i * 70}>
                  <Link
                    to={tool.to}
                    className="group flex h-full flex-col rounded-card border border-line bg-white p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-fast hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      {tool.tagKey ? <span className="rounded-full bg-brand-600 px-2.5 py-1 text-xs font-medium text-white">{t(tool.tagKey)}</span> : null}
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-ink group-hover:text-brand-700">{t(tool.titleKey)}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{t(tool.descKey)}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600">{t('home.toolsCta')}<ArrowRight className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-1 rtl:rotate-180" /></span>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ───────── 3.5 常用入口（工具箱快捷） ───────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-5 lg:px-8">
          <ToolShortcuts />
        </div>
      </section>

      {/* ───────── 4. 会员方案 ───────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-5 py-20 lg:px-8">
          <Reveal>
            <SectionHeading eyebrow={t('home.pricingEyebrow')} title={t('home.pricingTitle')} desc={t('home.pricingDesc', vars)} />
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {homePlans.map((plan, i) => (
              <Reveal key={plan.id} delay={i * 70}>
                <Card className={`h-full bg-white ${plan.highlight ? 'relative border-brand-500 ring-2 ring-brand-100' : ''}`}>
                  {plan.highlight ? <Badge className="absolute -top-3 start-5 bg-brand-600 text-white">{t('plan.bestValue')}</Badge> : null}
                  <div className="p-5 pb-3">
                    <h3 className="text-xl font-semibold text-ink">{t(`plan.${plan.id}.name`)}</h3>
                    <p className="mt-2 text-sm text-slate-500">{t(`plan.${plan.id}.note`)}</p>
                  </div>
                  <div className="p-5 pt-2">
                    <p><span className="num text-4xl font-semibold tracking-tight text-ink">¥{formatAmount(plan.amountCny, locale)}</span><span className="ms-1 text-sm text-slate-500">{t(`pricing.${plan.id === 'monthly' ? 'perMonth' : plan.id === 'yearly' ? 'perYear' : 'oneTime'}`)}</span></p>
                    <ul className="mt-6 space-y-3 text-sm text-slate-600">
                      {['home.planFeature1', 'home.planFeature2', 'home.planFeature3', 'home.planFeature4']
                        .concat(plan.id === 'lifetime' ? [] : ['home.planFeatureFuture'])
                        .map((key) => <li key={key} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />{t(key)}</li>)}
                      {plan.id === 'lifetime' ? <li className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />{t('pricing.lifetimeScope')}</li> : null}
                    </ul>
                    <Button asChild className="mt-7 w-full"><Link to="/membership">{t('home.planCta', { name: t(`plan.${plan.id}.name`) })}</Link></Button>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-center text-sm leading-7 text-slate-500">
            {t('home.pricingNote1')}<strong className="font-semibold text-slate-600">{t('home.pricingNoteStrong')}</strong>
            {t('home.pricingNote2', vars)}
            <strong className="font-semibold text-slate-600">{t('home.pricingNoteStrong2')}</strong>
            {t('home.pricingNote3')}
          </p>
        </div>
      </section>

      {/* ───────── 5. 私人定制 CTA ───────── */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-shell px-5 py-20 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-emerald-200"><TrendingUp className="h-4 w-4" aria-hidden="true" />{t('home.customBadge')}</span>
              <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{t('home.customTitle')}</h2>
              <p className="mt-4 text-lg leading-8 text-white/75">{t('home.customText')}</p>
            </div>
          </Reveal>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary"><Link to="/about">{t('home.customCta1')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link></Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10"><Link to="/contact">{t('home.customCta2')}</Link></Button>
          </div>
        </div>
      </section>

      {/* ───────── 6. 结尾 CTA ───────── */}
      <section className="bg-brand-600">
        <div className="mx-auto max-w-shell px-5 py-16 text-center lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight text-white">{t('home.finalTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">{t('home.finalText', vars)}</p>
          <div className="mt-7 flex justify-center">
            <Button asChild size="lg" variant="secondary"><Link to="/documents">{t('home.finalCta', vars)}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link></Button>
          </div>
        </div>
      </section>

      <QuickStartDialog open={quickStartOpen} onClose={() => setQuickStartOpen(false)} />
    </main>
  )
}
