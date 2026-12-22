import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'
import { REVIEW_CSS } from '../../lib/client/notebook/review-styles.js'
import { NOTEBOOK_CSS } from '../../lib/client/notebook/styles.js'

describe('笔记批注记录打开与提示', () => {
  it('笔记批注主面板未挂载 sidebar 时用 mainView 当前会话并先回到该会话', async () => {
    const bridge = await read('src/client/notebook/review-bridge.ts')
    const faces = await read('src/client/notebook/faces.ts')
    assert.match(bridge, /mainViewSessionId/u)
    assert.match(bridge, /summary\.retainedBy\?\.mainView/u)
    assert.match(bridge, /const sessionId = options\?\.sessionId \?\? mounted \?\? mainViewSessionId\(sessions\)/u)
    assert.match(bridge, /navigation\?\.openSession\?\.\(sessionId\)/u)
    assert.match(faces, /byId\?: Readonly<Record<string, \{/u)
  })

  it('笔记批注提示改用官方 Toast，删除占一行的 inline notice 样式', async () => {
    const view = await read('src/client/notebook/NotebookView.tsx')
    const styles = NOTEBOOK_CSS
    assert.match(view, /<Toast key=\{page\.notice\} text=\{page\.notice\} onDone=\{page\.clearNotice\} \/>/u)
    assert.doesNotMatch(view, /dsh-desk-notebook-notice/u)
    assert.doesNotMatch(styles, /dsh-desk-notebook-notice/u)
  })

  it('编辑守卫不再有「交给 AI 处理并编辑」入口，清空全部批注是唯一绕过', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const editor = await read('src/client/i18n/editor.ts')
    assert.doesNotMatch(tab, /pendingSubmitAndEdit|onSubmitPending|submitPendingEdit/u)
    assert.doesNotMatch(editor, /pendingSubmitAndEdit/u)
    assert.match(editor, /清空所有批注并编辑/u)
    assert.match(tab, /edit\.pendingClearAndEdit/u)
  })

  it('不再注册输入框里的批注 placeholder 引导，也不隐藏官方 placeholder', async () => {
    const index = await read('src/client/index.ts')
    const styles = REVIEW_CSS
    const review = await read('src/client/i18n/review.ts')
    assert.doesNotMatch(index, /ReviewComposerHint|conversation\.input\.overlay/u)
    assert.doesNotMatch(styles, /dsh-desk-review-composer-hint|data-composer-placeholder/u)
    assert.doesNotMatch(review, /review\.composerHint/u)
  })
})
