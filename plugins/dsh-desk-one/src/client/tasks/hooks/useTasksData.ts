

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { CreateTaskRequest, DeskTask, TaskPatchRequest } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'
import { messageOf } from '../../app/utils.js'
import { sameRevisionedSnapshot } from '../refresh.js'
import { useTaskRefresh } from './useTaskRefresh.js'

type Actions = {
  readonly listTasks: () => Promise<readonly DeskTask[]>
  readonly createTask: (input: CreateTaskRequest) => Promise<DeskTask>
  readonly updateTask: (input: { id: string; expectedRevision: number; patch: TaskPatchRequest }) => Promise<DeskTask>
  readonly deleteTask: (id: string) => Promise<void>
}

export interface TasksData {
  readonly tasks: readonly DeskTask[]
  readonly setTasks: Dispatch<SetStateAction<readonly DeskTask[]>>
  readonly loading: boolean
  readonly loadError: string | null
  readonly actionError: string | null
  readonly setActionError: (message: string | null) => void
  readonly reload: () => Promise<void>
  readonly savePatch: (task: DeskTask, patch: TaskPatchRequest) => void
  readonly addTask: (input: CreateTaskRequest) => Promise<DeskTask | null>
  readonly removeWithFeedback: (id: string) => void
}

export function useTasksData(t: DeskTranslator, actions: Actions): TasksData {
  const { listTasks, createTask, updateTask, deleteTask } = actions
  const [tasks, setTasksState] = useState<readonly DeskTask[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const tasksRef = useRef<readonly DeskTask[]>(tasks)
  tasksRef.current = tasks
  const writeChains = useRef(new Map<string, Promise<void>>())
  const loadSeq = useRef(0)
  const localVersion = useRef(0)
  const pendingWrites = useRef(0)
  const loaded = useRef(false)
  const refreshing = useRef(false)

  const setTasks = useCallback<Dispatch<SetStateAction<readonly DeskTask[]>>>(next => {
    localVersion.current += 1
    setTasksState(next)
  }, [])

  const reload = useCallback(async (silent = false): Promise<void> => {
    const seq = ++loadSeq.current
    const version = localVersion.current
    if (!silent) setLoading(true)
    try {
      const next = await listTasks()
      if (seq !== loadSeq.current || version !== localVersion.current) return
      setTasksState(current => sameRevisionedSnapshot(current, next) ? current : next)
      setLoadError(null)
      loaded.current = true
    } catch (reason) {
      if (seq !== loadSeq.current || version !== localVersion.current) return
      if (!silent || !loaded.current) setLoadError(messageOf(reason))
    } finally {
      if (seq === loadSeq.current) setLoading(false)
    }
  }, [listTasks])

  useEffect(() => { void reload() }, [reload])
  const refresh = useCallback((): void => {
    if (pendingWrites.current !== 0 || refreshing.current) return
    refreshing.current = true
    void reload(true).finally(() => { refreshing.current = false })
  }, [reload])
  useTaskRefresh(refresh)

  const enqueueWrite = useCallback((id: string, task: () => Promise<void>): void => {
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

  const replaceTask = useCallback((updated: DeskTask): void => {
    setTasks(current => current.map(task => task.id === updated.id ? updated : task))
  }, [setTasks])

  const savePatch = useCallback((task: DeskTask, patch: TaskPatchRequest): void => {
    enqueueWrite(task.id, async () => {
      const current = tasksRef.current.find(item => item.id === task.id)
      if (current === undefined) return
      try {
        const updated = await updateTask({ id: task.id, expectedRevision: current.revision, patch })
        replaceTask(updated)
        setActionError(null)
      } catch (reason) {
        setActionError(t('state.saveFailed', { message: messageOf(reason) }))
        void reload()
      }
    })
  }, [enqueueWrite, reload, replaceTask, t, updateTask])

  const addTask = useCallback(async (input: CreateTaskRequest): Promise<DeskTask | null> => {
    pendingWrites.current += 1
    localVersion.current += 1
    try {
      const task = await createTask(input)
      setTasks(current => [...current, task])
      setActionError(null)
      return task
    } catch (reason) {
      setActionError(t('state.saveFailed', { message: messageOf(reason) }))
      return null
    } finally {
      pendingWrites.current -= 1
    }
  }, [createTask, setActionError, setTasks, t])

  const removeWithFeedback = useCallback((id: string): void => {
    enqueueWrite(id, async () => {
      try {
        await deleteTask(id)
        setTasks(current => current.filter(task => task.id !== id))
        setActionError(null)
      } catch (reason) {
        setActionError(t('state.saveFailed', { message: messageOf(reason) }))
      }
    })
  }, [deleteTask, enqueueWrite, setTasks, t])

  return {
    tasks, setTasks, loading, loadError, actionError, setActionError,
    reload, savePatch, addTask, removeWithFeedback,
  }
}
