import type { DocumentDraft, DocumentType, PartyTemplate } from '../domain/documents'
import { getLocale, translate } from '../i18n/store'

const t = (key: string) => translate(getLocale(), key)

const PREFIX = 'kyrie-trade-box:v1'

export const storageKeys = {
  draft: (type: DocumentType) => `${PREFIX}:draft:${type}`,
  partyTemplates: `${PREFIX}:party-templates`,
} as const

export type StorageResult<T> = { ok: true; value: T } | { ok: false; value: T; error: string }
export type StorageWriteResult = { ok: true } | { ok: false; error: string }

function browserStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

export function saveDraft(draft: DocumentDraft, storage = browserStorage()): StorageWriteResult {
  if (!storage) return { ok: false, error: t('err.save') }
  try {
    storage.setItem(storageKeys.draft(draft.type), JSON.stringify(draft))
    return { ok: true }
  } catch {
    return { ok: false, error: t('err.save') }
  }
}

export function loadDraft(type: DocumentType, storage = browserStorage()): StorageResult<DocumentDraft | null> {
  if (!storage) return { ok: false, value: null, error: t('err.read') }
  try {
    const value = storage.getItem(storageKeys.draft(type))
    return { ok: true, value: value ? (JSON.parse(value) as DocumentDraft) : null }
  } catch {
    return { ok: false, value: null, error: t('err.parse') }
  }
}

export function clearDraft(type: DocumentType, storage = browserStorage()): StorageWriteResult {
  if (!storage) return { ok: false, error: t('err.clear') }
  try {
    storage.removeItem(storageKeys.draft(type))
    return { ok: true }
  } catch {
    return { ok: false, error: t('err.clear') }
  }
}

export function loadPartyTemplates(storage = browserStorage()): StorageResult<PartyTemplate[]> {
  if (!storage) return { ok: false, value: [], error: t('err.tplRead') }
  try {
    const value = storage.getItem(storageKeys.partyTemplates)
    return { ok: true, value: value ? (JSON.parse(value) as PartyTemplate[]) : [] }
  } catch {
    return { ok: false, value: [], error: t('err.tplParse') }
  }
}

export function savePartyTemplate(template: PartyTemplate, storage = browserStorage()): StorageWriteResult {
  if (!storage) return { ok: false, error: t('err.tplSave') }
  const current = loadPartyTemplates(storage).value.filter((item) => item.id !== template.id)
  try {
    storage.setItem(storageKeys.partyTemplates, JSON.stringify([...current, template]))
    return { ok: true }
  } catch {
    return { ok: false, error: t('err.tplSave') }
  }
}

export function deletePartyTemplate(id: string, storage = browserStorage()): StorageWriteResult {
  if (!storage) return { ok: false, error: t('err.tplDelete') }
  try {
    const current = loadPartyTemplates(storage).value.filter((item) => item.id !== id)
    storage.setItem(storageKeys.partyTemplates, JSON.stringify(current))
    return { ok: true }
  } catch {
    return { ok: false, error: t('err.tplDelete') }
  }
}
