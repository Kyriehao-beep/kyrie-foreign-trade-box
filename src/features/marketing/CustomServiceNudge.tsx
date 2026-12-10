import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'
import { markServicePromptShown, shouldShowServicePrompt } from './servicePromptSession'

/**
 * 上下文定制服务转化提示：非阻断内联卡片。
 * 仅在「完成一次有价值动作」后由父组件挂载，且同一会话只会出现一次。
 */
export function CustomServiceNudge({ onDismiss }: { onDismiss?: () => void }) {
  const { t } = useI18n()
  const [visible, setVisible] = useState(() => {
    if (!shouldShowServicePrompt()) return false
    markServicePromptShown()
    return true
  })

  if (!visible) return null

  const close = () => {
    markServicePromptShown()
    setVisible(false)
    onDismiss?.()
  }

  return (
    <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-4" role="note" aria-label={t('nudge.aria')}>
      <p className="text-sm font-semibold text-ink">{t('nudge.title')}</p>
      <p className="mt-1 text-xs leading-6 text-slate-600">{t('nudge.desc')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link to="/about" onClick={close}>
            {t('nudge.cta')}
          </Link>
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={close}>
          {t('nudge.dismiss')}
        </Button>
      </div>
    </div>
  )
}
