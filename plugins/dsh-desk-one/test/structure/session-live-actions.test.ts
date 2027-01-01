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

  it('归档行与游离行按后端能力禁用移入回收站 / 彻底删除，不再因 live 禁用', async () => {
    const archivedRows = await read('src/client/sessions/archive-rows.tsx')
    assert.match(archivedRows, /archiveTrashAvailability\(node\)/u)
    assert.match(archivedRows, /archiveDeleteAvailability\(node\)/u)
    assert.match(archivedRows, /disabledReason=\{trashDisabledReason\}/u)
    assert.match(archivedRows, /disabledReason=\{deleteDisabledReason\}/u)
    assert.doesNotMatch(archivedRows, /liveFileHint/u)
    const sections = await read('src/client/sessions/ArchiveSections.tsx')
    assert.match(sections, /archiveTrashAvailability\(item\)/u)
    assert.match(sections, /archiveDeleteAvailability\(item\)/u)
    assert.match(sections, /disabledReason=\{trashDisabledReason\}/u)
    assert.match(sections, /disabledReason=\{deleteDisabledReason\}/u)
  })

  it('活跃行提供移入回收站，并在 SESSION_ACTIVE 时走停止确认', async () => {
    const sessionsView = await read('src/client/sessions/SessionsView.tsx')
    assert.match(sessionsView, /kind="trash"/u)
    assert.match(sessionsView, /archive\.moveToTrash\(session\.id\)/u)
    assert.match(sessionsView, /mode: 'trash'/u)
    assert.match(sessionsView, /kind="delete"/u)
    assert.match(sessionsView, /archive\.deleteSession\(/u)
    assert.match(sessionsView, /confirmTitle: session\.title/u)
    const dialog = await read('src/client/sessions/ArchiveStopDialog.tsx')
    assert.match(dialog, /mode === 'trash'/u)
    const sections = await read('src/client/sessions/ArchiveSections.tsx')
    assert.match(sections, /mode="trash"/u)
    assert.match(sections, /stopActivity: true/u)
  })
})
