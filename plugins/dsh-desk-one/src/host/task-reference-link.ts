import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent'
import { PACKAGE_NAME } from '../constants.js'
import type { DeskTask } from '../contract.js'

interface TaskLinkStore {
  listTasks(): readonly DeskTask[]
  updateTask(id: string, expectedRevision: number, patch: { readonly sessionIds: readonly string[] }): Promise<unknown>
}

interface MessageLike {
  readonly role?: unknown
  readonly source?: { readonly kind?: unknown; readonly references?: unknown }
  readonly content?: unknown
}

function mentionSessionId(token: string): string | undefined {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8')
    const parsed: unknown = JSON.parse(decoded)
    return typeof parsed === 'string' && parsed !== '' ? parsed : undefined
  } catch {
    return undefined
  }
}

export function referencedSessionIds(messages: readonly unknown[]): string[] {
  const ids: string[] = []
  const add = (id: unknown): void => {
    if (typeof id === 'string' && id !== '' && !ids.includes(id)) ids.push(id)
  }
  for (const raw of messages) {
    if (typeof raw !== 'object' || raw === null) continue
    const message = raw as MessageLike
    if (message.source?.kind === 'session-reference' && Array.isArray(message.source.references)) {
      for (const reference of message.source.references) {
        if (typeof reference === 'object' && reference !== null) add((reference as { sessionId?: unknown }).sessionId)
      }
    }
    if (message.role !== 'user' || !Array.isArray(message.content)) continue
    for (const block of message.content) {
      if (typeof block !== 'object' || block === null) continue
      const text = (block as { text?: unknown }).text
      if (typeof text !== 'string' || !text.includes('dsh-session:')) continue
      for (const match of text.matchAll(/dsh-session:([A-Za-z0-9_-]+)/gu)) add(mentionSessionId(match[1] ?? ''))
    }
  }
  return ids
}

export function taskToAutoLink(
  tasks: readonly DeskTask[],
  referencedSessionIds: readonly string[],
  currentSessionId: string,
): DeskTask | undefined {
  if (tasks.some(task => task.sessionIds.includes(currentSessionId))) return undefined
  const referenced = new Set(referencedSessionIds)
  const candidates = tasks.filter(task => !task.archived
    && task.sessionIds.some(sessionId => referenced.has(sessionId)))
  return candidates.length === 1 ? candidates[0] : undefined
}

export async function linkTasksFromReferences(
  store: TaskLinkStore,
  currentSessionId: string,
  messages: readonly unknown[],
): Promise<string | undefined> {
  const referenced = referencedSessionIds(messages)
  if (referenced.length === 0) return undefined
  const task = taskToAutoLink(store.listTasks(), referenced, currentSessionId)
  if (task === undefined) return undefined
  await store.updateTask(task.id, task.revision, {
    sessionIds: [...task.sessionIds, currentSessionId],
  })
  return task.id
}

export function installTaskReferenceLink(ctx: Context, store: TaskLinkStore): void {
  if (typeof ctx.on !== 'function' || typeof ctx.effect !== 'function') return
  ctx.effect(() => ctx.on('agent/pre-step', async ({ agent, messages }, next) => {
    const decision = await next()
    if (decision.kind !== 'enter' || agent.session.header.origin === 'subagent') return decision
    try {
      await linkTasksFromReferences(store, String(agent.id), [...messages, ...decision.messages])
    } catch (error: unknown) {
      ctx.logger.warn(`${PACKAGE_NAME}: 引用会话自动补挂任务失败：${error instanceof Error ? error.message : String(error)}`)
    }
    return decision
  }, { prepend: true }), 'dsh-desk-one: task link for referenced sessions')
}
