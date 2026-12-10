import { Check, Crown, WalletCards } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { useMembership } from '../features/membership/MembershipContext'
import { PLANS } from '../features/membership/staticConfig'
import type { PlanSummary } from '../features/membership/types'
import { useI18n } from '../i18n'
import { formatAmount, pricingVars } from '../i18n/pricing'

// 价格以 staticConfig 为唯一来源；这里的 fallback 直接复用，避免两处口径不一致。
const fallbackPlans: PlanSummary[] = PLANS

const PHASE_KEYS: Record<string, string> = {
  anonymous: 'membership.phaseAnonymous',
  trialing: 'membership.phaseTrialing',
  expired: 'membership.phaseExpired',
  active_monthly: 'membership.phaseMonthly',
  active_yearly: 'membership.phaseYearly',
  active_lifetime: 'membership.phaseLifetime',
  suspended: 'membership.phaseSuspended',
  admin: 'membership.phaseAdmin',
  unavailable: 'membership.phaseUnavailable',
}

export function MembershipPage() {
  const { snapshot, getPlans } = useMembership()
  const { t, locale } = useI18n()
  const vars = pricingVars(t)
  const [plans, setPlans] = useState(fallbackPlans)
  useEffect(() => { void getPlans().then(setPlans).catch(() => undefined) }, [getPlans])

  // 仅展示当前设备状态，不暗示存在线上账号（当前未实现真实鉴权）。
  const deviceStatusLabel = (() => {
    const phase = snapshot.entitlement.phase
    if (phase === 'trialing') return t('membership.deviceTrialing')
    if (phase === 'expired') return t('membership.deviceExpired')
    if (phase === 'anonymous') return t('membership.deviceAnonymous')
    return t('membership.deviceUnknown', { phase: t(PHASE_KEYS[phase] ?? 'membership.phaseUnavailable') })
  })()

  const suffixKey = (id: PlanSummary['id']) => (id === 'monthly' ? 'pricing.perMonth' : id === 'yearly' ? 'pricing.perYear' : 'pricing.oneTime')

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
      <section className="mx-auto max-w-3xl text-center">
        <Badge>{t('membership.badge')}</Badge>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{t('membership.title')}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">
          {t('membership.desc', vars)}
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500">
          {t('membership.desc2', vars)}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2"><Badge className="bg-white text-slate-700">{deviceStatusLabel}</Badge></div>
      </section>

      <section className="mt-12 grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => <Card key={plan.id} className={plan.id === 'yearly' ? 'relative border-brand-500 ring-2 ring-brand-100' : ''}>
          {plan.id === 'yearly' ? <Badge className="absolute -top-3 start-5 bg-brand-600 text-white">{t('plan.bestForLongTerm')}</Badge> : null}
          <CardHeader><div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{t(`plan.${plan.id}.name`)}</h2><WalletCards className="h-5 w-5 text-brand-600" /></div><p className="mt-2 text-sm text-slate-500">{t(`plan.${plan.id}.note`)}</p></CardHeader>
          <CardContent><p><span className="text-4xl font-semibold tracking-tight">¥{formatAmount(plan.amountCny, locale)}</span><span className="ms-1 text-sm text-slate-500">{t(suffixKey(plan.id))}</span></p>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {['home.planFeature1', 'home.planFeature2', 'home.planFeature3', 'home.planFeature4']
                .concat(plan.id === 'lifetime' ? [] : ['home.planFeatureFuture'])
                .map((key) => <li className="flex gap-2" key={key}><Check className="h-4 w-4 shrink-0 text-brand-600" />{t(key)}</li>)}
              {plan.id === 'lifetime' ? <li className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-brand-600" />{t('pricing.lifetimeScope')}</li> : null}
            </ul>
            <Button asChild className="mt-7 w-full"><Link to={snapshot.user ? `/checkout/${plan.id}` : '/auth'}>{snapshot.user ? t('membership.choose') : t('membership.loginToBuy')}</Link></Button>
          </CardContent>
        </Card>)}
      </section>

      <section className="mt-14">
        <Card><CardHeader><div className="flex items-center gap-3"><Crown className="h-6 w-6 text-ocean" /><div><h2 className="text-xl font-semibold">{t('membership.lifetimeTitle')}</h2><p className="text-sm text-slate-500">{t('pricing.lifetimeScope')}</p></div></div></CardHeader><CardContent><p className="text-sm leading-6 text-slate-600">{t('membership.lifetimeText', vars)}</p></CardContent></Card>
      </section>
    </main>
  )
}
