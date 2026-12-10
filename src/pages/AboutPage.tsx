import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calculator, FileText, MessageCircle, Sparkles, Users, Workflow, X } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Reveal } from '../components/Reveal'
import { WECHAT_QR_BASE64 } from '../assets/qrCodes'
import { CustomerSourcingSection } from '../features/marketing/CustomerSourcingSection'
import { useI18n } from '../i18n'

// 微信联系信息（真实数据，与联系页保持一致）。昵称不翻译。
const WECHAT = { name: 'Kyrie', note: '（**阳）· 中国香港' }

/* ── 三个痛点 → 改造结果 ───────────────────────────── */
const PAIN_POINTS = [
  { icon: Calculator, painKey: 'about.pain1Pain', resultKey: 'about.pain1Result' },
  { icon: FileText, painKey: 'about.pain2Pain', resultKey: 'about.pain2Result' },
  { icon: Users, painKey: 'about.pain3Pain', resultKey: 'about.pain3Result' },
]

/* ── 三类服务（均为付费 / 按项目报价，不与免费咨询混在同一组）──────────── */
const SERVICES = [
  { icon: FileText, titleKey: 'about.service1Title', priceKey: 'about.service1Price', unitKey: 'about.service1Unit', descKey: 'about.service1Desc' },
  { icon: Users, titleKey: 'about.service2Title', priceKey: 'about.service2Price', unitKey: 'about.service2Unit', descKey: 'about.service2Desc' },
  { icon: Sparkles, titleKey: 'about.service3Title', priceKey: 'about.service3Price', descKey: 'about.service3Desc', noteKey: 'about.service3Note' },
]

/* ── 合作过程 ───────────────────────────── */
const PROCESS = ['about.process1', 'about.process2', 'about.process3', 'about.process4']

/* ── 微信二维码弹窗（仅在点击咨询后显示，减少首屏干扰）──────────── */
function WeChatModal({ open, onClose, note }: { open: boolean; onClose: () => void; note?: string }) {
  const { t } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="presentation">
      <div className="absolute inset-0 bg-slate-900/50" aria-hidden="true" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wechat-modal-title"
        className="relative z-10 w-full max-w-sm rounded-t-2xl bg-white p-6 shadow-pop sm:rounded-2xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t('a11y.closeMenu')}
          className="absolute end-4 top-4 grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition-colors duration-fast hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 id="wechat-modal-title" className="text-lg font-bold text-ink">{t('about.wechatTitle')}</h2>
        <p className="mt-1 text-sm text-slate-500">{t('about.wechatSubtitle')}</p>

        <div className="mt-4 rounded-xl border border-line bg-slate-50/60 p-4 text-center">
          <img
            src={WECHAT_QR_BASE64}
            alt={t('about.wechatAlt')}
            className="mx-auto h-52 w-52 rounded-lg object-contain"
          />
        </div>

        <p className="mt-3 text-center text-sm font-medium text-ink">{t('contact.qrWechat', { name: WECHAT.name })}</p>
        <p className="mt-1 text-center text-xs text-slate-500">
          {note ?? t('about.wechatNote')}
        </p>
      </div>
    </div>
  )
}

export default function AboutPage() {
  const { t } = useI18n()
  const [wechatOpen, setWechatOpen] = useState(false)
  const [wechatNote, setWechatNote] = useState<string | undefined>(undefined)
  const servicesRef = useRef<HTMLElement>(null)

  const openWechat = (note?: string) => {
    setWechatNote(note)
    setWechatOpen(true)
  }

  const scrollToServices = () => {
    const el = servicesRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <main>
      {/* ───────── 1. Hero（首屏直接看到结果、服务方向、咨询按钮）───────── */}
      <section className="border-b border-line/70 bg-white">
        <div className="mx-auto grid max-w-shell items-center gap-8 px-5 py-9 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-14">
          <div>
            <Badge><Sparkles className="me-1.5 h-3.5 w-3.5" />{t('about.badge')}</Badge>

            <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl lg:text-4xl">
              {t('about.title')}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {t('about.subtitle')}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button size="lg" type="button" onClick={() => openWechat()}>
                <MessageCircle className="h-4 w-4" />
                {t('about.cta1')}
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/">
                  {t('about.cta2')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </Button>
            </div>
          </div>

          {/* 右栏：结果示例，让首屏直接看到「做成之后长什么样」 */}
          <Card className="overflow-hidden p-0">
            <div className="flex items-center gap-2 border-b border-line bg-brand-50/60 px-5 py-3">
              <Workflow className="h-4 w-4 text-brand-600" />
              <span className="text-xs font-semibold text-brand-700">{t('about.beforeAfter')}</span>
            </div>
            <div className="grid grid-cols-2 divide-x divide-line rtl:divide-x-reverse">
              <div className="p-4">
                <p className="text-xs font-medium text-slate-400">{t('about.before')}</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">{t('about.beforeText')}</p>
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-brand-600">{t('about.after')}</p>
                <p className="mt-2 text-sm leading-6 text-ink">{t('about.afterText')}</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* ───────── 2. 三个痛点与结果 ───────── */}
      <section className="py-9 lg:py-12">
        <div className="mx-auto max-w-shell px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-brand-600">{t('about.painEyebrow')}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t('about.painTitle')}</h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PAIN_POINTS.map((pp, i) => {
              const Icon = pp.icon
              return (
                <Reveal key={pp.painKey} delay={i * 80} as="article">
                  <Card className="flex h-full flex-col p-4 transition-[transform,box-shadow,border-color] duration-fast hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 font-semibold text-ink">{t(pp.painKey)}</h3>
                    <p className="mt-2 text-sm font-medium text-brand-700">→ {t(pp.resultKey)}</p>
                  </Card>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ───────── 3. 三类服务 ───────── */}
      <section id="services" ref={servicesRef} className="scroll-mt-24 border-y border-line/70 bg-slate-50/50 py-9 lg:py-12">
        <div className="mx-auto max-w-shell px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-brand-600">{t('about.servicesEyebrow')}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t('about.servicesTitle')}</h2>
            <p className="mt-3 text-slate-600">{t('about.servicesDesc')}</p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => {
              const Icon = s.icon
              return (
                <Reveal key={s.titleKey} delay={i * 80} as="article">
                  <Card className="flex h-full flex-col p-4 transition-[transform,box-shadow,border-color] duration-fast hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 font-semibold text-ink">{t(s.titleKey)}</h3>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-ink">{t(s.priceKey)}</span>
                      {s.unitKey ? <span className="text-sm text-slate-500">{t(s.unitKey)}</span> : null}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{t(s.descKey)}</p>

                    {s.noteKey ? (
                      <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                        {t(s.noteKey)}
                      </p>
                    ) : null}
                  </Card>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ───────── 3.5 客户开发与供应商寻源（定制服务推广）───────── */}
      <CustomerSourcingSection onOpenWeChat={openWechat} onScrollToServices={scrollToServices} />

      {/* ───────── 4. 合作过程 ───────── */}
      <section className="py-9 lg:py-12">
        <div className="mx-auto max-w-shell px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-brand-600">{t('about.processEyebrow')}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t('about.processTitle')}</h2>
          </div>

          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((stepKey, i) => (
              <li key={stepKey}>
                <Card className="flex h-full items-start gap-3 p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-ink">{t(stepKey)}</p>
                    {i === 1 ? <p className="mt-1 text-xs text-slate-500">{t('about.process2Note')}</p> : null}
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── 5. 最终 CTA ───────── */}
      <section className="pb-10">
        <div className="mx-auto max-w-shell px-5 lg:px-8">
          <Card className="overflow-hidden bg-brand-600 p-6 text-center text-white sm:p-10">
            <h2 className="text-xl font-bold sm:text-3xl">{t('about.finalTitle')}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/85">
              {t('about.finalText')}
            </p>
            <div className="mt-6 flex justify-center">
              <Button
                size="lg"
                variant="secondary"
                type="button"
                onClick={() => openWechat()}
              >
                <MessageCircle className="h-4 w-4" />
                {t('about.finalCta')}
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <WeChatModal open={wechatOpen} onClose={() => setWechatOpen(false)} note={wechatNote} />
    </main>
  )
}
