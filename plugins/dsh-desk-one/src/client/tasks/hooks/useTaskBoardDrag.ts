import { useCallback, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { DeskTask, DeskTaskGroup } from '../../../contract.js'
import type { DropTarget, GroupDropTarget } from '../components/TaskColumn.js'
import {
  TASK_DRAG_BLOCKED_SELECTOR, createCardGhost, createGroupGhost, exceedsDragThreshold, lockSelection, placeGhost,
} from '../components/taskDrag.js'
import { resolveCardDropTarget, resolveGroupDropTarget } from '../components/taskBoardDrop.js'
import type { TaskBoardApi } from './useTaskBoard.js'

export function useTaskBoardDrag(board: TaskBoardApi): {
  readonly draggingId: string | null
  readonly dropTarget: DropTarget | null
  readonly groupDrag: DeskTaskGroup | null
  readonly groupDrop: GroupDropTarget | null
  readonly startDrag: (task: DeskTask, event: ReactPointerEvent<HTMLElement>) => void
  readonly startGroupDrag: (group: DeskTaskGroup, event: ReactPointerEvent<HTMLElement>) => void
} {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
  const [groupDrag, setGroupDrag] = useState<DeskTaskGroup | null>(null)
  const [groupDrop, setGroupDrop] = useState<GroupDropTarget | null>(null)

  const startDrag = useCallback((task: DeskTask, event: ReactPointerEvent<HTMLElement>): void => {
    const target = event.target as HTMLElement
    if (event.button !== 0 || target.closest(TASK_DRAG_BLOCKED_SELECTOR) !== null) return
    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    const offsetX = event.clientX - rect.left
    const offsetY = event.clientY - rect.top
    const startX = event.clientX
    const startY = event.clientY
    let releaseSelection: (() => void) | null = null
    let ghost: HTMLElement | null = null
    let moved = false
    let latest: DropTarget | null = null

    const begin = (): void => {
      releaseSelection = lockSelection()
      ghost = createCardGhost(card)
      placeGhost(ghost, rect.left, rect.top, rect.width)
      document.body.appendChild(ghost)
      card.style.visibility = 'hidden'
      setDraggingId(task.id)
    }
    const onMove = (moveEvent: PointerEvent): void => {
      if (moveEvent.buttons === 0) { onCancel(); return }
      if (!moved) {
        if (!exceedsDragThreshold(startX, startY, moveEvent.clientX, moveEvent.clientY)) return
        moved = true
        begin()
      }
      if (ghost === null) return
      ghost.style.left = `${moveEvent.clientX - offsetX}px`
      ghost.style.top = `${moveEvent.clientY - offsetY}px`
      latest = resolveCardDropTarget(moveEvent.clientX, moveEvent.clientY, task.id)
      setDropTarget(latest)
    }
    const cleanup = (): void => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onFinish)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onKey)
      releaseSelection?.()
      releaseSelection = null
      setDraggingId(null)
      setDropTarget(null)
    }

    const suppressNextClick = (): void => {
      const blocker = (clickEvent: MouseEvent): void => {
        clickEvent.stopPropagation()
        clickEvent.preventDefault()
      }
      window.addEventListener('click', blocker, { capture: true, once: true })
    }
    const flyBack = (): void => {
      if (ghost === null) return
      const element = ghost
      element.style.transition = 'left 180ms ease, top 180ms ease'
      element.style.left = `${rect.left}px`
      element.style.top = `${rect.top}px`
      window.setTimeout(() => {
        element.remove()
        card.style.visibility = ''
      }, 200)
    }
    const onFinish = (): void => {
      cleanup()

      if (!moved || ghost === null) return
      suppressNextClick()
      if (latest === null) {
        flyBack()
        return
      }
      ghost.remove()
      card.style.visibility = ''
      board.moveTask(task.id, latest.status, latest.groupId, latest.index)
    }
    const onCancel = (): void => {
      cleanup()
      flyBack()
    }
    const onKey = (keyEvent: KeyboardEvent): void => {
      if (keyEvent.key === 'Escape') onCancel()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onFinish)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onKey)
  }, [board])

  const startGroupDrag = useCallback((group: DeskTaskGroup, event: ReactPointerEvent<HTMLElement>): void => {
    const target = event.target as HTMLElement
    if (event.button !== 0 || target.closest(TASK_DRAG_BLOCKED_SELECTOR) !== null) return
    const block = event.currentTarget.closest<HTMLElement>('.dsh-task-group')
    if (block === null) return
    const rect = block.getBoundingClientRect()
    const offsetX = event.clientX - rect.left
    const offsetY = event.clientY - rect.top
    const startX = event.clientX
    const startY = event.clientY
    let releaseSelection: (() => void) | null = null
    let ghost: HTMLElement | null = null
    let moved = false
    let latest: GroupDropTarget | null = null

    const begin = (): void => {
      releaseSelection = lockSelection()
      ghost = createGroupGhost(block)
      placeGhost(ghost, rect.left, rect.top, rect.width)
      document.body.appendChild(ghost)
      setGroupDrag(group)
    }
    const onMove = (moveEvent: PointerEvent): void => {
      if (moveEvent.buttons === 0) { onCancel(); return }
      if (!moved) {
        if (!exceedsDragThreshold(startX, startY, moveEvent.clientX, moveEvent.clientY)) return
        moved = true
        begin()
      }
      if (ghost === null) return
      ghost.style.left = `${moveEvent.clientX - offsetX}px`
      ghost.style.top = `${moveEvent.clientY - offsetY}px`
      latest = resolveGroupDropTarget(moveEvent.clientX, moveEvent.clientY, group.id)
      setGroupDrop(latest)
    }
    const cleanup = (): void => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onFinish)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onKey)
      releaseSelection?.()
      releaseSelection = null
      setGroupDrag(null)
      setGroupDrop(null)
    }
    const flyBack = (): void => {
      if (ghost === null) return
      const element = ghost
      element.style.transition = 'left 180ms ease, top 180ms ease'
      element.style.left = `${rect.left}px`
      element.style.top = `${rect.top}px`
      window.setTimeout(() => element.remove(), 200)
    }
    const onFinish = (): void => {
      cleanup()

      if (!moved || ghost === null) return
      if (latest === null) {
        flyBack()
        return
      }
      ghost.remove()
      board.moveGroupBlock(group, latest.status, latest.index)
    }
    const onCancel = (): void => {
      cleanup()
      flyBack()
    }
    const onKey = (keyEvent: KeyboardEvent): void => {
      if (keyEvent.key === 'Escape') onCancel()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onFinish)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onKey)
  }, [board])

  return { draggingId, dropTarget, groupDrag, groupDrop, startDrag, startGroupDrag }
}
