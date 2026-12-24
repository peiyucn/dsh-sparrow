export type ArchiveFileActionBlock = 'live' | 'backend'

export interface ArchiveFileActionAvailability {
  readonly disabled: boolean
  readonly reason?: ArchiveFileActionBlock
}

export function archiveFileActionAvailability(
  session: { readonly live?: boolean; readonly backendSupported: boolean },
): ArchiveFileActionAvailability {
  if (session.live === true) return { disabled: true, reason: 'live' }
  if (!session.backendSupported) return { disabled: true, reason: 'backend' }
  return { disabled: false }
}
