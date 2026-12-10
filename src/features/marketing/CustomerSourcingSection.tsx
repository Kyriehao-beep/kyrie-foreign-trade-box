import { Check, Factory, Users } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'

// 客户开发与供应商寻源 · 定制服务推广段。
// 注意：本段是「定制服务」推广，不是公共工具箱功能；不实现任何真实搜索 / 抓取 / API / AI。
// 面板使用固定深绿（#0f3a31），内部文字使用固定浅色与白色卡片，确保在亮/暗两种主题下都清晰可读
// （dark.css 只覆盖中性/品牌 token，不会覆盖这里的任意值类与 emerald-* 类）。

const SCENARIO_A_TYPES = ['sourcing.typeRetail', 'sourcing.typeDistributor', 'sourcing.typeWholesaler', 'sourcing.typeImporter', 'sourcing.typeBrand', 'sourcing.typeProject']
const SCENARIO_B_TYPES = ['sourcing.typeFactory', 'sourcing.typeMaterial', 'sourcing.typeParts', 'sourcing.typeOem', 'sourcing.typePackaging', 'sourcing.typeLogistics']
const CAPABILITIES = [
  'sourcing.cap1', 'sourcing.cap2', 'sourcing.cap3', 'sourcing.cap4', 'sourcing.cap5',
  'sourcing.cap6', 'sourcing.cap7', 'sourcing.cap8', 'sourcing.cap9', 'sourcing.cap10',
]

export function CustomerSourcingSection({
  onOpenWeChat,
  onScrollToServices,
}: {
  onOpenWeChat: (note: string) => void
  onScrollToServices: () => void
}) {
  const { t } = useI18n()

  return (
    <section className="py-9 lg:py-12">
      <div className="mx-auto max-w-shell px-5 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-[#0f3a31] p-6 text-white sm:p-9">
          {/* eyebrow + 可见徽标：明确是定制服务、当前不是公共工具 */}
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-semibold text-emerald-300">{t('sourcing.eyebrow')}</p>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
              {t('sourcing.badge')}
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {t('sourcing.title')}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/90">
            {t('sourcing.desc')}
          </p>

          {/* 两个业务场景：桌面并排、移动垂直堆叠 */}
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {/* 场景 A：目标客户开发 */}
            <div className="rounded-2xl bg-white p-5">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#0f3a31]" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-[#0f3a31]">{t('sourcing.scenarioA')}</h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#374151]">{t('sourcing.scenarioADesc')}</p>
              <ul className="mt-3 space-y-1.5">
                {SCENARIO_A_TYPES.map((key) => (
                  <li key={key} className="flex items-center gap-2 text-sm text-[#374151]">
                    <Check className="h-4 w-4 shrink-0 text-[#0f3a31]" aria-hidden="true" />
                    {t(key)}
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-lg bg-[#f1f5f4] p-3 text-xs leading-5 text-[#4b5563]">
                {t('sourcing.scenarioANote')}
              </p>
            </div>

            {/* 场景 B：供应商与工厂寻源 */}
            <div className="rounded-2xl bg-white p-5">
              <div className="flex items-center gap-2">
                <Factory className="h-5 w-5 text-[#0f3a31]" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-[#0f3a31]">{t('sourcing.scenarioB')}</h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#374151]">{t('sourcing.scenarioBDesc')}</p>
              <ul className="mt-3 space-y-1.5">
                {SCENARIO_B_TYPES.map((key) => (
                  <li key={key} className="flex items-center gap-2 text-sm text-[#374151]">
                    <Check className="h-4 w-4 shrink-0 text-[#0f3a31]" aria-hidden="true" />
                    {t(key)}
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-lg bg-[#f1f5f4] p-3 text-xs leading-5 text-[#4b5563]">
                {t('sourcing.scenarioBNote')}
              </p>
            </div>
          </div>

          {/* 可定制能力（紧凑标签，移动端自动换行，不进窄多列） */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-emerald-200">{t('sourcing.capTitle')}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {CAPABILITIES.map((key) => (
                <li key={key} className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-emerald-50">
                  {t(key)}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-5 text-emerald-100/80">
              {t('sourcing.capNote')}
            </p>
          </div>

          {/* 诚实信任声明（无需 tooltip / 弹窗即可见） */}
          <p className="mt-5 rounded-xl border border-white/15 bg-white/5 p-4 text-sm leading-6 text-emerald-50">
            {t('sourcing.honesty')}
          </p>

          {/* 转化 CTA */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="button"
              size="lg"
              variant="secondary"
              className="w-full sm:w-auto"
              onClick={() => onOpenWeChat(t('sourcing.note'))}
            >
              {t('sourcing.cta1')}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 sm:w-auto"
              onClick={onScrollToServices}
            >
              {t('sourcing.cta2')}
            </Button>
          </div>

          <p className="mt-3 text-xs text-emerald-100/70">
            {t('sourcing.prep')}
          </p>
        </div>
      </div>
    </section>
  )
}
