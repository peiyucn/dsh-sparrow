
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { deskSessionPresentation, deskSessionStatusText } from '../../lib/client/sessions/status.js'
import { hasRunningSession } from '../../lib/client/tasks/components/taskCardUtils.js'

const chip = (overrides: Record<string, unknown> = {}) => ({
  id: 's1',
  title: 'Session',
  running: false,
  availability: 'available',
  updatedAt: 0,
  subagent: false,
  ...overrides,
})

const translate = (key: string): string => key

describe('会话完整状态展示', () => {
  it('等待交互优先，三类交互都有与官方侧栏一致的文案', () => {
    const pending = (kind: string) => ({ pendingInteraction: { key: 'k', kind, sessionId: 's1' } })
    assert.equal(deskSessionStatusText(translate as never, chip(), pending('approval') as never), 'sessionStatus.waitingApproval')
    assert.equal(deskSessionStatusText(translate as never, chip(), pending('plan-review') as never), 'sessionStatus.planReview')
    assert.equal(deskSessionStatusText(translate as never, chip(), pending('question') as never), 'sessionStatus.waitingAnswer')
    const unknown = deskSessionPresentation(chip(), pending('other') as never)
    assert.equal(unknown.state, 'waiting')
    assert.equal(unknown.labelKey, 'sessionStatus.waiting')
  })

  it('运行状态优先于未读完成，未读完成区分普通未读与失败', () => {
    assert.equal(deskSessionPresentation(chip({ running: true }), { running: false, completionUnread: true }).state, 'unread')
    const running = deskSessionPresentation(chip(), { running: true, completionUnread: true })
    assert.equal(running.state, 'running')
    assert.equal(running.labelKey, 'sessionStatus.running')
    const failed = deskSessionPresentation(chip(), { completionUnread: true, completionFailed: true })
    assert.equal(failed.state, 'failed')
    assert.equal(failed.labelKey, 'sessionStatus.failed')
    assert.equal(deskSessionPresentation(chip(), { completionFailed: true }).state, 'idle')
  })

  it('缺少 hook 状态时回退旧 running，并保留归档/加载中的可用性文案', () => {
    assert.equal(deskSessionPresentation(chip({ running: true })).state, 'running')
    assert.equal(deskSessionPresentation(chip({ running: false })).labelKey, 'sessionStatus.idle')
    assert.deepEqual(deskSessionPresentation(chip({ availability: 'archived' }), { running: true }), {
      state: 'archived', labelKey: 'task.session.archived',
    })
    assert.equal(deskSessionPresentation(chip({ availability: 'loading' })).labelKey, 'task.session.loading')
    assert.equal(deskSessionPresentation(chip({ availability: 'unavailable' })).labelKey, 'task.session.unavailable')
  })

  it('任务卡运行判定使用 hook 的 running，并保持旧调用回退', () => {
    assert.equal(hasRunningSession([chip({ running: true })]), true)
    assert.equal(hasRunningSession([chip({ running: true })], new Map([['s1', { running: false }]])), false)
    assert.equal(hasRunningSession([chip()], new Map([['s1', { running: true }]])), true)
    assert.equal(hasRunningSession([chip({ running: true, availability: 'archived' })]), false)
  })
})
