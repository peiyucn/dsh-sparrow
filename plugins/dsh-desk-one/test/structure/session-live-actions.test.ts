import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'

describe('归档会话 live 文件操作反馈', () => {
  it('给禁用按钮提供可悬浮 / 可聚焦的解释，并保留 aria-disabled 语义', async () => {
    const source = await read('src/client/sessions/SessionRowAction.tsx')
    assert.match(source, /aria-disabled=/u)
    assert.match(source, /aria-describedby=\{explained \? reasonId : undefined\}/u)
    assert.match(source, /onClick=\{explained \? undefined : props\.onClick\}/u)
    assert.match(source, /<span id=\{reasonId\} hidden>\{disabledReason\}<\/span>/u)
  })

  it('归档行与游离行的移入回收站按 live 禁用，彻底删除按后端删除能力禁用', async () => {
    const archivedRows = await read('src/client/sessions/archive-rows.tsx')
    assert.match(archivedRows, /archiveTrashAvailability\(node\)/u)
    assert.match(archivedRows, /archiveDeleteAvailability\(node\)/u)
    assert.match(archivedRows, /disabledReason=\{trashDisabledReason\}/u)
    assert.match(archivedRows, /disabledReason=\{deleteDisabledReason\}/u)
    const sections = await read('src/client/sessions/ArchiveSections.tsx')
    assert.match(sections, /archiveTrashAvailability\(item\)/u)
    assert.match(sections, /archiveDeleteAvailability\(item\)/u)
    assert.match(sections, /disabledReason=\{trashDisabledReason\}/u)
    assert.match(sections, /disabledReason=\{deleteDisabledReason\}/u)
  })
})
