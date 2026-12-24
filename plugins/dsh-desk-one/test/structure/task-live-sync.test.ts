import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'

describe('任务状态自动同步接线', () => {
  it('会话漂浮栏加载、订阅本地变更并按可见性定时刷新', async () => {
    const source = await read('src/client/tasks/SessionTasksSection.tsx')
    assert.match(source, /subscribeTasksChanged\(refresh\)/u)
    assert.match(source, /useTaskRefresh\(refresh\)/u)
    assert.match(source, /void load\(true\)/u)
  })

  it('任务板与分组数据接入静默刷新，并跳过待写状态、丢弃过期响应', async () => {
    for (const file of ['src/client/tasks/hooks/useTasksData.ts', 'src/client/tasks/hooks/useGroupsData.ts']) {
      const source = await read(file)
      assert.match(source, /useTaskRefresh\(refresh\)/u)
      assert.match(source, /pendingWrites\.current !== 0/u)
      assert.match(source, /version !== localVersion\.current/u)
    }
  })
})
