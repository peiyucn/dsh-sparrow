
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { PANEL_ID } from '../../lib/constants.js'
import { openDeskTab } from '../../lib/client/app/openTab.js'
import { subscribePanelReset } from '../../lib/client/app/panelReset.js'
import {
  taskHoverLines, taskStatusDotState, tasksForSession,
} from '../../lib/client/tasks/session-tasks.js'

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

  it('任务状态映射到官方状态点词表，hover 详情包含截止、分组和正文摘要', () => {
    assert.equal(taskStatusDotState('todo'), 'idle')
    assert.equal(taskStatusDotState('doing'), 'warning')
    assert.equal(taskStatusDotState('done'), 'done')
    const t = (key: string, vars?: Record<string, string | number>) => {
      const value = key === 'task.sessionPanel.due'
        ? `Due: ${vars?.date}`
        : key === 'task.sessionPanel.group'
          ? `Group: ${vars?.name}`
          : key === 'task.sessionPanel.noDue' ? 'No due date' : key
      return value
    }
    const task = {
      id: 't1', title: '长任务', sessionIds: ['s1'], archived: false, status: 'doing',
      color: 'default', tags: [], body: '\n  第一行摘要  \n第二行', order: 0,
      due: { date: '2026-12-31' }, groupId: 'g1', createdAt: 't', updatedAt: 't',
      revision: 1, schema: 1, kind: 'task',
    }
    assert.deepEqual(taskHoverLines(task as never, '发布组', t as never), [
      'Due: 2026-12-31',
      'Group: 发布组',
      '第一行摘要',
    ])
    assert.deepEqual(taskHoverLines({ ...task, due: undefined, groupId: undefined, body: '' } as never, undefined, t as never), [
      'No due date',
    ])
    assert.equal(taskHoverLines({ ...task, body: 'x'.repeat(181) } as never, undefined, t as never)[1]?.length, 180)
  })
})
