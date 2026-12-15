import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { keepPanelDuring } from '../../lib/client/panel.js'
import type { PanelSelection } from '../../lib/types/client/panel.js'


function fakeSelection(initial: string | null) {
  let active = initial
  const selected: string[] = []
  const selection: PanelSelection = {
    current: () => active as never,
    select: (panelId) => {
      selected.push(panelId)
      active = panelId
    },
  }
  return {
    selection,
    selected,
    active: () => active,
    setActive: (next: string | null) => { active = next },
  }
}

describe('DeskOne 面板保持', () => {
  it('归档当前会话把面板清空后，把发起操作的面板选回来', async () => {
    const fake = fakeSelection('desk-one')
    const result = await keepPanelDuring('desk-one' as never, fake.selection, async () => {
      fake.setActive(null)
      return 'ok'
    })
    assert.equal(result, 'ok')
    assert.deepEqual(fake.selected, ['desk-one'])
    assert.equal(fake.active(), 'desk-one')
  })

  it('归档非当前会话（面板没被清空）不重复选择面板', async () => {
    const fake = fakeSelection('desk-one')
    await keepPanelDuring('desk-one' as never, fake.selection, async () => {})
    assert.deepEqual(fake.selected, [])
    assert.equal(fake.active(), 'desk-one')
  })

  it('操作前面板不是自己时，不抢回面板', async () => {
    const fake = fakeSelection(null)
    await keepPanelDuring('desk-one' as never, fake.selection, async () => {
      fake.setActive(null)
    })
    assert.deepEqual(fake.selected, [])
    assert.equal(fake.active(), null)
  })

  it('归档失败时不改面板，并原样抛出错误', async () => {
    const fake = fakeSelection('desk-one')
    await assert.rejects(
      keepPanelDuring('desk-one' as never, fake.selection, async () => { throw new Error('拒绝') }),
      /拒绝/u,
    )
    assert.deepEqual(fake.selected, [])
    assert.equal(fake.active(), 'desk-one')
  })

  it('等待期间用户切到别处时，不覆盖用户的新面板', async () => {
    const fake = fakeSelection('desk-one')
    await keepPanelDuring('desk-one' as never, fake.selection, async () => {
      fake.setActive('desk-one-tasks')
    })
    assert.deepEqual(fake.selected, [])
    assert.equal(fake.active(), 'desk-one-tasks')
  })
})
