export type RevisionViewMode = 'preview' | 'annotate' | 'edit' | 'split'

export interface RevisionNavigationParams {
  readonly mode?: RevisionViewMode
  readonly path?: string
  readonly fileId?: string
  readonly workspaceId?: string
  readonly markOnOpen?: boolean
}

const VIEW_STORAGE_PREFIX = 'dsh-desk-one.revision-view.v1:'

function isRevisionViewMode(value: unknown): value is RevisionViewMode {
  return value === 'preview' || value === 'annotate' || value === 'edit' || value === 'split'
}

export function readRevisionViewMode(address: string): RevisionViewMode | undefined {
  try {
    const value = localStorage.getItem(`${VIEW_STORAGE_PREFIX}${address}`)
    return isRevisionViewMode(value) ? value : undefined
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
