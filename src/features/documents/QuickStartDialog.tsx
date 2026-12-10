import { ArrowRight, Calculator, Eye, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AccessibleModal } from '../../components/ui/AccessibleModal'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'

type QuickStartChoice = 'sample' | 'blank' | 'quote'

const CHOICES: { id: QuickStartChoice; icon: typeof Eye; titleKey: string; descKey: string }[] = [
  { id: 'sample', icon: Eye, titleKey: 'quickStart.sampleTitle', descKey: 'quickStart.sampleDesc' },
  { id: 'blank', icon: FileText, titleKey: 'quickStart.blankTitle', descKey: 'quickStart.blankDesc' },
  { id: 'quote', icon: Calculator, titleKey: 'quickStart.quoteTitle', descKey: 'quickStart.quoteDesc' },
]

export function QuickStartDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { t } = useI18n()

  const go = (id: QuickStartChoice) => {
    onClose()
    if (id === 'sample') navigate('/documents?sample=qt')
    else if (id === 'blank') navigate('/documents')
    else navigate('/quote')
  }

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      labelledBy="quick-start-title"
      className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-pop"
    >
      <h2 id="quick-start-title" className="text-lg font-bold text-ink">
        {t('quickStart.title')}
      </h2>
      <p className="mt-1 text-sm text-slate-500">{t('quickStart.subtitle')}</p>
      <div className="mt-4 space-y-2">
        {CHOICES.map((choice) => {
          const Icon = choice.icon
          return (
            <button
              key={choice.id}
              type="button"
              onClick={() => go(choice.id)}
              className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-4 text-start transition-colors duration-fast hover:border-brand-200 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">{t(choice.titleKey)}</span>
                <span className="block text-xs text-slate-500">{t(choice.descKey)}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 rtl:rotate-180" aria-hidden="true" />
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex justify-end">
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          {t('quickStart.later')}
        </Button>
      </div>
    </AccessibleModal>
  )
}
