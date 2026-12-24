
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { describe, it } from 'node:test'


const PRIMITIVES_STUB = 'data:text/javascript,' + encodeURIComponent([
  'export const StateDot = () => null',
  'export const Tag = () => null',
  'export const useAnchoredPosition = () => null',
  'export const useDismissOnOutsidePointer = () => {}',
].join(';'))

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@deepseek-ai/dsh-client-ui-primitives') {
      return { url: PRIMITIVES_STUB, shortCircuit: true }
    }
    return nextResolve(specifier, context)
  },
})

const { apply } = await import('../lib/client/index.js')

function silenceConsoleWarn() {
  const original = console.warn
  console.warn = () => {}
  return () => { console.warn = original }
}


function fakeDocument() {
  const style = {
    textContent: '',
    removed: false,

    setAttribute(name, value) { this[name] = value },
    remove() { this.removed = true },
  }
  const doc = {
    querySelector: () => null,
    createElement: () => style,
    head: { appendChild: () => {} },
  }
  return { style, doc }
}


async function withDocument(fn) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const originalWarn = console.warn
  const { style, doc } = fakeDocument()
  Object.defineProperty(globalThis, 'document', { value: doc, configurable: true, writable: true })
  console.warn = () => {}
  try {
    return await fn(style)
  } finally {
    console.warn = originalWarn
    if (descriptor === undefined) delete (globalThis as { document?: unknown }).document
    else Object.defineProperty(globalThis, 'document', descriptor)
  }
}

describe('client half：缺服务 → 不注册且不抛', () => {
  it('slots / locale 全缺 应该 直接返回、不抛错、不产生任何副作用', () => {
    const restore = silenceConsoleWarn()
    try {
      const warns: string[] = []
      const effects: unknown[] = []
      const ctx = {
        logger: { warn: ( message) => { warns.push(String(message)) } },
        effect: ( fn) => { effects.push(fn()) },
      }
      assert.doesNotThrow(() => { apply( (ctx)) })
      assert.equal(effects.length, 0, '能力门不通过时不得登记任何 effect（样式 / 词典 / 槽位）')
      assert.equal(warns.length, 1)
      assert.match(warns[0], /ctx\.slots\.inject/u)
      assert.match(warns[0], /已停用插件以免影响 dsh/u)
    } finally {
      restore()
    }
  })

  it('服务齐备 应该 注入一次样式、注册 6 个槽位，并在卸载时移除样式', async () => {
    await withDocument((style) => {
      const registrations: Array<{ name: string; order?: number }> = []
      const effects: Array<{ label: string; dispose: () => unknown }> = []
      const ctx = {
        logger: { warn: () => {} },
        locale: { register: () => () => {}, bind: () => () => '' },
        slots: {

          inject: (_name, callback) => { callback() },

          register: (definition) => { registrations.push(definition); return () => {} },
        },
        get: () => undefined,

        effect: (fn, label) => { effects.push({ label, dispose: fn() }) },
      }
      assert.doesNotThrow(() => { apply( (ctx)) })
      assert.equal(registrations.length, 6, '六个槽位都应注册：卡片 / 模型标签 / 头部入口 / hero / 每轮 / 会话')
      const names = registrations.map((entry) => entry.name)
      assert.deepEqual(names.sort(), [
        'conversation.chat.assistant-actions',
        'conversation.composer.dock',
        'conversation.input.dock',
        'conversation.input.model.label',
        'conversation.session.header.utilities',
        'settings.models.provider-card',
      ])
      const header = registrations.find((entry) => entry.name === 'conversation.session.header.utilities')
      assert.ok(header?.order !== undefined && header.order < -10,
        '头部额度入口必须排在官方工具组（session-panel 为 -10）左侧，不能插进官方按钮中间')
      const styleEffect = effects.find((entry) => entry.label.includes('styles'))
      assert.ok(styleEffect !== undefined, '样式表必须登记卸载清理 effect')
      assert.equal(style.removed, false)
      styleEffect.dispose()
      assert.equal(style.removed, true, '卸载时必须移除注入的 <style>')
    })
  })
})

describe('client half：modelDirectories 可选服务', () => {
  it('经公开 ctx.get 获取 resolver；缺失、晚到、异常都降级为 undefined', async () => {
    await withDocument(() => {
      const registrations: Array<{ name: string; inject?: () => Record<string, unknown> }> = []
      let resolver: unknown
      const ctx = {
        logger: { warn: () => {} },
        locale: { register: () => () => {}, bind: () => () => '' },
        slots: {
          inject: (_name, callback) => { callback() },
          register: (definition) => { registrations.push(definition); return () => {} },
        },
        get: (name) => (name === 'modelDirectories' ? resolver : undefined),
        effect: (fn) => { fn() },
      }
      apply(ctx)
      const header = registrations.find((entry) => entry.name === 'conversation.session.header.utilities')
      assert.ok(header?.inject !== undefined)
      const injected = header.inject() as { directoryFor: (sessionId: string) => unknown }
      assert.equal(injected.directoryFor('session-1'), undefined, '服务缺失时降级')

      const store = { getSnapshot: () => ({ current: null }), subscribe: () => () => {} }
      const asked: string[] = []
      resolver = { directoryFor: (id: string) => { asked.push(id); return { store } } }
      assert.equal(injected.directoryFor('session-1'), store, '服务晚到后返回官方目录 store')
      assert.deepEqual(asked, ['session-1'])

      resolver = { directoryFor: () => { throw new Error('boom') } }
      assert.equal(injected.directoryFor('session-1'), undefined, 'resolver 抛错不得冒泡')
      resolver = undefined
      assert.equal(injected.directoryFor('session-1'), undefined)
    })
  })

  it('使用官方公开类型与软获取，不再访问 Context.root 或自带目录 store 结构', async () => {
    const index = await readFile(new URL('../src/client/index.ts', import.meta.url), 'utf8')
    const indicator = await readFile(new URL('../src/client/CodeBuddyCreditsIndicator.tsx', import.meta.url), 'utf8')
    assert.match(index,
      /import type \{[^}]*ModelDirectory[^}]*\} from '@deepseek-ai\/dsh-client-ui-model-selection\/client'/u)
    assert.match(index, /ctx\.get\('modelDirectories'\)/u)
    assert.ok(!/ClientContext\.root/u.test(index), '不得再访问 Cordis Context.root 符号')
    assert.ok(!/DirectoryStoreLike/u.test(index), '不得再自造 DirectoryStoreLike')
    const block = index.slice(
      index.indexOf('const directoryFor'),
      index.indexOf("ctx.slots.inject('conversation.session.header.utilities'"),
    )
    assert.ok(block.length > 0)
    assert.ok(!/as unknown as/u.test(block), 'directoryFor 不再双重断言')
    assert.ok(!/interface DirectoryStore\b/u.test(indicator), 'Indicator 不得自造 DirectoryStore 接口')
    assert.match(indicator, /ModelDirectory\['store'\]/u, '目录 store 类型应从官方 ModelDirectory 派生')
  })
})
