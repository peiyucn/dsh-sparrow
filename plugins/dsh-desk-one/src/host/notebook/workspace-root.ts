import { WorkspaceId, type EnvironmentId, type EnvironmentResource } from '@deepseek-ai/dsh-workspace'
import { DeskError } from '../http.js'


export interface WorkspaceRegistryLike {
  get(id: WorkspaceId): { readonly defaultEnvironmentId: EnvironmentId } | undefined
  readonly environments: {
    mainDirectory(id: EnvironmentId): string
    get?(id: EnvironmentId): { readonly resources: readonly EnvironmentResource[] } | undefined
  }
}


function requireWorkspace(registry: WorkspaceRegistryLike, workspaceId: string) {
  if (workspaceId.trim() === '') throw new DeskError('BAD_BODY', '缺少 workspaceId')
  const workspace = registry.get(WorkspaceId(workspaceId))
  if (workspace === undefined) throw new DeskError('UNKNOWN_WORKSPACE', '工作区不存在', 404)
  return workspace
}


function rootKey(path: string): string {
  const trimmed = path.trim()
  let normalized = trimmed.replace(/\\/gu, '/').replace(/\/+$/u, '')
  if (normalized === '' && trimmed.startsWith('/')) return '/'
  if (/^[A-Za-z]:$/u.test(normalized)) normalized += '/'
  if (/^[A-Za-z]:\//u.test(normalized) || normalized.startsWith('//')) normalized = normalized.toLowerCase()
  return normalized
}


export function workspaceRootsOf(registry: WorkspaceRegistryLike, workspaceId: string): readonly string[] {
  const workspace = requireWorkspace(registry, workspaceId)
  const environment = registry.environments.get?.(workspace.defaultEnvironmentId)
  const roots: string[] = []
  for (const resource of environment?.resources ?? []) {
    if (resource.kind !== 'dir') continue
    const path = resource.path.trim()
    if (path !== '' && !roots.includes(path)) roots.push(path)
  }
  if (roots.length > 0) return roots
  const main = registry.environments.mainDirectory(workspace.defaultEnvironmentId)
  return main.trim() === '' ? [] : [main]
}


export function workspaceRootOf(registry: WorkspaceRegistryLike, workspaceId: string): string {
  const workspace = requireWorkspace(registry, workspaceId)
  return registry.environments.mainDirectory(workspace.defaultEnvironmentId)
}


export function resolveWorkspaceRoot(
  registry: WorkspaceRegistryLike,
  workspaceId: string,
  requestedRoot?: string,
): string {
  const requested = requestedRoot?.trim() ?? ''
  if (requested === '') return workspaceRootOf(registry, workspaceId)
  const roots = workspaceRootsOf(registry, workspaceId)
  const target = rootKey(requested)
  const matched = roots.find(root => rootKey(root) === target)
  if (matched === undefined) throw new DeskError('BAD_BODY', '所选目录不属于该工作区')
  return matched
}
