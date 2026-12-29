import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { fileSuffix } from '../../lib/client/notebook/entry-meta.js'


describe('笔记条目文件后缀', () => {
  it('返回最后一个点后的后缀，保留大小写；无后缀或点开头不返回', () => {
    assert.equal(fileSuffix('sample.txt'), '.txt')
    assert.equal(fileSuffix('folder/note.md'), '.md')
    assert.equal(fileSuffix('folder/README.MARKDOWN'), '.MARKDOWN')
    assert.equal(fileSuffix('Makefile'), undefined)
    assert.equal(fileSuffix('.gitignore'), undefined)
    assert.equal(fileSuffix('name.'), undefined)
  })
})
