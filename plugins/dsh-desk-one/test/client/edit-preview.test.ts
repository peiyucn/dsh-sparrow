import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isMarkdownPath, previewDocument } from '../../lib/client/file-edit/preview.js'


describe('编辑对照预览的文档切分', () => {
  it('只有 Markdown 文件提供对照预览', () => {
    assert.equal(isMarkdownPath('/notes/a.md'), true)
    assert.equal(isMarkdownPath('/notes/a.MARKDOWN'), true)
    assert.equal(isMarkdownPath('/notes/a.txt'), false)
    assert.equal(isMarkdownPath('/notes/a.TXT'), false)
  })

  it('Markdown 的 frontmatter 字段与正文分开，字段值去引号', () => {
    const raw = [
      '---',
      'date: 2026-12-29',
      'title: "一篇笔记"',
      'tags: [AI, 架构]',
      'tags: [AI, 架构]',
      'source: https://example.com/a',
      '---',
      '',
      '# 标题',
      '',
      '正文',
      '',
    ].join('\n')
    assert.deepEqual(previewDocument(raw, '/notes/a.md'), {
      fields: [
        { name: 'date', value: '2026-12-29' },
        { name: 'title', value: '一篇笔记' },
        { name: 'tags', value: '[AI, 架构]' },
        { name: 'tags', value: '[AI, 架构]' },
        { name: 'source', value: 'https://example.com/a' },
      ],
      body: '\n# 标题\n\n正文\n',
    })
  })

  it('CRLF 先归一为 LF 再切分，单引号值同样去引号', () => {
    const raw = '---\r\ntitle: \'A\'\r\n---\r\nbody\r\n'
    assert.deepEqual(previewDocument(raw, '/notes/a.markdown'), {
      fields: [{ name: 'title', value: 'A' }],
      body: 'body\n',
    })
  })

  it('非 Markdown 文件不解析 frontmatter，原样作为正文', () => {
    assert.deepEqual(previewDocument('---\ntitle: A\n---\nbody', '/notes/a.txt'), {
      fields: [],
      body: '---\ntitle: A\n---\nbody',
    })
  })

  it('没有开始或结束围栏、空文本与只有正文时都按正文渲染', () => {
    assert.deepEqual(previewDocument('plain\n', '/notes/a.md'), { fields: [], body: 'plain\n' })
    assert.deepEqual(previewDocument('---\ntitle: A\nno closing\n', '/notes/a.md'), {
      fields: [],
      body: '---\ntitle: A\nno closing\n',
    })
    assert.deepEqual(previewDocument('', '/notes/a.md'), { fields: [], body: '' })
  })

  it('扩展名大小写不敏感，frontmatter 中的非键值行忽略', () => {
    const raw = '---\ntitle: A\n- not a field\n# comment\n---\nbody'
    assert.deepEqual(previewDocument(raw, '/notes/README.MD'), {
      fields: [{ name: 'title', value: 'A' }],
      body: 'body',
    })
  })
})
