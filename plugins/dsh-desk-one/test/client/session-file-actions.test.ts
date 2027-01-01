
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { archiveDeleteAvailability, archiveTrashAvailability } from '../../lib/client/sessions/archive-action-state.js'

describe('归档会话操作可用性', () => {
  it('移入回收站只在文件级后端不支持时禁用并标记 backend', () => {
    assert.deepEqual(
      archiveTrashAvailability({ backendSupported: false }),
      { disabled: true, reason: 'backend' },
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
