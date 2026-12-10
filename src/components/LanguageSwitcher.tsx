// 语言切换器。
// 三个落点：营销页顶栏、工作台侧栏底部、手机端「更多」面板。
// 用原生 button + 绝对定位菜单，避免为一个下拉引入额外依赖。
import { Check, Globe2, Languages } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { LOCALES, useI18n, type Locale } from '../i18n'
import { cn } from '../lib/utils'

type Variant = 'header' | 'sidebar' | 'sheet'

interface Props {
  variant?: Variant
  className?: string
  /** 菜单向上展开（侧栏底部、手机底栏用） */
  align?: 'start' | 'end'
  direction?: 'down' | 'up'
}

export function LanguageSwitcher({ variant = 'header', className, align = 'end', direction = 'down' }: Props) {
  const { locale, setLocale, t } = useI18n()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const current = LOCALES.find((item) => item.code === locale) ?? LOCALES[0]

  function choose(next: Locale) {
    setLocale(next)
    setOpen(false)
  }

  const triggerClass =
    variant === 'sheet'
      ? 'flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 transition-colors duration-fast hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
      : variant === 'sidebar'
        ? 'flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-medium text-slate-500 transition-colors duration-fast hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
        : 'flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 transition-colors duration-fast hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('a11y.language')}: ${current.native}`}
        className={triggerClass}
      >
        {variant === 'sheet' ? <Languages className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> : <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
        {variant === 'sidebar' ? (
          <span>{current.short}</span>
        ) : variant === 'sheet' ? (
          <span className="flex-1 text-start">{current.native}</span>
        ) : (
          <>
            <span className="hidden sm:inline">{current.native}</span>
            <span className="sm:hidden">{current.short}</span>
          </>
        )}
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-label={t('a11y.language')}
          className={cn(
            'absolute z-50 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-pop',
            direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2',
            align === 'end' ? 'end-0' : 'start-0',
          )}
        >
          {LOCALES.map((item) => {
            const active = item.code === locale
            return (
              <li key={item.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => choose(item.code)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors duration-fast',
                    active ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-600 hover:bg-slate-50',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-6 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.short}</span>
                    <span>{item.native}</span>
                  </span>
                  {active ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
