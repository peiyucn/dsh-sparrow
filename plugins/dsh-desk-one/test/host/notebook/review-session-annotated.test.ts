
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ReviewRepository } from '../../../lib/host/store/review.js'

const marker = (sessionId: string) => ({
  id: `review_session_${sessionId}`,
  kind: 'review-session',
  schema: 1,
  sessionId,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  revision: 1,
})

const record = (sessionId: string) => ({
  id: `review_record_${sessionId}`,
  kind: 'review-record',
  schema: 1,
  sessionId,
  fileId: 'file-1',
  fileTitle: 'note',
  pathSnapshot: 'note.md',
  annotations: [],
  bytes: 2,
  createdAt: '2026-12-01T00:00:00.000Z',
})

describe('审阅会话已批注标记', () => {
  it('列表按批注记录派生 annotated，只标记过会话本身的不算', () => {
    const nodes = [marker('idle'), marker('done'), record('done')]
    const repo = new ReviewRepository({ allNodes: () => nodes } as never)
    const listed = repo.listReviewSessions()
    assert.equal(listed.find(item => item.sessionId === 'done')?.annotated, true, '有批注记录即已批注')
    assert.equal(listed.find(item => item.sessionId === 'idle')?.annotated, undefined, '仅创建会话不算已批注')
  })

  it('显式写入的 annotated 不会因为缺记录而被抹掉', () => {
    const nodes = [{ ...marker('fresh'), annotated: true }]
    const repo = new ReviewRepository({ allNodes: () => nodes } as never)
    assert.equal(repo.listReviewSessions()[0]?.annotated, true)
  })
})
