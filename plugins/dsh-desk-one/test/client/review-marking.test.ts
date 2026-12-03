import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'

describe('审阅标记时机', () => {
  it('打开审阅 tab 不再无条件标记，只有 markOnOpen 才标记', async () => {
    const source = await readFile(
      new URL('../../src/client/notebook/review/hooks/useReviewSession.ts', import.meta.url),
      'utf8',
    )
    assert.match(source, /if \(params\?\.markOnOpen !== true\) return/u)
    assert.doesNotMatch(source, /\}, \[fileId, notebook, sessionId, workspaceId\]\)/u)
  })

  it('首次保存批注会持久化审阅标记，并标记为已批注', async () => {
    const source = await readFile(
      new URL('../../src/client/notebook/review/hooks/useReviewInteraction.ts', import.meta.url),
      'utf8',
    )
    assert.match(source, /persistReviewSession\(notebook, \{ sessionId, workspaceId: target\.workspaceId, fileId: target\.fileId, annotated: true \}\)/u)
  })

  it('会话行徽标只在真的保存过批注后出现，新建会话本身不算', async () => {
    const icon = await readFile(
      new URL('../../src/client/notebook/ReviewSessionIcon.tsx', import.meta.url),
      'utf8',
    )
    assert.match(icon, /if \(!isAnnotatedReviewSession\(sessionId\)\) return null/u)
    assert.doesNotMatch(icon, /if \(!isReviewSession\(sessionId\)\) return null/u)
    const sessions = await readFile(
      new URL('../../src/client/notebook/review/sessions.ts', import.meta.url),
      'utf8',
    )
    assert.match(sessions, /if \(info\.annotated === true\) annotatedSessionIds\.add\(info\.sessionId\)/u,
      '重载后必须按宿主记录的 annotated 恢复徽标，不能因为会话被标记就点亮')
  })
})
