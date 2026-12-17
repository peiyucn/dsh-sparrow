import {
  FILE_EDIT_DRAFT_MAX_BYTES, FILE_EDIT_DRAFT_MAX_COUNT, FILE_EDIT_DRAFT_PREFIX, FILE_EDIT_MAX_BYTES,
} from '../../constants.js'
import type { FileEditDraft, FileEditNewline } from '../../file-edit-contract.js'

const NEWLINES: readonly FileEditNewline[] = ['lf', 'crlf', 'mixed', 'none']

function storage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

function draftKey(absolutePath: string): string {
  return `${FILE_EDIT_DRAFT_PREFIX}${absolutePath}`
}

function isDraft(value: unknown): value is FileEditDraft {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<FileEditDraft>
  return typeof candidate.absolutePath === 'string'
    && typeof candidate.text === 'string'
    && typeof candidate.baseVersion === 'string'
    && typeof candidate.savedAt === 'number'
    && typeof candidate.bom === 'boolean'
    && typeof candidate.newline === 'string'
    && NEWLINES.includes(candidate.newline as FileEditNewline)
}

export function readEditDraft(absolutePath: string): FileEditDraft | undefined {
  const store = storage()
  if (store === undefined) return undefined
  try {
    const raw = store.getItem(draftKey(absolutePath))
    if (raw === null) return undefined
    const parsed: unknown = JSON.parse(raw)
    return isDraft(parsed) && parsed.absolutePath === absolutePath ? parsed : undefined
  } catch {
    return undefined
  }
}

export function clearEditDraft(absolutePath: string): void {
  try {
    storage()?.removeItem(draftKey(absolutePath))
  } catch {

  }
}

interface StoredDraft {
  readonly key: string
  readonly draft: FileEditDraft
  readonly size: number
}

function storedDrafts(store: Storage): StoredDraft[] {
  const encoder = new TextEncoder()
  const drafts: StoredDraft[] = []
  for (let index = 0; index < store.length; index += 1) {
    const key = store.key(index)
    if (key === null || !key.startsWith(FILE_EDIT_DRAFT_PREFIX)) continue
    const raw = store.getItem(key)
    if (raw === null) continue
    try {
      const parsed: unknown = JSON.parse(raw)
      if (isDraft(parsed)) drafts.push({ key, draft: parsed, size: encoder.encode(raw).byteLength })
    } catch {

    }
  }
  return drafts
}

export function writeEditDraft(draft: FileEditDraft): boolean {
  const store = storage()
  if (store === undefined) return false
  const encoder = new TextEncoder()
  if (encoder.encode(draft.text).byteLength > FILE_EDIT_MAX_BYTES) return false
  const key = draftKey(draft.absolutePath)
  const raw = JSON.stringify(draft)
  const rawBytes = encoder.encode(raw).byteLength
  if (rawBytes > FILE_EDIT_DRAFT_MAX_BYTES) return false
  try {
    const existing = storedDrafts(store).filter(entry => entry.key !== key)
    let total = existing.reduce((sum, entry) => sum + entry.size, 0) + rawBytes
    existing.sort((left, right) => left.draft.savedAt - right.draft.savedAt)
    while (existing.length + 1 > FILE_EDIT_DRAFT_MAX_COUNT || total > FILE_EDIT_DRAFT_MAX_BYTES) {
      const oldest = existing.shift()
      if (oldest === undefined) break
      store.removeItem(oldest.key)
      total -= oldest.size
    }
    store.setItem(key, raw)
    return true
  } catch {
    return false
  }
}

const flushers = new Map<string, () => void>()

export function registerEditDraftFlusher(address: string, flush: () => void): () => void {
  flushers.set(address, flush)
  return () => {
    if (flushers.get(address) === flush) flushers.delete(address)
  }
}

export function flushEditDraft(address: string): void {
  try {
    flushers.get(address)?.()
  } catch {

  }
}

export function flushAllEditDrafts(): void {
  for (const address of [...flushers.keys()]) flushEditDraft(address)
}

const dirtyStates = new Map<string, boolean>()

const dirtyListeners = new Set<() => void>()

export function editTabDirty(address: string): boolean {
  return dirtyStates.get(address) === true
}

export function setEditTabDirty(address: string, dirty: boolean): void {
  if ((dirtyStates.get(address) === true) === dirty) return
  dirtyStates.set(address, dirty)
  for (const listener of dirtyListeners) listener()
}

export function subscribeEditTabDirty(listener: () => void): () => void {
  dirtyListeners.add(listener)
  return () => { dirtyListeners.delete(listener) }
}
