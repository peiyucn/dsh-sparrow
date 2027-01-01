import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Context } from '@deepseek-ai/cordis'
import { SESSION_FORMAT_VERSION, SessionId, type SessionHeader } from '@deepseek-ai/dsh-session'
import { PACKAGE_NAME } from '../../../lib/constants.js'
import {
  activityConflictError, anySessionLive, readSessionActivity, stopSessionsForTrash, trashStopIds,
} from '../../../lib/host/sessions/trash-stop.js'

const header = (id: string, extra: Record<string, unknown> = {}): SessionHeader => ({
  id: SessionId(id),
  createdAt: 1,
  version: SESSION_FORMAT_VERSION,
  isSeeded: false,
  ...extra,
})

describe('活跃会话移入回收站的停止辅助', () => {
  it('trashStopIds 返回 root 先行的整棵子会话树（含侧边对话与孙辈）并去重', () => {
    const ids = trashStopIds([
      header('root'),
      header('other-root'),
      header('child', { parentSession: SessionId('root'), origin: 'subagent' }),
      header('side', { parentSession: SessionId('root'), origin: 'side' }),
      header('grandchild', { parentSession: SessionId('child'), origin: 'subagent' }),
      header('unrelated', { parentSession: SessionId('other-root'), origin: 'subagent' }),
      header('root'),
    ], SessionId('root'))
    assert.deepEqual(ids, ['root', 'child', 'side', 'grandchild'].map(id => SessionId(id)))
  })

  it('activityConflictError 生成带活动明细的 409 SESSION_ACTIVE', () => {
    const activity = [
      { kind: 'turn' },
      { kind: 'job', items: [{ id: 'job-1', label: '构建' }] },
    ] as const
    const error = activityConflictError(SessionId('busy-1'), activity)
    assert.equal(error.code, 'SESSION_ACTIVE')
    assert.equal(error.status, 409)
    assert.match(error.message, /turn、job/u)
    assert.deepEqual(error.details, { sessionId: 'busy-1', activity })
  })

  it('anySessionLive 同时看 ctx.sessions 与 ctx.agents', () => {
    const ctx = {
      sessions: { get: (id: SessionId) => (String(id) === 'live-session' ? {} : undefined) },
      agents: { get: (id: SessionId) => (String(id) === 'live-agent' ? {} : undefined) },
    } as unknown as Context
    assert.equal(anySessionLive(ctx, [SessionId('cold')]), false)
    assert.equal(anySessionLive(ctx, [SessionId('live-session')]), true)
    assert.equal(anySessionLive(ctx, [SessionId('live-agent')]), true)
  })

  it('readSessionActivity 走公开 workspace/session-activity waterfall 并解析活动', async () => {
    const calls: Array<{ event: string; request: unknown }> = []
    const ctx = {
      waterfall: async (event: string, request: unknown) => {
        calls.push({ event, request })
        return [{ kind: 'turn' }, { bad: true }, { kind: 'schedule', items: [{ id: 's-1', label: '提醒' }] }]
      },
    } as unknown as Context
    const activity = await readSessionActivity(ctx, SessionId('s-1'))
    assert.deepEqual(calls, [{ event: 'workspace/session-activity', request: { sessionId: SessionId('s-1') } }])
    assert.deepEqual(activity, [{ kind: 'turn' }, { kind: 'schedule', items: [{ id: 's-1', label: '提醒' }] }])
  })

  it('stopSessionsForTrash 派发 workspace/session-stop；监听器失败只告警不抛出', async () => {
    const calls: Array<{ event: string; payload: unknown }> = []
    const ctx = {
      parallel: async (event: string, payload: unknown) => {
        calls.push({ event, payload })
        throw new Error('listener boom')
      },
      logger: { warn: (message: string) => { warnings.push(message) } },
    } as unknown as Context
    const warnings: string[] = []
    await stopSessionsForTrash(ctx, [SessionId('root')], SessionId('root'))
    assert.deepEqual(calls, [{ event: 'workspace/session-stop', payload: { sessionIds: [SessionId('root')] } }])
    assert.equal(warnings.length, 1)
    assert.ok(warnings[0]?.startsWith(`${PACKAGE_NAME}: 停止会话工作失败（root）：`))
  })
})
