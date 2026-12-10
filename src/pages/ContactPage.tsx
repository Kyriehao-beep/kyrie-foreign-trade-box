import { ArrowRight, CheckCircle2, Mail, MessageCircle, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { WECHAT_QR_BASE64 } from '../assets/qrCodes'
import { AccessibleModal } from '../components/ui/AccessibleModal'
import { Button } from '../components/ui/button'
import { useI18n } from '../i18n'
import { pricingVars } from '../i18n/pricing'

/* ── 联系信息（真实数据）──────────────────────────── */
const CONTACT = {
  wechatName: 'Kyrie',
  email: '821625826@qq.com',
}

const SCOPE = ['contact.scope1', 'contact.scope2', 'contact.scope3', 'contact.scope4']

export default function ContactPage() {
  const { t } = useI18n()
  const vars = pricingVars(t)
  const [qrOpen, setQrOpen] = useState(false)

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* ════════ Hero ════════ */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-4 py-1 text-sm font-semibold text-brand-700">
          <Sparkles className="h-4 w-4" />
          {t('contact.eyebrow')}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t('contact.title')}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          {t('contact.subtitle')}
        </p>
      </div>

      {/* ════════ 主内容：微信（主）+ 邮箱（次）════════ */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">{t('contact.wechatTitle')}</h2>
              <p className="text-sm text-slate-500">{t('contact.qrWechat', { name: CONTACT.wechatName })}</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {t('contact.wechatDesc')}
          </p>
          <Button type="button" size="lg" className="mt-4 w-full" onClick={() => setQrOpen(true)}>
            {t('contact.wechatCta')}
          </Button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">{t('contact.emailTitle')}</h2>
              <a href={`mailto:${CONTACT.email}`} className="text-sm text-brand-700 hover:underline">
                {CONTACT.email}
              </a>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {t('contact.emailDesc')}
          </p>
          <Button asChild variant="outline" size="lg" className="mt-4 w-full">
            <a href={`mailto:${CONTACT.email}`}>{t('contact.emailCta')}</a>
          </Button>
        </div>
      </div>

      {/* ════════ 服务范围 ════════ */}
      <div className="mt-10 rounded-2xl bg-slate-900 p-6 text-white">
        <h3 className="font-bold">{t('contact.scopeTitle')}</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {SCOPE.map((key) => (
            <li key={key} className="flex items-start gap-2 text-sm text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              {t(key)}
            </li>
          ))}
        </ul>
      </div>

      {/* ════════ 底部 CTA ════════ */}
      <div className="mt-10 rounded-2xl bg-gradient-to-r from-brand-600 to-emerald-600 p-8 text-center text-white">
        <h2 className="text-xl font-bold">{t('contact.ctaTitle')}</h2>
        <p className="mt-2 text-sm text-white/80">
          {t('contact.ctaText', vars)}
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-brand-700 shadow hover:bg-slate-50"
        >
          {t('contact.ctaLink')}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>

      {/* ════════ 微信二维码弹窗（点击后显示）════════ */}
      <AccessibleModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        labelledBy="contact-qr-title"
        className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-pop"
      >
        <div className="flex items-start justify-between">
          <h2 id="contact-qr-title" className="text-lg font-bold text-ink">{t('contact.qrTitle')}</h2>
          <button
            type="button"
            onClick={() => setQrOpen(false)}
            aria-label={t('a11y.closeMenu')}
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition-colors duration-fast hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {t('contact.qrDesc')}
        </p>
        <div className="mt-4 rounded-xl border border-line bg-slate-50/60 p-4 text-center">
          <img
            src={WECHAT_QR_BASE64}
            alt={t('contact.qrAlt')}
            width={208}
            height={208}
            className="mx-auto h-52 w-52 rounded-lg object-contain"
          />
        </div>
        <p className="mt-3 text-center text-sm font-medium text-ink">
          {t('contact.qrWechat', { name: CONTACT.wechatName })}
        </p>
      </AccessibleModal>
    </div>
  )
}
