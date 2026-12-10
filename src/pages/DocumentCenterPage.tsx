import { ShieldCheck } from 'lucide-react'
import { DocumentWorkspace } from '../features/documents/DocumentWorkspace'
import { useI18n } from '../i18n'

export function DocumentCenterPage() {
  const { t } = useI18n()
  return <main><div className="border-b border-brand-100 bg-brand-50 px-5 py-3 text-center text-sm font-medium text-brand-800 print:hidden"><span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" />{t('documents.banner')}</span></div><DocumentWorkspace /></main>
}
