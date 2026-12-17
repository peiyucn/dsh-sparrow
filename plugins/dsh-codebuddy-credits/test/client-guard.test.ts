
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { describe, it } from 'node:test'
import { MODEL_MENU_OPTION_ID, MODEL_MENU_PANE_KEY } from '../lib/constants.js'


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

  it('服务齐备 应该 注入一次样式、注册 8 个槽位，并在卸载时移除样式', async () => {
    await withDocument((style) => {
      const registrations: Array<{
        name: string
        order?: number
        id?: string
        key?: string
        locale?: string
        inject?: () => Record<string, unknown>
        component?: unknown
      }> = []
      const effects: Array<{ label: string; dispose: () => unknown }> = []
      const ctx = {
        logger: { warn: () => {} },
        locale: { register: () => () => {}, bind: () => () => '' },
        slots: {

          inject: (_name, callback) => { callback() },

          register: (definition, component) => {
            registrations.push({ ...definition, component })
            return () => {}
          },
        },
        inject: (_services, callback) => {
          callback({
            modelDirectories: { directoryFor: () => undefined },
            effect: () => {},
          })
        },

        effect: (fn, label) => { effects.push({ label, dispose: fn() }) },
      }
      assert.doesNotThrow(() => { apply( (ctx)) })
      assert.equal(registrations.length, 8, '八个槽位都应注册：原有六个 + 模型菜单根入口 / 二级面板')
      const names = registrations.map((entry) => entry.name)
      assert.deepEqual(names.sort(), [
        'conversation.chat.assistant-actions',
        'conversation.composer.dock',
        'conversation.input.dock',
        'conversation.input.model.label',
        'conversation.input.model.options',
        'conversation.input.model.pane',
        'conversation.session.header.utilities',
        'settings.models.provider-card',
      ])
      const options = registrations.find((entry) => entry.name === 'conversation.input.model.options')
      assert.equal(options?.id, MODEL_MENU_OPTION_ID, '根入口 list entry 必须有独立 id')
      assert.equal(options?.locale, 'codebuddy-credits')
      assert.equal(typeof options?.component, 'function')
      assert.equal(typeof options?.inject, 'function')
      assert.deepEqual(Object.keys(options?.inject?.() ?? {}), ['directoryFor'])
      const pane = registrations.find((entry) => entry.name === 'conversation.input.model.pane')
      assert.equal(pane?.key, MODEL_MENU_PANE_KEY, 'pane 注册 key 必须与根入口 data-model-menu-pane 同源')
      assert.equal(pane?.locale, 'codebuddy-credits')
      assert.equal(typeof pane?.component, 'function')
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
