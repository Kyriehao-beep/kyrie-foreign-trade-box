import { Clock3, Sparkles } from 'lucide-react'
import { useMembership } from './MembershipContext'
import { TRIAL_DAYS } from './staticConfig'
import { useI18n } from '../../i18n'

export function TrialBanner() {
  const { status, loading, error } = useMembership()
  const { t } = useI18n()
  if (loading) return <div className="border-b border-brand-100 bg-brand-50 px-5 py-2.5 text-center text-xs text-brand-700 print:hidden">{t('trialBanner.verifying')}</div>

  const label =
    status.phase === '试用中'
      ? t('trialBanner.trialing', { days: status.remainingDays })
      : status.phase === '已激活'
        ? t('trialBanner.active')
        : status.phase === '已停用'
          ? t('trialBanner.suspended')
          : status.phase === '未登录'
            ? t('trialBanner.anonymous', { days: TRIAL_DAYS })
            : t('trialBanner.expired')

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-100 bg-brand-50 px-5 py-2.5 text-sm text-brand-900 print:hidden">
      <span className="flex items-center gap-2 font-medium">
        {status.phase === '试用中' ? <Clock3 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        {error || label}
      </span>
      <span className="text-xs text-brand-700">{t('trialBanner.note')}</span>
    </div>
  )
}
