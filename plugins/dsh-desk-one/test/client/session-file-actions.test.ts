
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { archiveFileActionAvailability } from '../../lib/client/sessions/archive-action-state.js'

describe('归档会话文件操作可用性', () => {
  it('live 会话优先禁用移入回收站与彻底删除，并标记 live 原因', () => {
    assert.deepEqual(
      archiveFileActionAvailability({ live: true, backendSupported: true }),
      { disabled: true, reason: 'live' },
    )
    assert.deepEqual(
      archiveFileActionAvailability({ live: true, backendSupported: false }),
      { disabled: true, reason: 'live' },
    )
  })

  it('非 live 且后端不支持时禁用并标记 backend；条件满足时可用', () => {
    assert.deepEqual(
      archiveFileActionAvailability({ live: false, backendSupported: false }),
      { disabled: true, reason: 'backend' },
    )
    assert.deepEqual(
      archiveFileActionAvailability({ live: false, backendSupported: true }),
      { disabled: false },
    )
    assert.deepEqual(
      archiveFileActionAvailability({ backendSupported: true }),
      { disabled: false },
    )
  })
})
