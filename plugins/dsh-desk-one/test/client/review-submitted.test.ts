import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  isSubmittedAnnotation, submittedFileFingerprint, textFingerprint, unsubmittedAnnotations,
} from '../../lib/client/notebook/review/submitted.js'


const annotation = (overrides = {}) => ({
  id: 'a1',
  quote: 'target',
  text: 'comment',
  startLine: 3,
  endLine: 3,
  createdAt: '2026-12-17T00:00:00.000Z',
  ...overrides,
})


describe('已提交批注等待文件修改', () => {
  it('只有同时带 submittedAt 与 submittedHash 才算已提交', () => {
    assert.equal(isSubmittedAnnotation(annotation()), false)
    assert.equal(isSubmittedAnnotation(annotation({ submittedAt: '2026-12-17T00:01:00.000Z' })), false)
    assert.equal(isSubmittedAnnotation(annotation({ submittedHash: 'abc:1' })), false)
    assert.equal(isSubmittedAnnotation(annotation({ submittedAt: '2026-12-17T00:01:00.000Z', submittedHash: 'abc:1' })), true)
  })

  it('取出已提交批注的文件指纹', () => {
    const submitted = { submittedAt: '2026-12-17T00:01:00.000Z', submittedHash: 'hash:5' }
    assert.equal(submittedFileFingerprint([annotation(), annotation(submitted)]), 'hash:5')
    assert.equal(submittedFileFingerprint([annotation()]), undefined)
  })

  it('文件变化后只移除已提交批注，保留尚未交给 AI 的批注', () => {
    const submitted = { submittedAt: '2026-12-17T00:01:00.000Z', submittedHash: 'hash:5' }
    const old = annotation({ id: 'old', ...submitted })
    const pending = annotation({ id: 'pending' })
    const pendingLater = annotation({ id: 'pending-later', startLine: 9, endLine: 9 })
    assert.deepEqual(unsubmittedAnnotations([old, pending, pendingLater]).map(item => item.id), ['pending', 'pending-later'])
    assert.deepEqual(unsubmittedAnnotations([old]).map(item => item.id), [])
    assert.equal(unsubmittedAnnotations([pending]).length, 1)
  })

  it('文本指纹在内容变化时变化，稳定输入稳定输出', () => {
    assert.equal(textFingerprint('同一个正文'), textFingerprint('同一个正文'))
    assert.notEqual(textFingerprint('同一个正文'), textFingerprint('同一个正文。'))
    assert.notEqual(textFingerprint('a\nb'), textFingerprint('a\n\nb'))
  })
})
