import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'


describe('批注视图本地图片渲染接线', () => {
  it('ReviewDocumentView 经 pathImages 把本地图片交给 MarkdownText，文档绝对路径来自 openById 的 file.rootPath', async () => {
    const view = await read('src/client/notebook/review/components/ReviewDocumentView.tsx')
    const tab = await read('src/client/notebook/review/ReviewTab.tsx')
    const hook = await read('src/client/notebook/review/hooks/useReviewDocument.ts')
    assert.match(view, /noteImageUrl\(document\.baseURI, documentPath, value\)/u)
    assert.match(view, /<MarkdownText[^>]*pathImages=\{pathImages\}/u)
    assert.match(tab, /<ReviewDocumentView[\s\S]*?documentPath=\{data\.documentPath\}/u)
    assert.match(hook, /const \{ file: nextFile, page: nextPage \} = await notebook\.openById\(fileId\)/u)
    assert.match(hook, /resolveWorkspacePath\(rootPath, page\.path\)/u)
  })
})
