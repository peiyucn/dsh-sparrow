import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Context } from '@deepseek-ai/cordis'
import { SessionId } from '@deepseek-ai/dsh-session'
import { deleteSessionPermanently } from '../../../lib/host/sessions/delete.js'
import { SessionsError } from '../../../lib/host/sessions/errors.js'

type DeleteFn = (sessionId: SessionId) => Promise<readonly SessionId[]>

function ctxWith(deleteSession: DeleteFn): Context {
  return { workspaceRegistry: { deleteSession } } as unknown as Context
}

function namedError(name: string, extra: Record<string, unknown> = {}): Error {
  const error = new Error(name)
  error.name = name
  Object.assign(error, extra)
  return error
}

describe('彻底删除委托官方 workspaceRegistry.deleteSession', () => {
  it('返回官方删除集合：root 之外的 id 作为 subagentIds，workspaceIds 原样回传', async () => {
    const calls: string[] = []
    const ctx = ctxWith(async (sessionId) => {
      calls.push(String(sessionId))
      return [SessionId('root'), SessionId('sub-1'), SessionId('side-1')]
    })

    const result = await deleteSessionPermanently(ctx, SessionId('root'), ['w-1', 'w-2'])

    assert.deepEqual(calls, ['root'])
    assert.deepEqual(result, {
      ok: true,
      deleted: true,
      workspaceIds: ['w-1', 'w-2'],
      subagentIds: ['sub-1', 'side-1'],
    })
  })

  it('根会话没有子会话时 subagentIds 为空', async () => {
    const ctx = ctxWith(async () => [SessionId('root')])
    const result = await deleteSessionPermanently(ctx, SessionId('root'), [])
    assert.deepEqual(result.subagentIds, [])
  })

  it('把官方删除失败映射为带状态码的 SessionsError', async () => {
    const cases: Array<{ error: Error; code: string; status: number; contains?: string }> = [
      { error: namedError('WorkspaceUnknownSessionError'), code: 'UNKNOWN_SESSION', status: 404 },
      { error: namedError('WorkspaceSessionDeleteOriginError'), code: 'DELETE_ORIGIN', status: 409 },
      { error: namedError('WorkspaceSessionDeleteUnsupportedError'), code: 'BACKEND_UNSUPPORTED', status: 501 },
      { error: namedError('WorkspaceSessionReleaseTimeoutError'), code: 'SESSION_LIVE', status: 409 },
      { error: namedError('SessionAlreadyOwnedError'), code: 'SESSION_LIVE', status: 409 },
      {
        error: namedError('WorkspaceSessionDeleteFailedError', { remainingSessionIds: ['root', 'sub-1'] }),
        code: 'IO_ERROR',
        status: 500,
        contains: 'root、sub-1',
      },
    ]
    for (const entry of cases) {
      const ctx = ctxWith(async () => { throw entry.error })
      await assert.rejects(
        () => deleteSessionPermanently(ctx, SessionId('root'), []),
        (error: unknown) => {
          assert.ok(error instanceof SessionsError, `${entry.error.name} 应映射为 SessionsError`)
          assert.equal(error.code, entry.code)
          assert.equal(error.status, entry.status)
          if (entry.contains !== undefined) assert.ok(error.message.includes(entry.contains))
          return true
        },
      )
    }
  })

  it('未知错误原样抛出，不伪装成 SessionsError', async () => {
    const boom = new Error('boom')
    const ctx = ctxWith(async () => { throw boom })
    await assert.rejects(
      () => deleteSessionPermanently(ctx, SessionId('root'), []),
      (error: unknown) => error === boom,
    )
  })
})
