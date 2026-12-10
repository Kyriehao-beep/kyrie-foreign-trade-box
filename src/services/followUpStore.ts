// 跟单助手（业务员的轻量客户/交易看板）本地数据层。
// 纯浏览器 localStorage，零后端、零运维，贴合「体量小、不懂技术」的约束。
// 跟单记录与单据制作共用同一份买方信息，实现「做单即建档、建档即能回做单」。

import type { DocumentDraft, DocumentType, LineItem, Party } from '../domain/documents'
import { getLocale, translate } from '../i18n/store'

export type FollowUpStage = 'inquiry' | 'quoted' | 'ordered' | 'shipped' | 'paid'

type T = (key: string, vars?: Record<string, string | number>) => string

/** 阶段名（按当前界面语言）。 */
export function stageLabel(stage: FollowUpStage, t: T): string {
  return t(`fu.stage.${stage}`)
}

export const STAGE_ORDER: FollowUpStage[] = ['inquiry', 'quoted', 'ordered', 'shipped', 'paid']

export const STAGE_STYLES: Record<FollowUpStage, string> = {
  inquiry: 'bg-slate-100 text-slate-600',
  quoted: 'bg-amber-100 text-amber-700',
  ordered: 'bg-sky-100 text-sky-700',
  shipped: 'bg-violet-100 text-violet-700',
  paid: 'bg-emerald-100 text-emerald-700',
}

// —— 优先级（重要程度）：红 / 橙 / 绿 ——
export type FollowUpPriority = 'high' | 'medium' | 'low'
export const PRIORITY_ORDER: FollowUpPriority[] = ['high', 'medium', 'low']
export function priorityLabel(priority: FollowUpPriority, t: T): string {
  return t(`fu.${priority}`)
}
export const PRIORITY_DOT: Record<FollowUpPriority, string> = { high: 'bg-red-500', medium: 'bg-amber-500', low: 'bg-emerald-500' }
export const PRIORITY_STYLES: Record<FollowUpPriority, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-emerald-100 text-emerald-700',
}

// —— 紧急度（按「下次跟进日期」自动推算）——
export type Urgency = 'overdue' | 'today' | 'soon' | 'normal' | 'none'
/** 紧急度名（按当前界面语言）。 */
export function urgencyLabel(urgency: Urgency, t: T): string {
  return t(`fu.urgency.${urgency}`)
}
export const URGENCY_STYLES: Record<Urgency, string> = {
  overdue: 'bg-red-100 text-red-700',
  today: 'bg-orange-100 text-orange-700',
  soon: 'bg-amber-100 text-amber-700',
  normal: 'bg-slate-100 text-slate-500',
  none: 'bg-slate-100 text-slate-400',
}
export function getUrgency(record: FollowUpRecord, now: Date = new Date()): Urgency {
  if (!record.nextFollowUpAt) return 'none'
  const today = new Date(now); today.setHours(0, 0, 0, 0)
  const due = new Date(`${record.nextFollowUpAt}T23:59:59`); due.setHours(0, 0, 0, 0)
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000)
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'today'
  if (diff <= 2) return 'soon'
  return 'normal'
}

// —— 跟进时间线 ——
export type ActivityKind = 'note' | 'contact' | 'stage' | 'system'
export interface FollowUpActivity {
  id: string
  at: string
  kind: ActivityKind
  text: string
  suggestion?: string
}

// —— 业务员跟进剧本（按阶段给出建议动作 / 间隔 / 话术）——
// 文案放在 i18n 字典里，这里只保留结构与节奏，切换语言时跟着变。
export interface StagePlaybook {
  intervalDays: number
}
export const STAGE_PLAYBOOK: Record<FollowUpStage, StagePlaybook> = {
  inquiry: { intervalDays: 3 },
  quoted: { intervalDays: 4 },
  ordered: { intervalDays: 7 },
  shipped: { intervalDays: 5 },
  paid: { intervalDays: 14 },
}
export function getSuggestion(record: FollowUpRecord, t: T): { nextAction: string; intervalDays: number; script: string } {
  const pb = STAGE_PLAYBOOK[record.stage]
  const name = record.buyer.companyName || t('fu.unnamed')
  return {
    nextAction: t(`fu.pb.${record.stage}.action`),
    intervalDays: pb.intervalDays,
    script: t(`fu.pb.${record.stage}.script`, { name }),
  }
}
export function suggestNextDate(intervalDays: number, from: Date = new Date()): string {
  const d = new Date(from); d.setDate(d.getDate() + intervalDays)
  return d.toISOString().slice(0, 10)
}

export interface FollowUpRecord {
  id: string
  buyer: Partial<Party>
  productSummary: string
  amount: number
  currency: string
  incoterm: string
  stage: FollowUpStage
  priority: FollowUpPriority
  nextFollowUpAt: string
  activities: FollowUpActivity[]
  sourceDocType?: DocumentType
  sourceDocNumber?: string
  notes: string
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = 'ktb_followup:v1'

function browserStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

/** 把产品行压缩成一行可读摘要，例如「硅胶徽章 ×500个，热熔胶 ×200套 等3项」。 */
export function summarizeItems(items: LineItem[]): string {
  const named = items.filter((item) => item.name.trim())
  if (!named.length) return ''
  const head = named
    .slice(0, 3)
    .map((item) => `${item.name.trim()}${item.quantity ? ` ×${item.quantity}${item.unit || ''}` : ''}`)
    .join(translate(getLocale(), 'fu.itemSep'))
  return named.length > 3 ? translate(getLocale(), 'fu.summaryMore', { head, n: named.length }) : head
}

/** 按「数量 × 单价」汇总金额（与单据预览口径一致）。 */
export function calcAmount(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0)
}

export function loadFollowUps(storage = browserStorage()): FollowUpRecord[] {
  if (!storage) return []
  try {
    const raw = storage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as FollowUpRecord[]) : []
  } catch {
    return []
  }
}

export function saveFollowUps(records: FollowUpRecord[], storage = browserStorage()): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}

export function getFollowUp(id: string, storage = browserStorage()): FollowUpRecord | undefined {
  return loadFollowUps(storage).find((record) => record.id === id)
}

function genId(): string {
  return `fu_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

type UpsertInput = Omit<FollowUpRecord, 'id' | 'createdAt' | 'updatedAt' | 'activities' | 'priority' | 'nextFollowUpAt'> & {
  id?: string
  createdAt?: string
  updatedAt?: string
  activities?: FollowUpActivity[]
  priority?: FollowUpPriority
  nextFollowUpAt?: string
}

/**
 * 新建或更新一条跟单。
 * - 指定 id → 更新该条；
 * - 未指定 id 但买方公司名已存在 → 合并到已有记录（避免重复建档）；
 * - 否则新建并置顶。
 */
export function upsertFollowUp(input: UpsertInput, storage = browserStorage()): FollowUpRecord {
  const all = loadFollowUps(storage)
  const now = new Date().toISOString()

  if (input.id) {
    const index = all.findIndex((record) => record.id === input.id)
    if (index >= 0) {
      const merged: FollowUpRecord = {
        ...all[index],
        ...input,
        id: input.id,
        createdAt: all[index].createdAt,
        updatedAt: now,
        buyer: { ...all[index].buyer, ...input.buyer },
      }
      all[index] = merged
      saveFollowUps(all, storage)
      return merged
    }
  }

  const name = (input.buyer.companyName || '').trim().toLowerCase()
  if (name) {
    const existing = all.find((record) => (record.buyer.companyName || '').trim().toLowerCase() === name)
    if (existing) {
      const merged: FollowUpRecord = {
        ...existing,
        ...input,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: now,
        buyer: { ...existing.buyer, ...input.buyer },
      }
      const index = all.findIndex((record) => record.id === existing.id)
      all[index] = merged
      saveFollowUps(all, storage)
      return merged
    }
  }

  const created: FollowUpRecord = {
    id: genId(),
    buyer: input.buyer,
    productSummary: input.productSummary || '',
    amount: input.amount || 0,
    currency: input.currency || translate(getLocale(), 'dd.currency'),
    incoterm: input.incoterm || '',
    stage: input.stage || 'inquiry',
    priority: input.priority || 'medium',
    nextFollowUpAt: input.nextFollowUpAt || '',
    activities: input.activities || [],
    sourceDocType: input.sourceDocType,
    sourceDocNumber: input.sourceDocNumber,
    notes: input.notes || '',
    createdAt: now,
    updatedAt: now,
  }
  all.unshift(created)
  saveFollowUps(all, storage)
  return created
}

export function deleteFollowUp(id: string, storage = browserStorage()): boolean {
  const all = loadFollowUps(storage).filter((record) => record.id !== id)
  return saveFollowUps(all, storage)
}

export interface FollowUpStats {
  total: number
  thisMonthNew: number
  inProgress: number
  closed: number
  closedAmount: number
  dueToday: number
  overdue: number
}

const CLOSED: FollowUpStage[] = ['ordered', 'shipped', 'paid']
const IN_PROGRESS: FollowUpStage[] = ['inquiry', 'quoted']

export function computeStats(records: FollowUpRecord[] = loadFollowUps()): FollowUpStats {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  return {
    total: records.length,
    thisMonthNew: records.filter((record) => new Date(record.createdAt).getTime() >= monthStart).length,
    inProgress: records.filter((record) => IN_PROGRESS.includes(record.stage)).length,
    closed: records.filter((record) => CLOSED.includes(record.stage)).length,
    closedAmount: records
      .filter((record) => CLOSED.includes(record.stage))
      .reduce((sum, record) => sum + (Number(record.amount) || 0), 0),
    dueToday: records.filter((record) => {
      const u = getUrgency(record)
      return u === 'overdue' || u === 'today'
    }).length,
    overdue: records.filter((record) => getUrgency(record) === 'overdue').length,
  }
}

/** 从单据草稿一键建档/更新（出向联动）。 */
export function upsertFromDraft(draft: DocumentDraft): FollowUpRecord {
  const now = new Date().toISOString()
  const docNo = draft.documentNumber || translate(getLocale(), 'fu.unnumbered')
  return upsertFollowUp({
    buyer: {
      companyName: draft.buyer.companyName,
      country: draft.buyer.country,
      contact: draft.buyer.contact,
      phone: draft.buyer.phone,
      email: draft.buyer.email,
    },
    productSummary: summarizeItems(draft.items),
    amount: calcAmount(draft.items),
    currency: draft.trade.currency || translate(getLocale(), 'dd.currency'),
    incoterm: draft.trade.incoterm,
    stage: 'quoted',
    priority: 'medium',
    nextFollowUpAt: suggestNextDate(3),
    activities: [
      {
        id: `act_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        at: now,
        kind: 'system',
        text: translate(getLocale(), 'fu.fromDoc', { type: draft.type, no: docNo }),
      },
    ],
    sourceDocType: draft.type,
    sourceDocNumber: docNo,
    notes: translate(getLocale(), 'fu.fromDocNotes', { type: draft.type, no: docNo }),
  })
}

/** 追加一条跟进记录（时间线），可顺带更新「下次跟进日期」。 */
export function logFollowUpActivity(
  id: string,
  activity: { kind: ActivityKind; text: string; suggestion?: string },
  nextFollowUpAt?: string,
  storage = browserStorage(),
): FollowUpRecord | undefined {
  const all = loadFollowUps(storage)
  const index = all.findIndex((record) => record.id === id)
  if (index < 0) return undefined
  const now = new Date().toISOString()
  const entry: FollowUpActivity = {
    id: `act_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    at: now,
    ...activity,
  }
  const updated: FollowUpRecord = {
    ...all[index],
    activities: [...(all[index].activities || []), entry],
    nextFollowUpAt: nextFollowUpAt ?? all[index].nextFollowUpAt,
    updatedAt: now,
  }
  all[index] = updated
  saveFollowUps(all, storage)
  return updated
}
