// 营销页面布局：首页 / 关于 / 联系 / 会员 等公共页面使用。
// 轻量顶部导航，不显示世界时间条；底部带站点页脚。
import { Box, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '../ui/button'
import { LanguageSwitcher } from '../LanguageSwitcher'
import { MobileMenuButton } from '../Sidebar'
import { ThemeToggle } from '../../features/theme/ThemeToggle'
import { useI18n } from '../../i18n'

export function MarketingLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/quote', label: t('nav.tools') },
    { to: '/membership', label: t('nav.pricing') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a href="#main-content" className="sr-only z-[100] rounded-lg bg-white px-4 py-3 text-sm font-semibold text-brand-700 shadow-pop focus:not-sr-only focus:fixed focus:start-4 focus:top-4">{t('a11y.skip')}</a>
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-lg print:hidden">
        <div className="mx-auto flex h-16 max-w-shell items-center justify-between gap-3 px-4 lg:px-8">
          <div className="flex items-center gap-2">
            <MobileMenuButton onClick={() => setOpen(true)} />
            <Link to="/" className="flex items-center gap-2" aria-label={t('brand.name')}>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-soft">
                <Box className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap text-sm font-semibold sm:text-base">{t('brand.name')}</span>
            </Link>
            <span className="hidden sm:block"><ThemeToggle /></span>
          </div>
          <nav className="hidden items-center gap-1 md:flex" aria-label={t('a11y.topNav')}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={'end' in link ? link.end : undefined}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${isActive ? 'text-brand-700' : 'text-slate-600 hover:text-ink'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <LanguageSwitcher />
            <Button asChild size="sm">
              <Link to="/documents">{t('nav.startFree')}</Link>
            </Button>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>

      <footer className="border-t border-line bg-white px-5 py-8 text-center text-xs text-slate-500 print:hidden">
        {t('brand.footer')}
      </footer>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={t('a11y.menu')}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute start-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-pop">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><Box className="h-5 w-5" aria-hidden="true" /></span>
                <span className="font-semibold">{t('brand.name')}</span>
              </Link>
              <button type="button" onClick={() => setOpen(false)} aria-label={t('a11y.closeMenu')} className="rounded-lg p-2 text-slate-500 transition-colors duration-fast hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-4" aria-label={t('a11y.menu')}>
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={'end' in link ? link.end : undefined}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Button asChild className="mt-3 w-full"><Link to="/documents" onClick={() => setOpen(false)}>{t('nav.startFree')}</Link></Button>
            </nav>
            <div className="flex items-center gap-2 border-t border-slate-100 px-3 py-3">
              <LanguageSwitcher variant="sheet" className="flex-1" />
              <ThemeToggle />
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
