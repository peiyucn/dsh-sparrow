


import type { EnvironmentView, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client'


export interface SnapshotLike<T> {
  getSnapshot(): T
}


export interface SidebarRightLike {
  openTab(kind: string, options?: { readonly params?: unknown }): void
  openResource?(address: string, options?: { readonly kind?: string; readonly params?: unknown }): void

  readonly mounted?: SnapshotLike<string | undefined>
  isFullscreen?(): boolean
  exitFullscreen?(): void
}


export interface SessionsLike {
  scope(id: string): SessionScopeLike | undefined

  readonly list?: SnapshotLike<{
    readonly ids?: readonly string[]
    readonly byId?: Readonly<Record<string, {
      readonly retainedBy?: Readonly<Record<string, number | undefined>>
    }>>

    readonly projectionsBySession?: Readonly<Record<string, {
      readonly values?: { readonly sessionStats?: { readonly turns?: number } | null }
    }>>
  }>

  readonly refreshProjections?: (sessionId: string) => Promise<void>
}


export interface WorkspacesLike {
  readonly list?: SnapshotLike<{
    readonly archivedSessionIds?: readonly string[]
    readonly items?: readonly WorkspaceView[]
  }>
  readonly environments?: SnapshotLike<readonly EnvironmentView[]>
}


export interface SessionScopeLike {
  get(name: string): unknown
}


export interface SessionInputLike {
  insertQuote(text: string): boolean
  focus(): void
}


export interface ConversationLike {
  readonly input: { for(scope: unknown): SessionInputLike }
}


export interface SessionNavigationLike {

  startSession(workspaceId?: string, options?: { readonly prompt?: string; readonly agentPreset?: string }): void

  openWorkspace?(
    workspaceId: string,
    beforeOpen?: (sessionId: string) => void,
    options?: { readonly agentPreset?: string },
  ): Promise<void>

  openSession?(sessionId: string): void
}
