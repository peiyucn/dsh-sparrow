

import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import type { CreateTaskGroupRequest, DeskTask, DeskTaskGroup, TaskGroupPatchRequest, TaskStatus } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'
import { messageOf } from '../../app/utils.js'
import { sameRevisionedSnapshot } from '../refresh.js'
import { useTaskRefresh } from './useTaskRefresh.js'

interface Actions {
  readonly listGroups: () => Promise<readonly DeskTaskGroup[]>
  readonly createGroup: (input: CreateTaskGroupRequest) => Promise<DeskTaskGroup>
  readonly updateGroup: (input: {
    id: string
    expectedRevision: number
    patch: TaskGroupPatchRequest
  }) => Promise<DeskTaskGroup>
  readonly moveGroup: (input: {
    id: string
    expectedRevision: number
    status: string
    order?: number
  }) => Promise<{ group: DeskTaskGroup; tasks: readonly DeskTask[] }>
  readonly deleteGroup: (id: string) => Promise<void>
  readonly archiveGroup: (input: {
    id: string
    expectedRevision: number
    archived: boolean
  }) => Promise<{ group: DeskTaskGroup; tasks: readonly DeskTask[] }>
}

export interface GroupsData {
  readonly groups: readonly DeskTaskGroup[]
  readonly loading: boolean
  readonly loadError: string | null
  readonly actionError: string | null
  readonly setActionError: (message: string | null) => void
  readonly reload: () => Promise<void>
  readonly createGroup: (input: CreateTaskGroupRequest) => Promise<DeskTaskGroup | null>
  readonly renameGroup: (group: DeskTaskGroup, name: string) => void

  readonly setGroupOrders: (entries: readonly { group: DeskTaskGroup; order: number }[]) => void
  readonly removeGroup: (group: DeskTaskGroup) => void

  readonly moveGroupToLane: (group: DeskTaskGroup, status: TaskStatus, order?: number) => Promise<{
    group: DeskTaskGroup
    tasks: readonly DeskTask[]
    groups: readonly DeskTaskGroup[]
  } | null>

  readonly archiveGroup: (group: DeskTaskGroup, archived: boolean) => Promise<{
    group: DeskTaskGroup
    tasks: readonly DeskTask[]
  } | null>
}

export function useGroupsData(t: DeskTranslator, actions: Actions): GroupsData {
  const { listGroups, createGroup, updateGroup, moveGroup, deleteGroup, archiveGroup } = actions
  const [groups, setGroupsState] = useState<readonly DeskTaskGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const groupsRef = useRef<readonly DeskTaskGroup[]>(groups)
  groupsRef.current = groups
  const writeChains = useRef(new Map<string, Promise<void>>())
  const loadSeq = useRef(0)
  const localVersion = useRef(0)
  const pendingWrites = useRef(0)
  const loaded = useRef(false)
  const refreshing = useRef(false)

  const setGroups = useCallback<Dispatch<SetStateAction<readonly DeskTaskGroup[]>>>(next => {
    localVersion.current += 1
    setGroupsState(next)
  }, [])

  const reload = useCallback(async (silent = false): Promise<void> => {
    const seq = ++loadSeq.current
    const version = localVersion.current
    if (!silent) setLoading(true)
    try {
      const next = await listGroups()
      if (seq !== loadSeq.current || version !== localVersion.current) return
      setGroupsState(current => sameRevisionedSnapshot(current, next) ? current : next)
      setLoadError(null)
      loaded.current = true
    } catch (reason) {
      if (seq !== loadSeq.current || version !== localVersion.current) return
      if (!silent || !loaded.current) setLoadError(messageOf(reason))
    } finally {
      if (seq === loadSeq.current) setLoading(false)
    }
  }, [listGroups])

  useEffect(() => { void reload() }, [reload])
  const refresh = useCallback((): void => {
    if (pendingWrites.current !== 0 || refreshing.current) return
    refreshing.current = true
    void reload(true).finally(() => { refreshing.current = false })
  }, [reload])
  useTaskRefresh(refresh)

  const replace = useCallback((updated: DeskTaskGroup): void => {
    setGroups(current => current.map(group => group.id === updated.id ? updated : group))
  }, [setGroups])

  const enqueue = useCallback((id: string, task: () => Promise<void>): void => {
    pendingWrites.current += 1
    localVersion.current += 1
    const previous = writeChains.current.get(id) ?? Promise.resolve()
    const next = previous.then(task, task)
    writeChains.current.set(id, next)
    void next.finally(() => {
      pendingWrites.current -= 1
      if (writeChains.current.get(id) === next) writeChains.current.delete(id)
    })
  }, [])

  const run = useCallback(async (task: () => Promise<void>): Promise<void> => {
    try {
      await task()
      setActionError(null)
    } catch (reason) {
      setActionError(t('state.saveFailed', { message: messageOf(reason) }))
      void reload()
    }
  }, [reload, t])

  const createGroupAction = useCallback(async (input: CreateTaskGroupRequest): Promise<DeskTaskGroup | null> => {
    pendingWrites.current += 1
    localVersion.current += 1
    try {
      const group = await createGroup(input)
      setGroups(current => [...current, group])
      setActionError(null)
      return group
    } catch (reason) {
      setActionError(t('state.saveFailed', { message: messageOf(reason) }))
      return null
    } finally {
      pendingWrites.current -= 1
    }
  }, [createGroup, setActionError, setGroups, t])

  const renameGroup = useCallback((group: DeskTaskGroup, name: string): void => {
    const trimmed = name.trim()
    if (trimmed === '' || trimmed === group.name) return
    setGroups(current => current.map(item => item.id === group.id ? { ...item, name: trimmed } : item))
    enqueue(group.id, () => run(async () => {
      const updated = await updateGroup({ id: group.id, expectedRevision: group.revision, patch: { name: trimmed } })
      replace(updated)
    }))
  }, [enqueue, replace, run, setGroups, updateGroup])

  const setGroupOrders = useCallback((entries: readonly { group: DeskTaskGroup; order: number }[]): void => {
    if (entries.length === 0) return
    const byId = new Map(entries.map(entry => [entry.group.id, entry.order]))
    setGroups(current => current.map(group => {
      const order = byId.get(group.id)
      return order === undefined || group.order === order ? group : { ...group, order }
    }))
    for (const entry of entries) {
      if (entry.group.order === entry.order) continue
      enqueue(entry.group.id, () => run(async () => {
        const updated = await updateGroup({
          id: entry.group.id,
          expectedRevision: entry.group.revision,
          patch: { order: entry.order },
        })
        replace(updated)
      }))
    }
  }, [enqueue, replace, run, setGroups, updateGroup])

  const removeGroup = useCallback((group: DeskTaskGroup): void => {
    setGroups(current => current.filter(item => item.id !== group.id))
    enqueue(group.id, () => run(async () => {
      await deleteGroup(group.id)
    }))
  }, [deleteGroup, enqueue, run, setGroups])

  const moveGroupToLane = useCallback(async (group: DeskTaskGroup, status: TaskStatus, order?: number) => {
    pendingWrites.current += 1
    localVersion.current += 1
    try {
      const result = await moveGroup({ id: group.id, expectedRevision: group.revision, status, order })


      let latestGroups = (result as { groups?: readonly DeskTaskGroup[] }).groups
      if (latestGroups === undefined) {
        try {
          latestGroups = await listGroups()
        } catch {
          latestGroups = groupsRef.current
        }
      }
      setGroups(latestGroups)
      setActionError(null)
      return { group: result.group, tasks: result.tasks, groups: latestGroups }
    } catch (reason) {
      setActionError(t('state.saveFailed', { message: messageOf(reason) }))
      void reload()
      return null
    } finally {
      pendingWrites.current -= 1
    }
  }, [listGroups, moveGroup, reload, setActionError, setGroups, t])

  const archiveGroupAction = useCallback(async (group: DeskTaskGroup, archived: boolean) => {
    pendingWrites.current += 1
    localVersion.current += 1
    try {
      const result = await archiveGroup({ id: group.id, expectedRevision: group.revision, archived })
      replace(result.group)
      setActionError(null)
      return result
    } catch (reason) {
      setActionError(t('state.saveFailed', { message: messageOf(reason) }))
      void reload()
      return null
    } finally {
      pendingWrites.current -= 1
    }
  }, [archiveGroup, reload, replace, setActionError, t])

  return {
    groups, loading, loadError, actionError, setActionError,
    reload, createGroup: createGroupAction, renameGroup, setGroupOrders, removeGroup,
    moveGroupToLane, archiveGroup: archiveGroupAction,
  }
}
