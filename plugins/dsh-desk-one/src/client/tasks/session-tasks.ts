import type { DeskTask } from '../../contract.js'

export function tasksForSession(tasks: readonly DeskTask[], sessionId: string): readonly DeskTask[] {
  return tasks.filter(task => !task.archived && task.sessionIds.includes(sessionId))
}
