export type RevisionViewMode = 'annotate' | 'edit'

export interface RevisionNavigationParams {
  readonly mode?: RevisionViewMode
  readonly path?: string
  readonly fileId?: string
  readonly workspaceId?: string
  readonly markOnOpen?: boolean
}

export interface RevisionFileIdentity {
  readonly path: string
  readonly fileId: string
  readonly workspaceId: string
}

const VIEW_STORAGE_PREFIX = 'dsh-desk-one.revision-view.v2:'

const COMPARE_STORAGE_KEY = 'dsh-desk-one.edit-compare.v1'

export const DEFAULT_REVISION_VIEW_MODE: RevisionViewMode = 'annotate'

export function normalizeRevisionViewMode(value: unknown): RevisionViewMode | undefined {
  if (value === 'annotate') return 'annotate'
  if (value === 'edit' || value === 'preview' || value === 'split') return 'edit'
  return undefined
}

export function readRevisionViewMode(address: string): RevisionViewMode | undefined {
  try {
    return normalizeRevisionViewMode(localStorage.getItem(`${VIEW_STORAGE_PREFIX}${address}`))
  } catch {
    return undefined
  }
}

export function writeRevisionViewMode(address: string, mode: RevisionViewMode): void {
  try {
    localStorage.setItem(`${VIEW_STORAGE_PREFIX}${address}`, mode)
  } catch {

  }
}

export function readEditCompare(): boolean {
  try {
    return localStorage.getItem(COMPARE_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function writeEditCompare(enabled: boolean): void {
  try {
    localStorage.setItem(COMPARE_STORAGE_KEY, enabled ? '1' : '0')
  } catch {

  }
}

export function resolveRevisionViewMode(navMode: unknown, address: string): RevisionViewMode {
  return normalizeRevisionViewMode(navMode) ?? readRevisionViewMode(address) ?? DEFAULT_REVISION_VIEW_MODE
}

export function revisionNavigationParams(
  current: RevisionNavigationParams | undefined,
  identity: RevisionFileIdentity | null,
  mode: RevisionViewMode,
): RevisionNavigationParams {
  return {
    ...(current ?? {}),
    ...(identity === null ? {} : { path: identity.path, fileId: identity.fileId, workspaceId: identity.workspaceId }),
    mode,
  }
}
