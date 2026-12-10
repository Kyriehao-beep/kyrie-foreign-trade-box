import { Bookmark, Check, ChevronDown, Copy, FilePlus2, FileText, History, ImagePlus, RotateCcw, Save, Sparkles, Trash2, Upload, Users, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import {
  calculateLineAmount,
  createEmptyDraft,
  createLineItem,
  DOCUMENT_TYPES,
  type DocumentDraft,
  type DocumentLanguage,
  type DocumentLayout,
  type DocumentType,
  type LineItem,
  type Party,
  type PartyTemplate,
  type TradeTerms,
  type SettlementCustoms,
} from '../../domain/documents'
import { getFollowUp, upsertFromDraft } from '../../services/followUpStore'
import { exportExcelDocument } from '../../services/excelExport'
import { exportPdfDocument } from '../../services/pdfExport'
import { clearDraft, deletePartyTemplate, loadDraft, loadPartyTemplates, saveDraft, savePartyTemplate } from '../../services/storage'
import { DocumentPreview } from './DocumentPreview'
import { DocumentPdfExportSurface } from './pdf/DocumentPdfTemplate'
import { createSampleQuotationDraft } from './sampleData'
import { CustomServiceNudge } from '../marketing/CustomServiceNudge'
import { useI18n } from '../../i18n'

// 这些中文串是草稿数据里的「核对标记」契约，不随界面语言变化，只用于匹配 reviewFields。
const REVIEW_KEYS = { sellerCompany: '卖方公司名称', buyerCompany: '买方公司名称', pod: '目的港' } as const

function Field({ label, value, onChange, type = 'text', name, review = false, reviewLabel }: { label: string; value: string | number; onChange: (value: string) => void; type?: string; name?: string; review?: boolean; reviewLabel: string }) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      <span className="mb-1.5 flex items-center gap-2">{label}{review ? <span className="rounded bg-amber-100 px-1.5 text-[10px] font-medium text-amber-700">{reviewLabel}</span> : null}</span>
      <Input aria-label={label} name={name} type={type} value={value} onChange={(event) => onChange(event.target.value)} className={review ? 'border-amber-300 bg-amber-50' : ''} />
    </label>
  )
}

function CollapsibleSection({ title, done, filled, total, defaultOpen = true, action, children }: { title: string; done: boolean; filled: number; total: number; defaultOpen?: boolean; action?: React.ReactNode; children: React.ReactNode }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center gap-2 border-b border-line bg-slate-50/50 px-4 py-2.5 print:border-none print:bg-white">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex min-h-[40px] flex-1 items-center gap-2 rounded-lg text-start text-sm font-semibold text-ink transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-fast ${open ? '' : '-rotate-90'}`} aria-hidden="true" />
          <span>{title}</span>
          {done ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700"><Check className="h-3 w-3" aria-hidden="true" />{t('doc.done')}</span>
          ) : (
            <span className="num text-[11px] text-slate-400">{t('doc.filled', { filled, total })}</span>
          )}
        </button>
        {action}
      </div>
      {open ? <div className="space-y-4 p-5 print:p-0">{children}</div> : null}
    </Card>
  )
}

export function DocumentWorkspace() {
  const { t } = useI18n()
  // 首页「体验示例报价单」通过 ?sample=qt 进入临时示例模式；示例仅在内存中，不写入本地草稿。
  const initialSample = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sample') === 'qt'
  const [sampleMode, setSampleMode] = useState(initialSample)
  const [type, setType] = useState<DocumentType>('QT')
  const [draft, setDraft] = useState<DocumentDraft>(() => (initialSample ? createSampleQuotationDraft() : (loadDraft('QT').value ?? createEmptyDraft('QT'))))
  const [showServiceNudge, setShowServiceNudge] = useState(false)
  const [saveStatus, setSaveStatus] = useState(t('doc.st.ready'))
  const [exportStatus, setExportStatus] = useState('')
  const [mobileView, setMobileView] = useState<'form' | 'preview'>('form')
  const [isPdfExporting, setIsPdfExporting] = useState(false)
  const [isExcelExporting, setIsExcelExporting] = useState(false)
  const [templates, setTemplates] = useState<PartyTemplate[]>([])
  const [templateMenu, setTemplateMenu] = useState<'seller' | 'buyer' | null>(null)
  const [recentMenu, setRecentMenu] = useState(false)
  const [clearConfirm, setClearConfirm] = useState(false)
  const [undo, setUndo] = useState<{ draft: DocumentDraft; timer: number } | null>(null)
  const pdfRootRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setTemplates(loadPartyTemplates().value) }, [])

  // 自动保存：先短暂显示「正在保存…」，落盘后显示带时间戳的「已保存 · HH:MM」。
  // 示例模式下暂停自动保存，避免覆盖用户已有的真实草稿。
  useEffect(() => {
    if (sampleMode) return
    setSaveStatus(t('doc.st.saving'))
    const timer = window.setTimeout(() => {
      const result = saveDraft({ ...draft, updatedAt: new Date().toISOString() })
      if (result.ok) {
        const now = new Date()
        const hh = String(now.getHours()).padStart(2, '0')
        const mm = String(now.getMinutes()).padStart(2, '0')
        setSaveStatus(t('doc.st.saved', { time: `${hh}:${mm}` }))
      } else {
        setSaveStatus(result.error)
      }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [draft, sampleMode, t])

  // 撤销清除的倒计时清理。
  useEffect(() => {
    if (!undo) return
    return () => window.clearTimeout(undo.timer)
  }, [undo])

  // 入向联动：从跟单助手「新建单据」跳转过来时（?followup=id），自动带入该客户资料。
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('followup')
    if (!id) return
    const record = getFollowUp(id)
    if (record) {
      setDraft((current) => ({
        ...current,
        buyer: { ...current.buyer, ...record.buyer },
        trade: {
          ...current.trade,
          incoterm: record.incoterm || current.trade.incoterm,
          currency: record.currency || current.trade.currency,
        },
      }))
      setSaveStatus(t('doc.st.imported', { name: record.buyer.companyName || '' }))
    }
    if (window.history?.replaceState) {
      const url = new URL(window.location.href)
      url.searchParams.delete('followup')
      window.history.replaceState({}, '', url.pathname + url.search)
    }
  }, [t])

  const currentType = useMemo(() => DOCUMENT_TYPES.find((item) => item.code === type)!, [type])

  // 完成度：每个区域是否已填关键字段；聚合为「已完成 X/6 个区域」。
  const completion = useMemo(() => {
    const basic = [draft.documentNumber, draft.issueDate, draft.logo ? '1' : '']
    const parties = [draft.seller.companyName, draft.seller.country, draft.seller.address, draft.seller.contact, draft.buyer.companyName, draft.buyer.country, draft.buyer.address, draft.buyer.contact]
    const products = draft.items
    const trade = [draft.trade.country, draft.trade.incoterm, draft.trade.paymentTerm, draft.trade.currency, draft.trade.deliveryTime, draft.trade.portOfLoading, draft.trade.portOfDestination, draft.trade.validity]
    const settle = [draft.settlement.bankName, draft.settlement.accountName, draft.settlement.accountNumber, draft.settlement.bankAddress, draft.settlement.swift, draft.settlement.transportMode, draft.settlement.customsPort, draft.settlement.marks]
    const sections = [
      { key: 'basic', filled: basic.filter((v) => v.trim()).length, total: basic.length, done: !!draft.documentNumber.trim() && !!draft.issueDate.trim() },
      { key: 'parties', filled: parties.filter((v) => v.trim()).length, total: parties.length, done: !!draft.seller.companyName.trim() && !!draft.buyer.companyName.trim() },
      { key: 'product', filled: products.filter((i) => i.name.trim()).length, total: Math.max(products.length, 1), done: products.some((i) => i.name.trim() && i.quantity > 0) },
      { key: 'trade', filled: trade.filter((v) => v.trim()).length, total: trade.length, done: !!draft.trade.incoterm.trim() && !!draft.trade.currency.trim() },
      { key: 'settle', filled: settle.filter((v) => v.trim()).length, total: settle.length, done: !!draft.settlement.bankName.trim() && !!draft.settlement.accountNumber.trim() },
      { key: 'notes', filled: draft.notes.trim() ? 1 : 0, total: 1, done: !!draft.notes.trim() },
    ]
    const doneCount = sections.filter((s) => s.done).length
    const map = Object.fromEntries(sections.map((s) => [s.key, s])) as Record<string, { filled: number; total: number; done: boolean }>
    return { doneCount, map }
  }, [draft])

  function selectType(nextType: DocumentType) {
    exitSampleMode()
    setType(nextType)
    setDraft(loadDraft(nextType).value ?? createEmptyDraft(nextType))
  }

  // 退出示例模式：丢弃内存中的示例数据，恢复当前类型的真实草稿（如有），并清除查询参数。
  function exitSampleMode() {
    if (!sampleMode) return
    if (window.history?.replaceState) {
      const url = new URL(window.location.href)
      url.searchParams.delete('sample')
      window.history.replaceState({}, '', url.pathname + url.search)
    }
    setSampleMode(false)
    setShowServiceNudge(false)
    setDraft(loadDraft(type).value ?? createEmptyDraft(type))
  }

  // 将示例数据显式保存为当前草稿；若已存在真实草稿，先警告再覆盖。
  function saveSampleAsDraft() {
    const existing = loadDraft(type).value
    if (existing) {
      const ok = window.confirm(t('doc.confirmOverwrite', { type: t(`dt.${type}.full`) }))
      if (!ok) return
    }
    const result = saveDraft({ ...draft, updatedAt: new Date().toISOString() })
    if (result.ok) {
      if (window.history?.replaceState) {
        const url = new URL(window.location.href)
        url.searchParams.delete('sample')
        window.history.replaceState({}, '', url.pathname + url.search)
      }
      setSampleMode(false)
      setSaveStatus(t('doc.st.sampleSaved'))
    } else {
      setSaveStatus(result.error)
    }
  }

  function updateParty(kind: 'seller' | 'buyer', key: keyof Party, value: string) {
    setDraft((current) => ({ ...current, [kind]: { ...current[kind], [key]: value } }))
  }

  function updateTrade(key: keyof TradeTerms, value: string) {
    setDraft((current) => ({ ...current, trade: { ...current.trade, [key]: value } }))
  }

  function updateSettlement(key: keyof SettlementCustoms, value: string) {
    setDraft((current) => ({ ...current, settlement: { ...current.settlement, [key]: value } }))
  }

  function updateItem(id: string, key: keyof LineItem, value: string) {
    const numericKeys: (keyof LineItem)[] = ['quantity', 'unitPrice', 'cartons', 'netWeight', 'grossWeight', 'volume']
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) => item.id === id ? { ...item, [key]: numericKeys.includes(key) ? Number(value) : value } : item),
    }))
  }

  function saveTemplate(kind: 'seller' | 'buyer') {
    const party = draft[kind]
    if (!party.companyName.trim()) {
      setSaveStatus(t('doc.st.needCompany', { party: kind === 'seller' ? t('f.seller') : t('f.buyer') }))
      return
    }
    const result = savePartyTemplate({ ...party, id: `${kind}-${party.companyName}`, name: party.companyName, kind })
    if (result.ok) {
      setTemplates(loadPartyTemplates().value)
      setSaveStatus(t('doc.st.tplSaved', { name: party.companyName }))
    } else {
      setSaveStatus(result.error)
    }
  }

  function applyTemplate(kind: 'seller' | 'buyer', template: PartyTemplate) {
    const fields: Partial<Party> = {
      companyName: template.companyName,
      address: template.address,
      contact: template.contact,
      phone: template.phone,
      email: template.email,
      taxId: template.taxId,
      country: template.country,
    }
    setDraft((current) => ({ ...current, [kind]: { ...current[kind], ...fields } }))
    setSaveStatus(t('doc.st.tplSaved', { name: template.name }))
    setTemplateMenu(null)
  }

  function deleteTemplate(template: PartyTemplate) {
    if (!window.confirm(t('doc.confirmDeleteTemplate', { name: template.name }))) return
    const result = deletePartyTemplate(template.id)
    if (result.ok) {
      setTemplates(loadPartyTemplates().value)
      setSaveStatus(t('doc.st.tplDeleted', { name: template.name }))
    } else {
      setSaveStatus(result.error)
    }
  }

  function resetDraft() {
    setDraft(createEmptyDraft(type))
    setSaveStatus(t('doc.st.blank'))
  }

  function copyDraft() {
    const clone: DocumentDraft = {
      ...draft,
      documentNumber: `${draft.documentNumber || t('doc.docNumber')}-copy`,
      updatedAt: new Date().toISOString(),
    }
    saveDraft(clone)
    setDraft(clone)
    setSaveStatus(t('doc.st.copied'))
  }

  // 从当前 PI 生成商业发票(CI)与装箱单(PL)，共享买方/产品/贸易/收款字段。
  function generateFromPI() {
    if (type !== 'PI') {
      setSaveStatus(t('doc.st.needPi'))
      return
    }
    const base = (target: DocumentType): DocumentDraft => ({
      ...createEmptyDraft(target),
      documentNumber: draft.documentNumber,
      issueDate: draft.issueDate,
      logo: draft.logo,
      seller: draft.seller,
      buyer: draft.buyer,
      items: draft.items,
      trade: draft.trade,
      settlement: draft.settlement,
      notes: draft.notes,
      language: draft.language,
      layout: draft.layout,
      updatedAt: new Date().toISOString(),
    })
    saveDraft(base('CI'))
    saveDraft(base('PL'))
    setType('CI')
    setDraft(loadDraft('CI').value ?? base('CI'))
    setSaveStatus(t('doc.st.piDone'))
    setShowServiceNudge(true)
  }

  function removeDraft() {
    // 二次确认 + 短时间撤销：先暂存当前草稿，清除后提供「撤销」。
    const stash = draft
    clearDraft(type)
    setDraft(createEmptyDraft(type))
    setClearConfirm(false)
    setSaveStatus(t('doc.st.cleared'))
    const timer = window.setTimeout(() => setUndo(null), 6000)
    setUndo({ draft: stash, timer })
  }

  function undoRemove() {
    if (!undo) return
    window.clearTimeout(undo.timer)
    saveDraft(undo.draft)
    setDraft(undo.draft)
    setUndo(null)
    setSaveStatus(t('doc.st.undone'))
  }

  function addToFollowUp() {
    const name = draft.buyer.companyName.trim()
    if (!name) {
      setSaveStatus(t('doc.st.needBuyer'))
      return
    }
    upsertFromDraft(draft)
    setSaveStatus(t('doc.st.followAdded', { name }))
  }

  function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setSaveStatus(t('doc.st.logoType'))
      return
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setSaveStatus(t('doc.st.logoBig'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setDraft((current) => ({ ...current, logo: reader.result as string }))
      setSaveStatus(t('doc.st.logoAdded'))
    }
    reader.onerror = () => setSaveStatus(t('doc.st.logoFail'))
    reader.readAsDataURL(file)
  }

  function removeLogo() {
    setDraft((current) => ({ ...current, logo: '' }))
    setSaveStatus(t('doc.st.logoRemoved'))
  }

  async function handlePdfExport() {
    if (!pdfRootRef.current || isPdfExporting) return
    setIsPdfExporting(true)
    setExportStatus(t('doc.st.pdfWorking'))
    try {
      await exportPdfDocument(pdfRootRef.current, draft.documentNumber)
      setExportStatus(t('doc.st.pdfDone'))
      setShowServiceNudge(true)
    } catch {
      setExportStatus(t('doc.st.pdfFail'))
    } finally {
      setIsPdfExporting(false)
    }
  }

  async function handleExcelExport() {
    if (isExcelExporting) return
    setIsExcelExporting(true)
    setExportStatus(t('doc.st.xlsWorking'))
    try {
      await exportExcelDocument(draft)
      setExportStatus(t('doc.st.xlsDone'))
      setShowServiceNudge(true)
    } catch {
      setExportStatus(t('doc.st.xlsFail'))
    } finally {
      setIsExcelExporting(false)
    }
  }

  const recentDrafts = useMemo(
    () => DOCUMENT_TYPES.map((item) => ({ item, draft: loadDraft(item.code).value })).filter((entry) => entry.draft),
    // 依赖 draft 以便「复制/生成」后刷新最近列表
    [draft],
  )

  const partyField = (kind: 'seller' | 'buyer', field: string) => `${kind === 'seller' ? t('f.seller') : t('f.buyer')} · ${field}`

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 lg:px-6">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-brand-600">{t('doc.eyebrow')}</p>
            <h1 className="mt-1 text-2xl font-semibold text-ink">{t(`dt.${type}.full`)}</h1>
            <p className="mt-1 text-sm text-slate-500">{t(`dt.${type}.desc`)}</p>
            {sampleMode ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />{t('doc.sampleBadge')}
              </p>
            ) : null}
          </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <label className="text-xs font-medium text-slate-600">{t('dt.lang')}<select aria-label={t('dt.lang')} className="ms-1.5 h-10 rounded-xl border border-line bg-white px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" value={draft.language} onChange={(event) => setDraft({ ...draft, language: event.target.value as DocumentLanguage })}><option value="zh">{t('dt.langZh')}</option><option value="en">{t('dt.langEn')}</option><option value="bilingual">{t('dt.langBi')}</option></select></label>
          <label className="text-xs font-medium text-slate-600">{t('dt.layout')}<select aria-label={t('dt.layout')} className="ms-1.5 h-10 rounded-xl border border-line bg-white px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" value={draft.layout} onChange={(event) => setDraft({ ...draft, layout: event.target.value as DocumentLayout })}><option value="modern">{t('dt.layoutModern')}</option><option value="classic">{t('dt.layoutClassic')}</option><option value="minimal">{t('dt.layoutMinimal')}</option></select></label>
        </div>
      </div>

      {/* 完成度 + 快捷操作 */}
      <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
        {sampleMode ? (
          <>
            <Badge className="bg-amber-100 text-amber-800">{t('doc.sampleBadge')}</Badge>
            <Button type="button" variant="outline" size="sm" onClick={saveSampleAsDraft}><Save className="h-4 w-4" aria-hidden="true" />{t('doc.saveAsDraft')}</Button>
            <Button type="button" variant="ghost" size="sm" onClick={exitSampleMode}>{t('doc.exitSample')}</Button>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-ink">
              <Sparkles className="h-4 w-4 text-brand-600" aria-hidden="true" />{t('doc.doneSections', { done: completion.doneCount })}
            </span>
            <div className="relative">
              <Button type="button" variant="outline" size="sm" onClick={() => setRecentMenu((v) => !v)} aria-expanded={recentMenu}><History className="h-4 w-4" aria-hidden="true" />{t('doc.recent')}</Button>
              {recentMenu ? (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setRecentMenu(false)} aria-hidden="true" />
                  <div className="absolute start-0 top-full z-20 mt-1 w-64 rounded-xl border border-line bg-white p-2 shadow-pop">
                    {recentDrafts.length === 0 ? <p className="px-2 py-1.5 text-xs text-slate-400">{t('doc.noRecent')}</p> : recentDrafts.map(({ item, draft: d }) => (
                      <button key={item.code} type="button" onClick={() => { selectType(item.code); setRecentMenu(false) }} className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-start text-sm text-slate-700 transition-colors duration-fast hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                        <span className="truncate">{t(`dt.${item.code}.name`)}</span>
                        <span className="num shrink-0 text-xs text-slate-400">{d ? new Date(d.updatedAt).toLocaleDateString() : ''}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={copyDraft}><Copy className="h-4 w-4" aria-hidden="true" />{t('doc.copyDraft')}</Button>
            <Button type="button" variant="outline" size="sm" onClick={generateFromPI} title={type === 'PI' ? t('doc.fromPiHint') : t('doc.st.needPi')}>{type === 'PI' ? <FileText className="h-4 w-4" aria-hidden="true" /> : <FileText className="h-4 w-4 opacity-50" aria-hidden="true" />}{t('doc.fromPi')}</Button>
            <Button type="button" variant="outline" size="sm" onClick={resetDraft}><FilePlus2 className="h-4 w-4" aria-hidden="true" />{t('doc.newBlank')}</Button>
            <Button type="button" variant="outline" size="sm" onClick={addToFollowUp}><Users className="h-4 w-4" aria-hidden="true" />{t('doc.addFollowUp')}</Button>
            {clearConfirm ? (
              <span className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-2 py-1">
                <span className="text-xs font-medium text-red-700">{t('doc.clearAsk')}</span>
                <Button type="button" size="sm" variant="danger" onClick={removeDraft}>{t('doc.clearYes')}</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setClearConfirm(false)}>{t('doc.cancel')}</Button>
              </span>
            ) : (
              <Button type="button" variant="danger" size="sm" onClick={() => setClearConfirm(true)}><Trash2 className="h-4 w-4" aria-hidden="true" />{t('doc.clearDraft')}</Button>
            )}
          </>
        )}
      </div>

      {/* 上下文定制服务提示：放在始终可见的操作区，避免被预览栏（移动端隐藏）挡住 */}
      {!sampleMode && showServiceNudge ? <CustomServiceNudge onDismiss={() => setShowServiceNudge(false)} /> : null}

      {/* 单据类型切换（示例模式下隐藏，避免误切到其它类型覆盖草稿） */}
      {sampleMode ? null : (
        <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6 print:hidden">
          {DOCUMENT_TYPES.map((item) => (
            <button key={item.code} type="button" aria-label={t(`dt.${item.code}.full`)} aria-pressed={type === item.code} onClick={() => selectType(item.code)} className={`flex flex-col items-center gap-0.5 rounded-xl border px-2 py-3 text-center transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${type === item.code ? 'border-brand-500 bg-brand-600 text-white shadow-soft' : 'border-line bg-white text-slate-600 hover:border-brand-200'}`}>
              <span className="text-xs font-bold opacity-70">{item.code}</span>
              <span className="text-xs font-semibold leading-tight">{t(`dt.${item.code}.name`)}</span>
            </button>
          ))}
        </div>
      )}

      {/* 手机端：填写 / 预览 切换 */}
      <div className="mb-4 grid grid-cols-2 gap-2 lg:hidden print:hidden">
        <Button variant={mobileView === 'form' ? 'default' : 'outline'} onClick={() => setMobileView('form')}>{t('doc.fill')}</Button>
        <Button variant={mobileView === 'preview' ? 'default' : 'outline'} onClick={() => setMobileView('preview')}>{t('doc.preview')}</Button>
      </div>

      <div className={`grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(520px,.95fr)] ${mobileView === 'preview' ? 'lg:grid' : ''}`}>
        <div className={`${mobileView === 'preview' ? 'hidden lg:block' : ''} min-w-0 space-y-4 print:hidden`}>
          {draft.reviewFields.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <strong>{t('doc.reviewTitle')}</strong>
              {draft.reviewFields.map((field) => <span key={field} className="rounded-full bg-white px-2 py-1">{field}</span>)}
            </div>
          ) : null}

          <CollapsibleSection title={t('doc.secBasic')} done={completion.map.basic.done} filled={completion.map.basic.filled} total={completion.map.basic.total}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('doc.docNumber')} name="documentNumber" value={draft.documentNumber} onChange={(value) => setDraft({ ...draft, documentNumber: value })} reviewLabel={t('f.review')} />
              <Field label={t('doc.issueDate')} type="date" name="issueDate" value={draft.issueDate} onChange={(value) => setDraft({ ...draft, issueDate: value })} reviewLabel={t('f.review')} />
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-xl border border-line bg-slate-50/60 p-3">
              <div className="grid h-16 w-28 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-white">
                {draft.logo ? <img src={draft.logo} alt={t('doc.logoAlt')} className="max-h-16 max-w-28 object-contain" /> : <ImagePlus className="h-5 w-5 text-slate-300" aria-hidden="true" />}
              </div>
              <div className="min-w-0">
                <p className="text-xs leading-5 text-slate-500">{t('doc.logoHint')}</p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-fast hover:border-brand-300 focus-within:ring-2 focus-within:ring-brand-500">
                  <Upload className="h-4 w-4" aria-hidden="true" />{t('doc.chooseImage')}
                  <input type="file" accept="image/*" className="sr-only" onChange={handleLogoUpload} aria-label={t('doc.chooseImage')} />
                </label>
                {draft.logo ? <button type="button" onClick={removeLogo} className="ms-2 text-xs text-slate-400 underline transition-colors duration-fast hover:text-red-600">{t('doc.remove')}</button> : null}
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            title={t('doc.secParties')}
            done={completion.map.parties.done}
            filled={completion.map.parties.filled}
            total={completion.map.parties.total}
            action={null}
          >
            {(['seller', 'buyer'] as const).map((kind) => {
              const party = draft[kind]
              const reviewKey = kind === 'seller' ? REVIEW_KEYS.sellerCompany : REVIEW_KEYS.buyerCompany
              return (
                <div key={kind} className="rounded-xl border border-line bg-slate-50/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink">{kind === 'seller' ? t('f.seller') : t('f.buyer')}</span>
                    <div className="flex items-center gap-1.5">
                      <Button type="button" size="sm" variant="ghost" onClick={() => saveTemplate(kind)}><Save className="h-3.5 w-3.5" aria-hidden="true" />{t('doc.saveTemplate')}</Button>
                      <Button type="button" size="sm" variant="ghost" onClick={() => { setTemplates(loadPartyTemplates().value); setTemplateMenu(templateMenu === kind ? null : kind) }} aria-expanded={templateMenu === kind}>{t('doc.pickTemplate')}</Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={partyField(kind, t('f.companyName'))} name={`${kind}-company`} value={party.companyName} review={draft.reviewFields.includes(reviewKey)} reviewLabel={t('f.review')} onChange={(value) => updateParty(kind, 'companyName', value)} />
                    <Field label={partyField(kind, t('f.country'))} name={`${kind}-country`} value={party.country} reviewLabel={t('f.review')} onChange={(value) => updateParty(kind, 'country', value)} />
                    <Field label={partyField(kind, t('f.address'))} name={`${kind}-address`} value={party.address} review={draft.reviewFields.includes(reviewKey)} reviewLabel={t('f.review')} onChange={(value) => updateParty(kind, 'address', value)} />
                    <Field label={partyField(kind, t('f.contact'))} name={`${kind}-contact`} value={party.contact} reviewLabel={t('f.review')} onChange={(value) => updateParty(kind, 'contact', value)} />
                    <Field label={partyField(kind, t('f.phone'))} name={`${kind}-phone`} value={party.phone} reviewLabel={t('f.review')} onChange={(value) => updateParty(kind, 'phone', value)} />
                    <Field label={partyField(kind, t('f.email'))} name={`${kind}-email`} value={party.email} reviewLabel={t('f.review')} onChange={(value) => updateParty(kind, 'email', value)} />
                    <Field label={partyField(kind, t('f.taxId'))} name={`${kind}-tax`} value={party.taxId} reviewLabel={t('f.review')} onChange={(value) => updateParty(kind, 'taxId', value)} />
                  </div>
                  {templateMenu === kind ? (
                    <div className="relative mt-3">
                      <div className="rounded-xl border border-line bg-white p-2 shadow-pop">
                        {templates.filter((tpl) => tpl.kind === kind).length === 0 ? (
                          <p className="px-2 py-1.5 text-xs text-slate-400">{t('doc.noTemplates')}</p>
                        ) : (
                          templates.filter((tpl) => tpl.kind === kind).map((tpl) => (
                            <div key={tpl.id} className="group flex items-center gap-1 rounded-lg px-1 hover:bg-brand-50">
                              <button type="button" onClick={() => applyTemplate(kind, tpl)} className="min-w-0 flex-1 px-1 py-1.5 text-start text-sm text-slate-700">{tpl.name}</button>
                              <button type="button" aria-label={`${t('doc.remove')} ${tpl.name}`} onClick={(event) => { event.stopPropagation(); deleteTemplate(tpl) }} className="shrink-0 rounded-md p-1.5 text-slate-400 transition-colors duration-fast hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>
              )
            })}
          </CollapsibleSection>

          <CollapsibleSection
            title={t('doc.secProducts')}
            done={completion.map.product.done}
            filled={completion.map.product.filled}
            total={completion.map.product.total}
            action={<Button type="button" size="sm" onClick={() => setDraft((current) => ({ ...current, items: [...current.items, createLineItem()] }))}>{t('doc.addProduct')}</Button>}
          >
            <div className="space-y-4">
              {draft.items.map((item, index) => (
                <div key={item.id} className="rounded-xl border border-line bg-slate-50/60 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-700">{t('doc.product', { n: index + 1 })}</span>
                    {draft.items.length > 1 ? <Button type="button" size="sm" variant="ghost" aria-label={t('doc.remove')} onClick={() => setDraft((current) => ({ ...current, items: current.items.filter((entry) => entry.id !== item.id) }))}><X className="h-4 w-4" /></Button> : null}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Field label={t('f.productName')} name={`name-${item.id}`} value={item.name} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'name', value)} />
                    <Field label={t('f.spec')} name={`spec-${item.id}`} value={item.specification} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'specification', value)} />
                    <Field label={t('f.qty')} type="number" name={`qty-${item.id}`} value={item.quantity} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'quantity', value)} />
                    <Field label={t('f.unit')} name={`unit-${item.id}`} value={item.unit} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'unit', value)} />
                    <Field label={t('f.unitPrice')} type="number" name={`price-${item.id}`} value={item.unitPrice} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'unitPrice', value)} />
                    <Field label={t('f.amount')} value={calculateLineAmount(item)} reviewLabel={t('f.review')} onChange={() => undefined} />
                    <Field label={t('f.cartons')} type="number" name={`cartons-${item.id}`} value={item.cartons} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'cartons', value)} />
                    <Field label={`${t('f.netWeight')} / ${t('f.unit')}`} type="number" name={`nw-${item.id}`} value={item.netWeight} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'netWeight', value)} />
                    <Field label={`${t('f.grossWeight')} / ${t('f.unit')}`} type="number" name={`gw-${item.id}`} value={item.grossWeight} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'grossWeight', value)} />
                    <Field label={`${t('f.volume')} / ${t('f.unit')}`} type="number" name={`vol-${item.id}`} value={item.volume} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'volume', value)} />
                    <Field label={t('f.hsCode')} name={`hs-${item.id}`} value={item.hsCode} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'hsCode', value)} />
                    <Field label={t('f.declaration')} name={`decl-${item.id}`} value={item.declarationElements} reviewLabel={t('f.review')} onChange={(value) => updateItem(item.id, 'declarationElements', value)} />
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title={t('doc.secTrade')} done={completion.map.trade.done} filled={completion.map.trade.filled} total={completion.map.trade.total}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('f.country')} name="trade-country" value={draft.trade.country} reviewLabel={t('f.review')} onChange={(value) => updateTrade('country', value)} />
              <Field label={t('f.incoterm')} name="trade-incoterm" value={draft.trade.incoterm} reviewLabel={t('f.review')} onChange={(value) => updateTrade('incoterm', value)} />
              <Field label={t('f.paymentTerm')} name="trade-payment" value={draft.trade.paymentTerm} reviewLabel={t('f.review')} onChange={(value) => updateTrade('paymentTerm', value)} />
              <Field label={t('f.currency')} name="trade-currency" value={draft.trade.currency} reviewLabel={t('f.review')} onChange={(value) => updateTrade('currency', value)} />
              <Field label={t('f.deliveryTime')} name="trade-delivery" value={draft.trade.deliveryTime} reviewLabel={t('f.review')} onChange={(value) => updateTrade('deliveryTime', value)} />
              <Field label={t('f.portOfLoading')} name="trade-pol" value={draft.trade.portOfLoading} reviewLabel={t('f.review')} onChange={(value) => updateTrade('portOfLoading', value)} />
              <Field label={t('f.portOfDestination')} name="trade-pod" value={draft.trade.portOfDestination} review={draft.reviewFields.includes(REVIEW_KEYS.pod)} reviewLabel={t('f.review')} onChange={(value) => updateTrade('portOfDestination', value)} />
              <Field label={t('f.validity')} name="trade-validity" value={draft.trade.validity} reviewLabel={t('f.review')} onChange={(value) => updateTrade('validity', value)} />
            </div>
          </CollapsibleSection>

          <CollapsibleSection title={t('doc.secSettle')} done={completion.map.settle.done} filled={completion.map.settle.filled} total={completion.map.settle.total}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('f.bankName')} name="bank-name" value={draft.settlement.bankName} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('bankName', value)} />
              <Field label={t('f.accountName')} name="bank-account-name" value={draft.settlement.accountName} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('accountName', value)} />
              <Field label={t('f.accountNumber')} name="bank-account" value={draft.settlement.accountNumber} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('accountNumber', value)} />
              <Field label={t('f.bankAddress')} name="bank-addr" value={draft.settlement.bankAddress} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('bankAddress', value)} />
              <Field label="SWIFT" name="bank-swift" value={draft.settlement.swift} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('swift', value)} />
              <Field label={t('f.transportMode')} name="settle-transport" value={draft.settlement.transportMode} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('transportMode', value)} />
              <Field label={t('f.customsPort')} name="settle-customs" value={draft.settlement.customsPort} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('customsPort', value)} />
              <Field label={t('f.marks')} name="settle-marks" value={draft.settlement.marks} reviewLabel={t('f.review')} onChange={(value) => updateSettlement('marks', value)} />
            </div>
          </CollapsibleSection>

          <CollapsibleSection title={t('doc.secNotes')} done={completion.map.notes.done} filled={completion.map.notes.filled} total={completion.map.notes.total}>
            <label className="block text-xs font-medium text-slate-600"><span className="mb-1.5 block">{t('doc.secNotes')}</span>
              <Textarea aria-label={t('doc.secNotes')} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} />
            </label>
          </CollapsibleSection>
        </div>

        <aside className={`${mobileView === 'form' ? 'hidden lg:block' : ''} min-w-0 lg:sticky lg:top-28 lg:self-start`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden">
            <span className="num text-xs font-medium text-slate-500" role="status" aria-live="polite">{exportStatus || saveStatus}</span>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" disabled={isPdfExporting} onClick={() => void handlePdfExport()}>{isPdfExporting ? t('doc.generating') : t('doc.exportPdf')}</Button>
                <Button type="button" size="sm" disabled={isExcelExporting} onClick={() => void handleExcelExport()}>{isExcelExporting ? t('doc.generating') : t('doc.exportExcel')}</Button>
              </div>
          </div>
          <div className="max-h-[calc(100vh-180px)] overflow-auto rounded-2xl bg-slate-200/70 p-3 lg:p-5 print:max-h-none print:overflow-visible print:bg-white print:p-0"><DocumentPreview draft={draft} /></div>
        </aside>
      </div>

      {/* 撤销清除提示 */}
      {undo ? (
        <div className="fixed bottom-24 start-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-panel border border-line bg-white px-4 py-3 shadow-pop lg:bottom-6" role="status" aria-live="polite">
          <RotateCcw className="h-4 w-4 text-brand-600" aria-hidden="true" />
          <span className="text-sm text-slate-700">{t('doc.clearedToast')}</span>
          <Button type="button" size="sm" variant="ghost" onClick={undoRemove}>{t('doc.undo')}</Button>
        </div>
      ) : null}

      <div ref={pdfRootRef}><DocumentPdfExportSurface draft={draft} /></div>
    </div>
  )
}
