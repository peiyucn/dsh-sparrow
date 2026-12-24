import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { InputActions, TokenSpan } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { adoptSuggestion, isAdoptSuggestionKey } from '../lib/client/adoption.js'
import type {} from '../src/client/locale.d.ts'
import type { AdoptKeyEvent, SuggestAdoptionEffects } from '../src/client/adoption.ts'
import type { SuggestionRecord } from '../src/client/contracts.ts'

const SESSION_ID = 'adopt-session' as SessionId

const SUGGESTION: SuggestionRecord = {
  text: '完成这段输入',
  sessionId: SESSION_ID,
  draft: '请帮我',
  draftRev: 7,
  detectEnd: 4,
  model: 'deepseek-flash',
  totalTokens: 35,
  temperature: 0.3,
}

function makeRecorder(): { calls: string[]; effects: SuggestAdoptionEffects } {
  const calls: string[] = []
  return {
    calls,
    effects: {
      markAdoption: (adoption) => { calls.push(`mark:${String(adoption.sessionId)}:${adoption.draft}:${adoption.text}`) },
      clearAdoption: () => { calls.push('clearAdoption') },
      clearSuggestion: () => { calls.push('clearSuggestion') },
      clearBusy: (sessionId) => { calls.push(`clearBusy:${String(sessionId)}`) },
    },
  }
}

describe('菜单采纳建议：官方 inputActions.insertText 的结果处理', () => {
  it('接受成功 应该先标记采纳，再清建议与忙碌态，并保留采纳标记供 Dock 核对', () => {
    const { calls, effects } = makeRecorder()
    const inserted: { text: string; span: TokenSpan }[] = []
    const insertText: InputActions['insertText'] = (text, span) => {
      calls.push('insertText')
      inserted.push({ text, span })
      return true
    }

    assert.equal(adoptSuggestion(SUGGESTION, insertText, effects), true)
    assert.deepEqual(inserted, [{
      text: SUGGESTION.text,
      span: { start: SUGGESTION.detectEnd, end: SUGGESTION.detectEnd, draftRev: SUGGESTION.draftRev },
    }])
    assert.deepEqual(calls, [
      `mark:${String(SESSION_ID)}:${SUGGESTION.draft}:${SUGGESTION.text}`,
      'insertText',
      'clearSuggestion',
      `clearBusy:${String(SESSION_ID)}`,
    ])
  })

  it('公开动作返回 false（陈旧 draftRev 或提交锁定）应该 保留建议与忙碌态，只撤销采纳标记', () => {
    const { calls, effects } = makeRecorder()
    const insertText: InputActions['insertText'] = () => {
      calls.push('insertText:false')
      return false
    }

    assert.equal(adoptSuggestion(SUGGESTION, insertText, effects), false)
    assert.deepEqual(calls, [
      `mark:${String(SESSION_ID)}:${SUGGESTION.draft}:${SUGGESTION.text}`,
      'insertText:false',
      'clearAdoption',
    ])
  })
})

describe('菜单采纳快捷键：IME 与修饰键', () => {
  const tab: AdoptKeyEvent = {
    key: 'Tab', shiftKey: false, ctrlKey: false, altKey: false, metaKey: false,
  }

  it('普通 Tab 应该采纳，带任意修饰键或其它按键都不采纳', () => {
    assert.equal(isAdoptSuggestionKey(tab), true)
    for (const key of ['Enter', 'Escape', 'tab', ' ']) {
      assert.equal(isAdoptSuggestionKey({ ...tab, key }), false, key)
    }
    for (const modifier of ['shiftKey', 'ctrlKey', 'altKey', 'metaKey'] as const) {
      assert.equal(isAdoptSuggestionKey({ ...tab, [modifier]: true }), false, modifier)
    }
  })

  it('IME 组合中的 Tab（isComposing 或 keyCode 229）应该交还给输入法，不采纳', () => {
    assert.equal(isAdoptSuggestionKey({ ...tab, isComposing: true }), false)
    assert.equal(isAdoptSuggestionKey({ ...tab, keyCode: 229 }), false)
    assert.equal(isAdoptSuggestionKey({ ...tab, keyCode: 9 }), true)
  })
})
