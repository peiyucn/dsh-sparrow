import type { TaskStatus } from '../../../contract.js'
import type { DropTarget, GroupDropTarget } from './TaskColumn.js'

export function resolveCardDropTarget(x: number, y: number, movingTaskId: string): DropTarget | null {
  const element = document.elementFromPoint(x, y) as HTMLElement | null
  const lane = element?.closest<HTMLElement>('[data-lane]')
  if (lane === null || lane === undefined) return null
  const status = lane.dataset.lane as TaskStatus | undefined
  if (status === undefined) return null
  const zone = element?.closest<HTMLElement>('[data-group-id]')
  const groupId = zone?.dataset.groupId === undefined || zone.dataset.groupId === ''
    ? undefined
    : zone.dataset.groupId
  if (groupId !== undefined) {
    const cards = [...zone!.querySelectorAll<HTMLElement>('[data-task-id]')]
    let index = cards.length
    for (const [position, card] of cards.entries()) {
      const rect = card.getBoundingClientRect()
      if (y < rect.top + rect.height / 2) {
        index = position
        break
      }
    }
    return { status, groupId, index }
  }

  const blocks = [...lane.querySelectorAll<HTMLElement>('.dsh-task-block')]
  let index = 0
  for (const block of blocks) {
    if (block.querySelector<HTMLElement>('[data-task-id]')?.dataset.taskId === movingTaskId) continue
    const rect = block.getBoundingClientRect()
    if (y < rect.top + rect.height / 2) break
    index += 1
  }
  return { status, index, block: true }
}

export function resolveGroupDropTarget(x: number, y: number, excludeGroupId: string): GroupDropTarget | null {
  const element = document.elementFromPoint(x, y) as HTMLElement | null
  const lane = element?.closest<HTMLElement>('[data-lane]')
  if (lane === null || lane === undefined) return null
  const status = lane.dataset.lane as TaskStatus | undefined
  if (status === undefined) return null
  let index = 0
  for (const block of lane.querySelectorAll<HTMLElement>('.dsh-task-block')) {
    if (block.querySelector<HTMLElement>('.dsh-task-group')?.dataset.groupId === excludeGroupId) continue
    const rect = block.getBoundingClientRect()
    if (y < rect.top + rect.height / 2) break
    index += 1
  }
  return { status, index }
}
