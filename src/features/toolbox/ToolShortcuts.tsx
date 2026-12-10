import { Box, Boxes, Calculator, Container, ExternalLink, PackageSearch, ShipWheel } from 'lucide-react'
import { Card } from '../../components/ui/card'
import { useI18n } from '../../i18n'

const tools = [
  { icon: ShipWheel, nameKey: 'shortcuts.incoterms', noteKey: 'shortcuts.incotermsNote', href: 'https://iccwbo.org/business-solutions/incoterms-rules/' },
  { icon: PackageSearch, nameKey: 'shortcuts.hs', noteKey: 'shortcuts.hsNote', href: 'http://online.customs.gov.cn/' },
  { icon: Container, nameKey: 'shortcuts.container', noteKey: 'shortcuts.containerNote', href: 'https://www.maersk.com/support/faqs/container-dimensions' },
  { icon: Box, nameKey: 'shortcuts.tracking', noteKey: 'shortcuts.trackingNote', href: 'https://www.17track.net/zh-cn' },
  { icon: Calculator, nameKey: 'shortcuts.quote', noteKey: 'shortcuts.quoteNote', href: '/quote' },
  { icon: Boxes, nameKey: 'shortcuts.carton', noteKey: 'shortcuts.cartonNote', href: '/carton-cbm' },
]

export function ToolShortcuts() {
  const { t } = useI18n()
  return (
    <section className="mt-14">
      <p className="text-sm font-semibold text-brand-600">{t('shortcuts.eyebrow')}</p>
      <h2 className="mt-1 text-2xl font-semibold">{t('shortcuts.title')}</h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map(({ icon: Icon, ...tool }) => (
          <a key={tool.nameKey} href={tool.href} target={tool.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="group">
            <Card className="h-full p-4 shadow-none transition group-hover:-translate-y-1 group-hover:border-brand-200 group-hover:shadow-soft">
              <div className="flex items-center justify-between"><Icon className="h-5 w-5 text-brand-600" /><ExternalLink className="h-3.5 w-3.5 text-slate-300" /></div>
              <h3 className="mt-7 font-semibold">{t(tool.nameKey)}</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">{t(tool.noteKey)}</p>
              {tool.href.startsWith('http') ? <p className="mt-3 text-[10px] text-slate-400">{t('shortcuts.external')}</p> : null}
            </Card>
          </a>
        ))}
      </div>
    </section>
  )
}
