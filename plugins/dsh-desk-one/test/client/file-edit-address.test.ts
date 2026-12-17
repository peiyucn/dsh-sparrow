
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  FILE_EDIT_TAB_KIND, fileEditAddress, fileEditTitle, parseFileEditAddress,
} from '../../lib/client/file-edit/address.js'
import { createFileEditBridge } from '../../lib/client/file-edit/bridge.js'

describe('文件编辑资源地址与入口', () => {
  it('绝对路径往返后保持一致，标题取文件名', () => {
    const address = fileEditAddress('session 1', '/notes/a b.md')
    assert.deepEqual(parseFileEditAddress(address), { sessionId: 'session 1', path: '/notes/a b.md' })
    assert.equal(fileEditTitle(address), 'a b.md')
    assert.equal(parseFileEditAddress('dsh-resource://file/session/s1/tmp/a.md'), undefined)
    assert.equal(parseFileEditAddress('not-an-address'), undefined)
  })

  it('已有绝对路径时直接打开同一资源，不依赖右栏可用性重试', async () => {
    const opened: Array<{ address: string; kind: string | undefined }> = []
    const bridge = createFileEditBridge()
    const detach = bridge.attachSidebar({
      openResource: (address, options) => { opened.push({ address, kind: options?.kind }) },
    })
    try {
      const result = await bridge.open({ sessionId: 's1', path: '/notes/a.md', absolutePath: '/notes/a.md' })
      assert.deepEqual(result, { ok: true })
      assert.deepEqual(opened, [{
        address: fileEditAddress('s1', '/notes/a.md'),
        kind: FILE_EDIT_TAB_KIND,
      }])
      const again = await bridge.open({ sessionId: 's1', path: '/notes/a.md', absolutePath: '/notes/a.md' })
      assert.equal(again.ok, true)
      assert.equal(opened.length, 2)
      assert.equal(opened[0].address, opened[1].address)
    } finally {
      detach()
    }
  })

  it('未挂载右栏时返回失败而不是抛错', async () => {
    const bridge = createFileEditBridge()
    const result = await bridge.open({ sessionId: 's1', path: '/notes/a.md', absolutePath: '/notes/a.md' })
    assert.equal(result.ok, false)
    assert.ok(result.message !== undefined)
  })
})
