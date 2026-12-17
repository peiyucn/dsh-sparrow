import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { describe, it } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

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

const { MODEL_MENU_PANE_KEY, PROVIDER_ID } = await import('../lib/constants.js')
const { getMaxMode, syncMaxMode } = await import('../lib/client/maxMode.js')
const { getModelFacts, syncModelFacts } = await import('../lib/client/model-facts.js')
const {
  isCodeBuddyProviderSelected,
  openModelMenuPane,
  providerFromDirectory,
  selectedProviderId,
} = await import('../lib/client/model-menu.js')
const { refreshModelsFromMenu, toggleMaxModeFromMenu } = await import('../lib/client/model-menu-actions.js')
const { daysUntil, formatReset, percentText, quotaScale } = await import('../lib/client/quota-format.js')
const { CodeBuddyModelMenuOption } = await import('../lib/client/CodeBuddyModelMenuOption.js')
const { CodeBuddyModelMenuPane, ModelMenuPaneView } = await import('../lib/client/CodeBuddyModelMenuPane.js')
const { LOCALE_DICTS } = await import('../lib/client/index.js')

const ZH = LOCALE_DICTS.zh as Record<string, string>
const EN = LOCALE_DICTS.en as Record<string, string>
const NEW_KEYS = ['modelMenu.entry', 'modelMenu.refresh', 'modelMenu.refreshing', 'modelMenu.unconfigured']

function translate(dict: Record<string, string>) {
  return (key: string, vars: Record<string, string> = {}): string =>
    (dict[key] ?? key).replace(/\{(\w+)\}/gu, (_, name: string) => vars[name] ?? `{${name}}`)
}

const zh = translate(ZH)
const en = translate(EN)

function directoryWith(current: unknown) {
  return {
    getSnapshot: () => ({ current }),
    subscribe: () => () => {},
  }
}

function renderOption(overrides: Record<string, unknown> = {}) {
  return renderToStaticMarkup(createElement(CodeBuddyModelMenuOption, {
    t: zh,
    sessionId: 'session-1',
    directoryFor: () => directoryWith({ provider: PROVIDER_ID, model: 'model-1' }),
    locked: false,
    openPane: () => {},
    ...overrides,
  }))
}

function renderPane(overrides: Record<string, unknown> = {}) {
  return renderToStaticMarkup(createElement(ModelMenuPaneView, {
    t: zh,
    locked: false,
    status: { keyConfigured: true, models: [] },
    loadError: undefined,
    quota: { used: 125, limit: 500, remaining: 375, resetAt: '2099-12-31 00:00:00' },
    quotaError: undefined,
    maxMode: false,
    maxBusy: false,
    refreshing: false,
    refreshNote: undefined,
    onToggleMaxMode: () => {},
    onRefresh: () => {},
    ...overrides,
  }))
}

describe('模型菜单入口：按当前选中 provider 门控', () => {
  it('只有当前选中 provider 是 codebuddy-credits 时才渲染根入口', () => {
    assert.equal(isCodeBuddyProviderSelected({ current: { provider: PROVIDER_ID } }), true)
    assert.equal(isCodeBuddyProviderSelected({ current: { provider: 'deepseek-official' } }), false)
    assert.equal(isCodeBuddyProviderSelected({ current: null }), false)
    assert.equal(isCodeBuddyProviderSelected(undefined), false)
    assert.equal(selectedProviderId({ current: { model: 'missing-provider' } }), undefined)

    const html = renderOption()
    assert.match(html, /role="menuitem"/u)
    assert.match(html, /data-model-menu-pane="codebuddy-credits"/u)
    assert.match(html, /CodeBuddy 额度/u)
    assert.ok(!html.includes('disabled='), '未锁定时入口应可点击')
  })

  it('其他 provider / 未选择 / 目录缺席 / 读取异常时都不渲染入口', () => {
    assert.equal(renderOption({ directoryFor: () => directoryWith({ provider: 'deepseek-official', model: 'x' }) }), '')
    assert.equal(renderOption({ directoryFor: () => directoryWith(null) }), '')
    assert.equal(renderOption({ directoryFor: () => directoryWith({ model: 'x' }) }), '')
    assert.equal(renderOption({ directoryFor: undefined }), '')
    assert.equal(renderOption({ sessionId: '' }), '')
    assert.equal(renderOption({ directoryFor: () => { throw new Error('service missing') } }), '')
    assert.equal(providerFromDirectory({
      getSnapshot: () => { throw new Error('store disposed') },
      subscribe: () => () => {},
    }), undefined)
  })

  it('入口在 locked 时禁用，并沿用官方 owner 的菜单行角色与 pane 标记', () => {
    const html = renderOption({ locked: true })
    assert.match(html, /role="menuitem"/u)
    assert.match(html, /disabled=""/u)
    assert.match(html, /data-model-menu-pane="codebuddy-credits"/u)
  })

  it('英文入口文案来自独立词条', () => {
    const html = renderOption({ t: en })
    assert.match(html, /CodeBuddy credits/u)
    assert.ok(!html.includes('CodeBuddy 额度'))
  })

  it('打开 pane 的请求与注册 key 同源，title 使用当前语言', () => {
    assert.equal(MODEL_MENU_PANE_KEY, PROVIDER_ID)
    const calls: Array<{ key: string; title: string }> = []
    openModelMenuPane((pane) => { calls.push(pane) }, zh('modelMenu.entry'))
    assert.deepEqual(calls, [{ key: MODEL_MENU_PANE_KEY, title: 'CodeBuddy 额度' }])
  })
})

describe('模型菜单二级面板：额度、Max 模式与刷新', () => {
  it('展示周期额度进度条、剩余额度与重置信息', () => {
    const html = renderPane()
    assert.match(html, /role="progressbar"/u)
    assert.match(html, /aria-valuemin="0"/u)
    assert.match(html, /aria-valuemax="100"/u)
    assert.match(html, /aria-valuenow="25"/u)
    assert.match(html, /已用 125 \/ 额度 500 · 25%/u)
    assert.match(html, /当期额度剩余/u)
    assert.match(html, />375</u)
    assert.match(html, /额度重置时间 2099-12-31/u)
    assert.ok(!html.includes('2099-12-31 00:00:00'), '重置时间按现有面板口径只显示日期')
  })

  it('Max 开关和刷新入口具备可访问角色与切换文案', () => {
    const off = renderPane()
    assert.match(off, /role="switch"/u)
    assert.match(off, /aria-checked="false"/u)
    assert.match(off, /aria-label="Max 模式"/u)
    assert.match(off, /role="menuitem"/u)
    assert.match(off, /刷新模型目录/u)
    assert.match(off, /autofocus/u)

    const on = renderPane({ maxMode: true })
    assert.match(on, /aria-checked="true"/u)
    assert.match(on, /ccb-max-switch-on/u)
  })

  it('locked 时同时禁用根入口、Max 开关和刷新按钮', () => {
    assert.match(renderOption({ locked: true }), /disabled=""/u)
    const html = renderPane({ locked: true })
    const disabled = html.match(/disabled=""/gu) ?? []
    assert.equal(disabled.length, 2, 'Max 开关与刷新按钮都必须遵守 locked')
  })

  it('Max 与刷新各自的忙碌态只锁住自己的按钮', () => {
    const maxHtml = renderPane({ maxBusy: true })
    assert.match(maxHtml, /role="switch"[^>]*disabled=""/u)
    assert.match(maxHtml, /<button[^>]*role="menuitem"[^>]*>刷新模型目录/u)
    assert.ok(!/role="menuitem"[^>]*disabled=""/u.test(maxHtml))

    const refreshingHtml = renderPane({ refreshing: true })
    assert.match(refreshingHtml, /role="menuitem"[^>]*disabled=""/u)
    assert.match(refreshingHtml, /刷新中…/u)
    assert.ok(!/role="switch"[^>]*disabled=""/u.test(refreshingHtml))
  })

  it('刷新结果通过状态区播报', () => {
    const html = renderPane({ refreshNote: zh('models.updated', { count: '3' }) })
    assert.match(html, /role="status"/u)
    assert.match(html, /已更新 3 个模型/u)
  })

  it('未配置 Key 时只提示配置，不暴露 Max 开关与刷新', () => {
    const html = renderPane({ status: { keyConfigured: false, models: [] }, quota: undefined })
    assert.match(html, /尚未配置 API Key/u)
    assert.ok(!html.includes('role="switch"'))
    assert.ok(!html.includes('role="progressbar"'))
    assert.ok(!html.includes('刷新模型目录'))
  })

  it('加载中与加载 / 配额失败都有可读反馈', () => {
    const loading = renderPane({ status: undefined, quota: undefined })
    assert.match(loading, /role="status"/u)
    assert.match(loading, /aria-label="读取中…"/u)

    const loadFailed = renderPane({ status: undefined, loadError: zh('indicator.loadFailed'), quota: undefined })
    assert.match(loadFailed, /额度信息读取失败/u)

    const quotaFailed = renderPane({ quota: undefined, quotaError: zh('indicator.loadFailed') })
    assert.match(quotaFailed, /额度信息读取失败/u)
  })

  it('容器组件接入现有 status / maxMode hook 并渲染初始加载态', () => {
    const html = renderToStaticMarkup(createElement(CodeBuddyModelMenuPane, {
      t: zh,
      locked: false,
      reportFailure: () => {},
    }))
    assert.match(html, /ccb-model-menu-pane/u)
    assert.match(html, /CodeBuddy 额度/u)
    assert.match(html, /aria-label="读取中…"/u)
  })

  it('英文字典驱动二级面板文案', () => {
    const html = renderPane({ t: en })
    assert.match(html, /CodeBuddy credits/u)
    assert.match(html, /Current cycle remaining/u)
    assert.match(html, /Max mode/u)
    assert.match(html, /Refresh model catalog/u)
    const unconfigured = renderPane({ t: en, status: { keyConfigured: false, models: [] }, quota: undefined })
    assert.match(unconfigured, /No API key configured/u)
  })
})

describe('模型菜单动作：复用现有 store / API 并走 reportFailure', () => {
  async function withClientEnv(fetchHandler: (url: string, init: RequestInit | undefined) => Promise<Response>, run: (calls: Array<{ url: string; init: RequestInit | undefined }>) => Promise<void>) {
    const originalFetch = globalThis.fetch
    const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window')
    const calls: Array<{ url: string; init: RequestInit | undefined }> = []
    Object.defineProperty(globalThis, 'window', {
      value: {
        dispatchEvent: () => true,
        addEventListener: () => {},
        removeEventListener: () => {},
      },
      configurable: true,
      writable: true,
    })
    globalThis.fetch = async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init })
      return fetchHandler(String(url), init)
    }
    try {
      await run(calls)
    } finally {
      syncMaxMode(false)
      syncModelFacts([])
      globalThis.fetch = originalFetch
      if (windowDescriptor === undefined) delete (globalThis as { window?: unknown }).window
      else Object.defineProperty(globalThis, 'window', windowDescriptor)
    }
  }

  it('切换 Max 成功：POST /max-mode，同步现有 store', async () => {
    await withClientEnv(async () => new Response(JSON.stringify({ ok: true, maxMode: true }), { status: 200 }), async (calls) => {
      const failures: string[] = []
      await toggleMaxModeFromMenu({
        locked: false,
        enabled: false,
        reportFailure: (message) => { failures.push(message) },
        failureMessage: zh('indicator.max.failed'),
      })
      assert.equal(calls.length, 1)
      assert.equal(calls[0].url, '/api/codebuddy-credits/max-mode')
      assert.equal(calls[0].init?.method, 'POST')
      assert.equal(calls[0].init?.body, '{"enabled":true}')
      assert.equal(getMaxMode(), true)
      assert.deepEqual(failures, [])
    })
  })

  it('切换 Max 失败：store 回滚并通过 reportFailure 提示现有文案', async () => {
    await withClientEnv(async () => new Response(JSON.stringify({ error: 'nope' }), { status: 500 }), async () => {
      const failures: string[] = []
      await toggleMaxModeFromMenu({
        locked: false,
        enabled: false,
        reportFailure: (message) => { failures.push(message) },
        failureMessage: zh('indicator.max.failed'),
      })
      assert.equal(getMaxMode(), false)
      assert.deepEqual(failures, [zh('indicator.max.failed')])
    })
  })

  it('locked 时切换 Max 不请求也不报失败', async () => {
    await withClientEnv(async () => new Response(null, { status: 200 }), async (calls) => {
      const failures: string[] = []
      await toggleMaxModeFromMenu({
        locked: true,
        enabled: false,
        reportFailure: (message) => { failures.push(message) },
        failureMessage: zh('indicator.max.failed'),
      })
      assert.equal(calls.length, 0)
      assert.deepEqual(failures, [])
    })
  })

  it('刷新模型目录成功：复用 /refresh-models、同步模型事实并给出结果文案', async () => {
    const models = [{ id: 'model-1', name: 'Model One', vision: false, contextWindow: 128_000 }]
    await withClientEnv(async () => new Response(JSON.stringify({ ok: true, changed: true, models }), { status: 200 }), async (calls) => {
      const failures: string[] = []
      const result = await refreshModelsFromMenu({
        locked: false,
        reportFailure: (message) => { failures.push(message) },
        t: zh,
      })
      assert.deepEqual(result, { attempted: true, failed: false, note: '已更新 1 个模型' })
      assert.deepEqual(failures, [])
      assert.equal(calls[0].url, '/api/codebuddy-credits/refresh-models')
      assert.equal(calls[0].init?.method, 'POST')
      assert.equal(getModelFacts().get('model-1')?.name, 'Model One')

    })
  })

  it('刷新未变更时提示已是最新', async () => {
    await withClientEnv(async () => new Response(JSON.stringify({ ok: true, changed: false, models: [] }), { status: 200 }), async () => {
      const result = await refreshModelsFromMenu({ locked: false, reportFailure: () => {}, t: zh })
      assert.deepEqual(result, { attempted: true, failed: false, note: zh('models.latest') })
    })
  })

  it('刷新失败：优先透出服务端错误，否则用现有失败文案', async () => {
    await withClientEnv(async () => new Response(JSON.stringify({ error: '未配置 Key' }), { status: 400 }), async () => {
      const failures: string[] = []
      const result = await refreshModelsFromMenu({
        locked: false,
        reportFailure: (message) => { failures.push(message) },
        t: zh,
      })
      assert.deepEqual(result, { attempted: true, failed: true })
      assert.deepEqual(failures, ['未配置 Key'])
    })

    await withClientEnv(async () => new Response('bad gateway', { status: 502 }), async () => {
      const failures: string[] = []
      await refreshModelsFromMenu({
        locked: false,
        reportFailure: (message) => { failures.push(message) },
        t: zh,
      })
      assert.deepEqual(failures, [zh('models.failed')])
    })

    await withClientEnv(async () => { throw new Error('offline') }, async () => {
      const failures: string[] = []
      await refreshModelsFromMenu({
        locked: false,
        reportFailure: (message) => { failures.push(message) },
        t: zh,
      })
      assert.deepEqual(failures, [zh('models.failed')])
    })
  })

  it('locked 时刷新不请求、不报失败', async () => {
    await withClientEnv(async () => new Response(null, { status: 200 }), async (calls) => {
      const failures: string[] = []
      const result = await refreshModelsFromMenu({
        locked: true,
        reportFailure: (message) => { failures.push(message) },
        t: zh,
      })
      assert.deepEqual(result, { attempted: false, failed: false })
      assert.equal(calls.length, 0)
      assert.deepEqual(failures, [])
    })
  })
})

describe('模型菜单共用的额度格式化与词典', () => {
  it('重置日期 / 天数 / 百分比沿用现有面板口径', () => {
    assert.equal(formatReset('2026-12-20 00:00:00'), '2026-12-20')
    assert.equal(formatReset('2026-12-20 12:00:00'), '2026-12-20 12:00:00')
    assert.equal(formatReset(undefined), undefined)
    const now = Date.parse('2026-12-17T00:00:00')
    assert.equal(daysUntil('2026-12-20 00:00:00', now), 3)
    assert.equal(daysUntil('2026-12-17 00:00:00', now), null)
    assert.equal(daysUntil('not-a-date', now), null)
    assert.equal(percentText(0.004), '0.400')
    assert.equal(percentText(0.25), '25')
    assert.deepEqual(quotaScale({ used: 125, limit: 500 }), { ratio: 0.25, percent: 25, percentLabel: '25' })
    assert.deepEqual(quotaScale({ used: 900, limit: 500 }), { ratio: 1, percent: 100, percentLabel: '100' })
    assert.deepEqual(quotaScale(undefined), { ratio: 0, percent: 0, percentLabel: '0.000' })
  })

  it('新增中英词条齐全且两种语言 key 集合一致', async () => {
    assert.deepEqual(Object.keys(ZH).sort(), Object.keys(EN).sort())
    for (const key of NEW_KEYS) {
      assert.ok(typeof ZH[key] === 'string' && ZH[key].length > 0, `中文缺 ${key}`)
      assert.ok(typeof EN[key] === 'string' && EN[key].length > 0, `英文缺 ${key}`)
    }
    const contract = await readFile(new URL('../src/client/slot-contract.d.ts', import.meta.url), 'utf8')
    for (const key of NEW_KEYS) {
      assert.ok(contract.includes(`'${key}'`), `slot-contract 缺词条类型 ${key}`)
    }
  })

  it('面板接线复用现有状态源，并把 Esc / 焦点行为留给官方 shell', async () => {
    const optionSource = await readFile(new URL('../src/client/CodeBuddyModelMenuOption.tsx', import.meta.url), 'utf8')
    const paneSource = await readFile(new URL('../src/client/CodeBuddyModelMenuPane.tsx', import.meta.url), 'utf8')
    assert.match(optionSource, /useSyncExternalStore/u)
    assert.match(optionSource, /data-model-menu-pane=\{MODEL_MENU_PANE_KEY\}/u)
    assert.match(optionSource, /openModelMenuPane\(openPane, t\('modelMenu\.entry'\)\)/u)
    assert.match(optionSource, /disabled=\{locked\}/u)
    assert.match(paneSource, /useCreditsStatus\(true, t\)/u)
    assert.match(paneSource, /useSyncExternalStore\(subscribeMaxMode, getMaxMode, getMaxMode\)/u)
    assert.match(paneSource, /toggleMaxModeFromMenu\(\{/u)
    assert.match(paneSource, /refreshModelsFromMenu\(\{ locked, reportFailure, t \}\)/u)
    for (const code of [optionSource, paneSource]) {
      assert.ok(!/keydown|keyup|addEventListener|onKeyDown/iu.test(code), 'Esc / 键盘行为必须交给官方 shell')
      assert.ok(!/role="dialog"/u.test(code), 'pane 是官方模型菜单的组内容，不另起 dialog 叠层')
      assert.ok(!/window\.|document\./u.test(code), '新菜单组件不直接读文档或窗口')
    }
  })
})
