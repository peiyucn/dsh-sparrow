import type {
  EnvironmentResource, EnvironmentView, IWorkspaces, WorkspaceView,
} from '@deepseek-ai/dsh-api-workspace-controller/client'
import type { UiWorkspace } from '@deepseek-ai/dsh-client-ui-workspace/client'


export interface WorkspacePathView {
  readonly workspaceId: string
  readonly path: string
  readonly title: string
  readonly roots: readonly string[]
}


export interface WorkspaceRootMatch {
  readonly workspace: WorkspacePathView
  readonly rootPath: string
}


export type WorkspacesServiceLike = Pick<IWorkspaces, 'list' | 'environments' | 'create'>


export type UiWorkspaceLike = Pick<UiWorkspace, 'pickDirectory' | 'editProject'>


function directoryRoots(resources: readonly EnvironmentResource[]): readonly string[] {
  const roots: string[] = []
  for (const resource of resources) {
    if (resource.kind !== 'dir') continue
    const path = resource.path.trim()
    if (path !== '' && !roots.includes(path)) roots.push(path)
  }
  return roots
}


export function workspaceViewsFrom(
  items: readonly Pick<WorkspaceView, 'workspaceId' | 'path' | 'title' | 'defaultEnvironmentId'>[],
  environments: readonly Pick<EnvironmentView, 'environmentId' | 'resources'>[],
): readonly WorkspacePathView[] {
  const byId = new Map(environments.map(environment => [String(environment.environmentId), environment]))
  return items.map((workspace) => {
    const environment = byId.get(String(workspace.defaultEnvironmentId))
    const declared = environment === undefined ? [] : directoryRoots(environment.resources)
    const fallback = workspace.path.trim() === '' ? [] : [workspace.path]
    const roots = declared.length > 0 ? declared : fallback
    return {
      workspaceId: String(workspace.workspaceId),
      title: workspace.title,
      path: roots[0] ?? workspace.path,
      roots,
    }
  })
}


function hasPrefix(target: string, prefix: string): boolean {
  if (prefix === '') return false
  if (target === prefix) return true
  if (prefix.endsWith('/')) return target.startsWith(prefix)
  return target.startsWith(`${prefix}/`)
}


export function findWorkspaceRootForPath(
  workspaces: readonly WorkspacePathView[],
  absolutePath: string,
): WorkspaceRootMatch | undefined {
  const file = normalizeAbsolute(absolutePath)
  if (file === '') return undefined
  const caseless = /^[A-Za-z]:\//u.test(file) || file.startsWith('//')
  const fold = (value: string): string => (caseless ? value.toLowerCase() : value)
  const target = fold(file)
  let best: WorkspaceRootMatch | undefined
  let bestLength = -1
  for (const workspace of workspaces) {
    const roots = workspace.roots.length > 0 ? workspace.roots : [workspace.path]
    for (const root of roots) {
      const prefix = fold(normalizeAbsolute(root))
      if (!hasPrefix(target, prefix) || prefix.length <= bestLength) continue
      best = { workspace, rootPath: root }
      bestLength = prefix.length
    }
  }
  return best
}


export function findWorkspaceForPath(
  workspaces: readonly WorkspacePathView[],
  absolutePath: string,
): WorkspacePathView | undefined {
  return findWorkspaceRootForPath(workspaces, absolutePath)?.workspace
}


export function relativeToWorkspace(absolutePath: string, rootPath: string): string {
  const file = normalizeAbsolute(absolutePath)
  const root = normalizeAbsolute(rootPath)
  const start = root.endsWith('/') ? root.length : root.length + 1
  return file.slice(start)
}


export function joinUnderRoot(rootPath: string, relativePath: string): string {
  const root = normalizeAbsolute(rootPath)
  const relative = relativePath.replace(/\\/gu, '/').replace(/^\/+/u, '')
  if (relative === '') return root
  return root.endsWith('/') ? `${root}${relative}` : `${root}/${relative}`
}


function normalizeAbsolute(path: string): string {
  let normalized = path.replace(/\\/gu, '/').replace(/\/+$/u, '')
  if (/^[A-Za-z]:$/u.test(normalized)) normalized += '/'
  if (normalized === '' && path.startsWith('/')) return '/'
  return normalized
}


export interface WorkspaceAccess {

  list(): readonly WorkspacePathView[]
  isSettled(): boolean
  subscribe(listener: () => void): () => void

  createFromPicker(confirmInstallationDirectory?: (path: string) => Promise<boolean>): Promise<WorkspacePathView | null>
  editWorkspace(workspaceId: string): boolean
  attach(service: WorkspacesServiceLike): () => void
  attachNavigation(navigation: UiWorkspaceLike): () => void
}


function isInstallationDirectoryRefusal(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  const candidate = error as { readonly name?: unknown; readonly rpcError?: { readonly code?: unknown } }
  return candidate.name === 'WorkspaceCreateError' && candidate.rpcError?.code === 'workspace/installation-directory'
}


export function createWorkspaceAccess(): WorkspaceAccess {
  let workspaces: WorkspacesServiceLike | undefined
  let navigation: UiWorkspaceLike | undefined
  const listeners = new Set<() => void>()
  let stopList: (() => void) | undefined
  let stopEnvironments: (() => void) | undefined
  const emit = (): void => {
    for (const listener of [...listeners]) listener()
  }
  const environmentsOf = (service: WorkspacesServiceLike): readonly EnvironmentView[] => (
    service.environments?.getSnapshot() ?? []
  )
  const clearSubscriptions = (): void => {
    stopList?.()
    stopEnvironments?.()
    stopList = undefined
    stopEnvironments = undefined
  }
  return {
    list: () => {
      if (workspaces === undefined) return []
      return workspaceViewsFrom(workspaces.list.getSnapshot().items, environmentsOf(workspaces))
    },
    isSettled: () => workspaces === undefined || workspaces.list.getSnapshot().phase === 'ready',
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    async createFromPicker(confirmInstallationDirectory) {
      if (navigation === undefined || workspaces === undefined) return null
      const path = await navigation.pickDirectory()
      if (path === null || path === '') return null
      let created
      try {
        created = await workspaces.create({ path })
      } catch (error: unknown) {
        if (!isInstallationDirectoryRefusal(error) || confirmInstallationDirectory === undefined) throw error
        if (!(await confirmInstallationDirectory(path))) return null
        created = await workspaces.create({ path, acceptInstallationDirectory: true })
      }
      return workspaceViewsFrom([created], environmentsOf(workspaces))[0] ?? null
    },
    editWorkspace(workspaceId) {
      if (navigation === undefined || typeof navigation.editProject !== 'function') return false
      navigation.editProject(workspaceId as Parameters<UiWorkspace['editProject']>[0])
      return true
    },
    attach(service) {
      clearSubscriptions()
      workspaces = service
      stopList = service.list.subscribe(emit)
      stopEnvironments = service.environments?.subscribe(emit)
      emit()
      return () => {
        if (workspaces !== service) return
        clearSubscriptions()
        workspaces = undefined
        emit()
      }
    },
    attachNavigation(service) {
      navigation = service
      return () => { if (navigation === service) navigation = undefined }
    },
  }
}
