import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'


describe('便签引用到对话的接线', () => {
  it('通过官方 conversation.input.insertQuote 写入当前对话 composer，并用官方 openSession 回到对话', async () => {
    const bridge = await read('src/client/note-quote.ts')
    assert.match(bridge, /uiSession\.adapter\.current\.getSnapshot\(\)\.key/u)
    assert.match(bridge, /scope\.get\('conversation'\)/u)
    assert.match(bridge, /input\.insertQuote\(trimmed\)/u)
    assert.match(bridge, /navigation\.openSession\?\.\(sessionId\)/u)
    assert.doesNotMatch(bridge, /startSession|setDraft|`> /u, '不自己拼 blockquote 或另开新对话')
  })

  it('Desk One 客户端把引用 bridge 接到官方 uiSession / sessions / uiWorkspace 服务并暴露给页面', async () => {
    const index = await read('src/client/index.ts')
    const install = await read('src/client/install.ts')
    assert.match(index, /import \{ createNoteQuoteBridge \} from '\.\/note-quote\.js'/u)
    assert.match(index, /ctx\.inject\(\['uiSession', 'sessions', 'uiWorkspace'\]/u)
    assert.match(index, /uiSession: quoteCtx\.get\('uiSession'\) as never/u)
    assert.match(index, /sessions: quoteCtx\.get\('sessions'\) as never/u)
    assert.match(index, /navigation: quoteCtx\.get\('uiWorkspace'\) as never/u)
    assert.match(index, /quoteNoteToConversation: \(text\) => noteQuote\.quote\(text\)/u)
    assert.match(install, /readonly quoteNoteToConversation: \(text: string\) => NoteQuoteResult/u)
  })

  it('便签卡片提供引用按钮，读取正在编辑的 textarea 当前文字而不是过期的 note.body', async () => {
    const card = await read('src/client/notes/components/NoteCard.tsx')
    const wall = await read('src/client/notes/NotesWall.tsx')
    const page = await read('src/client/app/DeskOnePage.tsx')
    assert.match(card, /import \{ IconQuoteOutlineRegular \}/u)
    assert.match(card, /t\('note\.quote'\)/u)
    assert.match(card, /onQuote\(note, textareaRef\.current\?\.value \?\? display\)/u)
    assert.match(card, /onClick=\{\(\) => \{ onQuote\(/u)
    assert.match(wall, /readonly onQuote: \(note: DeskNote, text: string\) => void/u)
    assert.match(wall, /onQuote=\{onQuote\}/u)
    assert.match(page, /quoteNoteToConversation/u)
    assert.match(page, /quoteNoteToConversation\(text\)/u)
    assert.match(page, /onQuote=\{quoteNote\}/u)
    assert.match(page, /note\.quoteEmpty/u)
    assert.match(page, /note\.quoteNoConversation/u)
    assert.match(page, /note\.quoteUnavailable/u)
  })

  it('引用按钮有中英文提示和失败反馈文案', async () => {
    const notes = await read('src/client/i18n/notes.ts')
    for (const key of ['note.quote', 'note.quoteEmpty', 'note.quoteNoConversation', 'note.quoteUnavailable']) {
      assert.match(notes, new RegExp(`'${key.replaceAll('.', '\\.')}':`, 'u'))
    }
    assert.match(notes, /'note\.quote': '引用到对话'/u)
    assert.match(notes, /'note\.quote': 'Quote to chat'/u)
  })
})
