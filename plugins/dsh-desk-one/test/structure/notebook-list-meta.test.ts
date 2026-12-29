import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'


describe('笔记审阅列表文件信息', () => {
  it('文件列表只保留修改时间列，带后缀徽标、frontmatter 日期与原有行类型', async () => {
    const view = await read('src/client/notebook/NotebookView.tsx')
    const rows = await read('src/client/notebook/hooks/useNotebookRows.ts')
    const styles = await read('src/client/notebook/styles/list.ts')
    const i18n = await read('src/client/i18n/notebook.ts')
    assert.match(view, /dsh-desk-notebook-listhead/u)
    assert.match(view, /notebook\.columnTitle/u)
    assert.match(view, /notebook\.columnPath/u)
    assert.match(view, /notebook\.columnModified/u)
    assert.match(view, /notebook\.columnMeta/u)
    assert.doesNotMatch(view, /notebook\.columnCreated|row\.createdAt/u)
    assert.match(view, /dsh-desk-notebook-rowsuffix/u)
    assert.match(view, /row\.suffix/u)
    assert.match(view, /dsh-desk-notebook-rowtime/u)
    assert.match(view, /row\.modifiedAt !== undefined/u)
    assert.match(view, /row\.date === undefined/u)
    assert.match(view, /page\.mode === 'recent' \|\| page\.mode === 'missing'/u)
    assert.doesNotMatch(view, /dsh-desk-notebook-rowtimes/u)
    assert.match(rows, /fileSuffix\(entry\.path\)/u)
    assert.match(rows, /modifiedAt: formatDateTime\(entry\.mtime\)/u)
    assert.doesNotMatch(rows, /entry\.createdAt/u)
    assert.match(styles, /\.dsh-desk-notebook-listhead/u)
    assert.match(styles, /\.dsh-desk-notebook-rowname/u)
    assert.match(styles, /\.dsh-desk-notebook-rowsuffix/u)
    assert.match(styles, /\.dsh-desk-notebook-rowtime/u)
    assert.match(styles, /grid-template-columns: minmax\(0, 28%\) minmax\(0, 1fr\) 124px minmax\(0, auto\)/u)
    assert.doesNotMatch(styles, /\.dsh-desk-notebook-rowtimes/u)
    assert.match(i18n, /'notebook\.columnModified': '修改时间'/u)
    assert.match(i18n, /'notebook\.columnMeta': '日期 \/ 状态'/u)
    assert.doesNotMatch(i18n, /notebook\.columnCreated|notebook\.timeUnknown/u)
  })
})
