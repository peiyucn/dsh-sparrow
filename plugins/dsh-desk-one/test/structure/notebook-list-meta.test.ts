import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'


describe('笔记审阅列表文件信息', () => {
  it('列表行显示后缀徽标、创建/修改时间，保留 frontmatter 日期', async () => {
    const view = await read('src/client/notebook/NotebookView.tsx')
    const rows = await read('src/client/notebook/hooks/useNotebookRows.ts')
    const styles = await read('src/client/notebook/styles/list.ts')
    const i18n = await read('src/client/i18n/notebook.ts')
    assert.match(view, /dsh-desk-notebook-rowsuffix/u)
    assert.match(view, /row\.suffix/u)
    assert.match(view, /notebook\.createdAt/u)
    assert.match(view, /notebook\.modifiedAt/u)
    assert.match(view, /row\.date === undefined/u)
    assert.match(rows, /fileSuffix\(entry\.path\)/u)
    assert.match(rows, /formatDateTime\(entry\.createdAt\)/u)
    assert.match(rows, /modifiedAt: formatDateTime\(entry\.mtime\)/u)
    assert.match(styles, /\.dsh-desk-notebook-rowname/u)
    assert.match(styles, /\.dsh-desk-notebook-rowsuffix/u)
    assert.match(styles, /\.dsh-desk-notebook-rowtimes/u)
    assert.match(i18n, /'notebook\.createdAt': '创建 \{time\}'/u)
    assert.match(i18n, /'notebook\.modifiedAt': '修改 \{time\}'/u)
  })
})
