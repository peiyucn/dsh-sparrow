
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { archiveDeleteAvailability, archiveTrashAvailability } from '../../lib/client/sessions/archive-action-state.js'

describe('归档会话操作可用性', () => {
  it('移入回收站对 live 优先禁用并标记 live 原因', () => {
    assert.deepEqual(
      archiveTrashAvailability({ live: true, backendSupported: true }),
      { disabled: true, reason: 'live' },
    )
    assert.deepEqual(
      archiveTrashAvailability({ live: true, backendSupported: false }),
      { disabled: true, reason: 'live' },
    )
  })

  it('移入回收站在非 live 且后端不支持时禁用并标记 backend；条件满足时可用', () => {
    assert.deepEqual(
      archiveTrashAvailability({ live: false, backendSupported: false }),
      { disabled: true, reason: 'backend' },
    )
    assert.deepEqual(
      archiveTrashAvailability({ live: false, backendSupported: true }),
      { disabled: false },
    )
    assert.deepEqual(
      archiveTrashAvailability({ backendSupported: true }),
      { disabled: false },
    )
  })

  it('彻底删除只看官方删除能力，不受 live 影响', () => {
    assert.deepEqual(archiveDeleteAvailability({ deleteSupported: true }), { disabled: false })
    assert.deepEqual(
      archiveDeleteAvailability({ deleteSupported: false }),
      { disabled: true, reason: 'backend' },
    )
  })
})
