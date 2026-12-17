import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  fileEditBaseName, isEditableFilePath,
} from '../../lib/file-edit-contract.js'
import {
  decodeFileEditText, encodeFileEditText, fileEditNewlineOf, normalizeFileEditNewlines,
} from '../../lib/file-edit-text.js'

describe('文件编辑文本与路径', () => {
  it('识别 LF、CRLF、混合换行与无换行', () => {
    assert.equal(fileEditNewlineOf('a\nb'), 'lf')
    assert.equal(fileEditNewlineOf('a\r\nb'), 'crlf')
    assert.equal(fileEditNewlineOf('a\r\nb\nc'), 'mixed')
    assert.equal(fileEditNewlineOf('a\rb'), 'mixed')
    assert.equal(fileEditNewlineOf('single line'), 'none')
    assert.equal(normalizeFileEditNewlines('a\r\nb\rc\n'), 'a\nb\nc\n')
  })

  it('解码 UTF-8 BOM + CRLF，返回 LF 正文字并保留写回信息', () => {
    const bytes = new TextEncoder().encode('\uFEFFa\r\nb\r\n')
    const decoded = decodeFileEditText(bytes)
    assert.ok(decoded !== undefined)
    assert.equal(decoded.bom, true)
    assert.equal(decoded.newline, 'crlf')
    assert.equal(decoded.text, 'a\nb\n')
    assert.equal(encodeFileEditText(decoded.text, 'crlf', decoded.bom), '\uFEFFa\r\nb\r\n')
    assert.equal(encodeFileEditText('a\nb\n', 'lf', false), 'a\nb\n')
    assert.equal(encodeFileEditText('a\r\nb', 'lf', false), 'a\nb')
  })

  it('拒绝非 UTF-8 与含 NUL 的文件', () => {
    assert.equal(decodeFileEditText(new Uint8Array([0xc3, 0x28])), undefined)
    assert.equal(decodeFileEditText(new TextEncoder().encode('a\u0000b')), undefined)
  })

  it('只接受 .md / .markdown / .txt，并提取文件名', () => {
    assert.equal(isEditableFilePath('/notes/readme.MD'), true)
    assert.equal(isEditableFilePath('notes/plan.markdown'), true)
    assert.equal(isEditableFilePath('notes/plain.txt'), true)
    assert.equal(isEditableFilePath('notes/readme.mdx'), false)
    assert.equal(isEditableFilePath('notes/data.json'), false)
    assert.equal(fileEditBaseName('/notes/a b.md'), 'a b.md')
    assert.equal(fileEditBaseName('C:\\notes\\a.txt'), 'a.txt')
  })
})
