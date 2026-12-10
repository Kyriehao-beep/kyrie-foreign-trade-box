import { Sparkles } from 'lucide-react'
import { type ReactNode } from 'react'
import { Link, Outlet, Route, Routes } from 'react-router-dom'
import { Button } from './components/ui/button'
import { MarketingLayout } from './components/layout/MarketingLayout'
import { WorkbenchLayout } from './components/layout/WorkbenchLayout'
import { MembershipProvider, useMembership } from './features/membership/MembershipContext'
import { WECHAT_ID } from './features/membership/staticConfig'
import { pricingVars } from './i18n/pricing'
import { useI18n } from './i18n'
import { DocumentCenterPage } from './pages/DocumentCenterPage'
import { FollowUpPage } from './pages/FollowUpPage'
import { AuthPage } from './pages/AuthPage'
import { AdminPage } from './pages/AdminPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { MembershipPage } from './pages/MembershipPage'
import { QuotePage } from './pages/QuotePage'
import { ExchangePage } from './pages/ExchangePage'
import { WorldTimePage } from './pages/WorldTimePage'
import { CartonCbmPage } from './pages/CartonCbmPage'
import ContactPage from './pages/ContactPage'
import AboutPage from './pages/AboutPage'
import { UnlockPage } from './pages/UnlockPage'

export function ProtectedFeature({ children }: { children: ReactNode }) {
  const { snapshot, loading } = useMembership()
  const { t } = useI18n()
  const vars = pricingVars(t)

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center text-sm text-slate-500 print:hidden">
        {t('gate.loading')}
      </div>
    )
  }
  const { entitlement } = snapshot
  if (entitlement.hasAccess) return <>{children}</>
  if (entitlement.phase === 'unavailable') {
    return <FeatureGate title={t('gate.unavailableTitle')} desc={t('gate.unavailableDesc')} />
  }
  const expired = entitlement.phase === 'expired'
  return (
    <FeatureGate
      title={expired ? t('gate.expiredTitle') : t('gate.trialTitle', vars)}
      desc={expired ? t('gate.expiredDesc', vars) : t('gate.trialDesc', vars)}
    />
  )
}

function FeatureGate({ title, desc }: { title: string; desc: string }) {
  const { t } = useI18n()
  return (
    <main className="mx-auto max-w-2xl px-5 py-16 text-center print:hidden">
      <div className="rounded-panel border border-slate-200 bg-white p-8 shadow-soft">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-ink">{title}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">{desc}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link to="/membership">{t('gate.viewPricing')}</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/auth">{t('gate.login')}</Link></Button>
        </div>
        <p className="mt-5 text-xs text-slate-400">{t('gate.paymentNote', { wechat: WECHAT_ID })}</p>
      </div>
    </main>
  )
}

function Marketing() {
  return <MarketingLayout><Outlet /></MarketingLayout>
}

function Workbench() {
  return <WorkbenchLayout><Outlet /></WorkbenchLayout>
}

function NotFound() {
  const { t } = useI18n()
  return (
    <main className="mx-auto min-h-[70vh] max-w-3xl px-5 py-20 text-center">
      <h1 className="text-4xl font-semibold">{t('notFound.title')}</h1>
      <Button asChild className="mt-6"><Link to="/">{t('notFound.cta')}</Link></Button>
    </main>
  )
}

export function App() {
  return (
    <MembershipProvider>
      <Routes>
        {/* 营销页：轻量导航，无世界时间条 */}
        <Route element={<Marketing />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/membership" element={<MembershipPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/checkout/:plan" element={<CheckoutPage />} />
          <Route path="/unlock" element={<UnlockPage />} />
        </Route>

        {/* 工作台：可折叠侧栏 + 世界时间条 + 移动底栏 */}
        <Route element={<Workbench />}>
          <Route path="/documents" element={<ProtectedFeature><DocumentCenterPage /></ProtectedFeature>} />
          <Route path="/follow-up" element={<ProtectedFeature><FollowUpPage /></ProtectedFeature>} />
          <Route path="/quote" element={<ProtectedFeature><QuotePage /></ProtectedFeature>} />
          <Route path="/exchange" element={<ProtectedFeature><ExchangePage /></ProtectedFeature>} />
          <Route path="/world" element={<ProtectedFeature><WorldTimePage /></ProtectedFeature>} />
          <Route path="/carton-cbm" element={<ProtectedFeature><CartonCbmPage /></ProtectedFeature>} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </MembershipProvider>
  )
}
