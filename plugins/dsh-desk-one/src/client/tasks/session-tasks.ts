import type { DeskTask } from '../../contract.js'
import type { DeskTranslator } from '../app/types.js'

export function tasksForSession(tasks: readonly DeskTask[], sessionId: string): readonly DeskTask[] {
  return tasks.filter(task => !task.archived && task.sessionIds.includes(sessionId))
}

export function taskStatusDotState(status: DeskTask['status']): 'idle' | 'warning' | 'done' {
  if (status === 'done') return 'done'
  if (status === 'doing') return 'warning'
  return 'idle'
}

export function taskSummaryLine(body: string): string | undefined {
  const line = body.split(/\r?\n/u).map(entry => entry.trim()).find(entry => entry !== '')
  if (line === undefined) return undefined
  return line.length > 180 ? `${line.slice(0, 179)}…` : line
}

export function taskHoverLines(
  task: DeskTask,
  groupName: string | undefined,
  t: DeskTranslator,
): readonly string[] {
  const lines = [
    task.due === undefined
      ? t('task.sessionPanel.noDue')
      : t('task.sessionPanel.due', { date: task.due.date }),
  ]
  if (groupName !== undefined) lines.push(t('task.sessionPanel.group', { name: groupName }))
  const summary = taskSummaryLine(task.body)
  if (summary !== undefined) lines.push(summary)
  return lines
}
