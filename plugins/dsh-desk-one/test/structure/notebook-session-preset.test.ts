import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'


describe('笔记页打开批注与会话预设', () => {
  it('笔记页打开笔记走复用既有批注会话或新建，不占用当前会话', async () => {
    const actions = await read('src/client/notebook/hooks/useNotebookActions.ts')
    const page = await read('src/client/notebook/hooks/useNotebookPage.ts')
    const install = await read('src/client/install.ts')
    assert.match(actions, /onOpenReview: \(input: ReviewOpenInput, options\?: ReviewOpenOptions\) => Promise<ReviewOpenResult>/u)
    assert.match(actions, /onOpenReview\(\{[\s\S]*?\}, \{ mode: 'reuse' \}\)/u)
    assert.match(page, /onOpenReview: \(input: ReviewOpenInput, options\?: ReviewOpenOptions\)/u)
    assert.match(install, /openReview: \([\s\S]*?ReviewOpenInput,[\s\S]*?options\?: import\('\.\/notebook\/review-bridge\.js'\)\.ReviewOpenOptions,[\s\S]*?\) => Promise<ReviewOpenResult>/u)
  })

  it('Desk One 主动发起的依赖工具会话都带 ptc 预设，note-quote 不强制', async () => {
    const coauthor = await read('src/client/coauthor.ts')
    const bridge = await read('src/client/notebook/review-bridge.ts')
    const quote = await read('src/client/note-quote.ts')
    assert.match(coauthor, /agentPreset: DESK_AGENT_PRESET/u)
    assert.match(bridge, /openWorkspace\(input\.workspaceId,[\s\S]*?\{ agentPreset: DESK_AGENT_PRESET \}\)/u)
    assert.match(bridge, /nav\.startSession\(input\.workspaceId, \{ agentPreset: DESK_AGENT_PRESET \}\)/u)
    assert.match(bridge, /nav\.startSession\(workspaceId, \{ agentPreset: DESK_AGENT_PRESET \}\)/u)
    assert.match(quote, /navigation\.startSession\(\)/u)
    assert.doesNotMatch(quote, /agentPreset/u)
  })
})
