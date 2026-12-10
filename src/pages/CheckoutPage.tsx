import { CreditCard, QrCode } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { useMembership } from '../features/membership/MembershipContext'
import { PLANS, WECHAT_ID } from '../features/membership/staticConfig'
import { WECHAT_PAY_BASE64 } from '../assets/qrCodes'
import type { PlanId } from '../features/membership/types'
import { useI18n } from '../i18n'
import { formatAmount } from '../i18n/pricing'

const validPlans = new Set<PlanId>(['monthly', 'yearly', 'lifetime'])

export function CheckoutPage() {
  const { plan } = useParams()
  const planId = plan as PlanId
  const { snapshot } = useMembership()
  const { t, locale } = useI18n()
  const selected = PLANS.find((p) => p.id === planId) ?? null
  const [method, setMethod] = useState<'wechat' | 'alipay'>('wechat')

  if (!validPlans.has(planId) || !selected) return <Navigate to="/membership" replace />

  return (
    <main className="mx-auto max-w-3xl px-5 py-12 lg:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold">{t('checkout.title', { plan: t(`plan.${selected.id}.name`) })}</h1>
        <p className="mt-3 text-slate-600">
          {t('checkout.amount', { amount: `¥${formatAmount(selected.amountCny, locale)}` })}
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-brand-600" />
            <div>
              <h2 className="text-xl font-semibold">{t('checkout.step1Title')}</h2>
              <p className="text-sm text-slate-500">{t('checkout.step1Desc')}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-5 flex gap-2">
            <Button type="button" variant={method === 'wechat' ? 'default' : 'outline'} onClick={() => setMethod('wechat')}>
              {t('checkout.wechatPay')}
            </Button>
            <Button type="button" variant={method === 'alipay' ? 'default' : 'outline'} onClick={() => setMethod('alipay')}>
              {t('checkout.alipay')}
            </Button>
          </div>
          {method === 'wechat' ? (
            <img
              className="mx-auto mb-4 aspect-square w-full max-w-xs rounded-2xl border border-slate-200 object-contain"
              src={WECHAT_PAY_BASE64}
              alt={t('checkout.wechatQrAlt')}
            />
          ) : (
            <div className="mx-auto mb-4 w-full max-w-xs rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              {t('checkout.alipayNote', { wechat: WECHAT_ID })}
            </div>
          )}
          <p className="text-center text-sm text-slate-600">{t('checkout.contactTip')}</p>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardContent className="p-8 text-center">
          <QrCode className="mx-auto h-10 w-10 text-brand-600" />
          <h2 className="mt-4 text-xl font-semibold">{t('checkout.step2Title')}</h2>
          <p className="mt-2 text-sm text-slate-600">
            {t('checkout.step2Desc', { wechat: WECHAT_ID, plan: t(`plan.${selected.id}.name`) })}
          </p>
          <Button asChild className="mt-6">
            <Link to="/unlock">{t('checkout.goUnlock')}</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}
