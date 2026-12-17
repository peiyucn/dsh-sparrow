
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { PANEL_ID } from '../../lib/constants.js'
import { openDeskTab } from '../../lib/client/app/openTab.js'
import { subscribePanelReset } from '../../lib/client/app/panelReset.js'
import { tasksForSession } from '../../lib/client/tasks/session-tasks.js'

describe('会话面板的任务分栏', () => {
  it('只展示包含当前会话且未归档的任务', () => {
    const task = (id: string, sessionIds: string[], archived = false) => ({
      id, title: id, sessionIds, archived, status: 'todo', color: 'default', tags: [], body: '',
      order: 0, createdAt: 't', updatedAt: 't', revision: 1, schema: 1, kind: 'task',
    })
    const tasks = [
      task('a', ['s1']),
      task('b', ['s2']),
      task('c', ['s1'], true),
      task('d', ['s1', 's2']),
    ]
    assert.deepEqual(tasksForSession(tasks as never, 's1').map(item => item.id), ['a', 'd'])
    assert.deepEqual(tasksForSession(tasks as never, 's9'), [])
  })

  it('点击任务行时选中桌面主面板并请求切换到任务板', () => {
    const selected: string[] = []
    const requested: string[] = []
    const ctx = {
      get: (name: string) => name === 'layout'
        ? { selectPanel: (panelId: string) => { selected.push(panelId) } }
        : undefined,
    }
    const off = subscribePanelReset(tab => { requested.push(tab) })
    try {
      openDeskTab(ctx as never, 'tasks')
    } finally {
      off()
    }
    assert.deepEqual(selected, [PANEL_ID])
    assert.deepEqual(requested, ['tasks'])
  })
})
