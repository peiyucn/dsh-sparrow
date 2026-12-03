
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  HOVER_HIDE_BREAKPOINT_PX,
  NAV_SELECTOR,
  buildNavPinCss,
} from '../lib/nav-pin.js'

const css = buildNavPinCss()

describe('nav-pin: 轮次导航恒显（纯 CSS）', () => {
  it('官方轮次导航 nav 用公开滚动区属性定位，且恒显直接压 display: none', () => {
    assert.equal(NAV_SELECTOR, '[data-conversation-scroll] nav', '锚点必须是公开 data 属性 + nav 结构，不依赖本地化文案')
    assert.ok(css.includes(`${NAV_SELECTOR} {\n  display: block;`), '恒显规则必须直接命中该 nav')
    assert.ok(!css.includes('aria-label'), '不再依赖本地化 aria-label 文案')
  })

  it('窄断点下默认隐身、hover / focus 淡入，且不改框与底色', () => {
    assert.ok(css.includes(`@container (max-width: ${HOVER_HIDE_BREAKPOINT_PX}px)`), '断点用 700px')
    assert.ok(css.includes(`${NAV_SELECTOR}:hover`), 'hover 淡入')
    assert.ok(css.includes(`${NAV_SELECTOR}:focus-within`), '键盘 focus 淡入')
    assert.ok(!/(background|border|box-shadow):/u.test(css.replace(/\/\*[\s\S]*?\*\//gu, '')), '只做透明度，不加框 / 底色 / 阴影')
  })

  it('悬停命中区随官方 rail 换边：向右扩，不再扩到视口外', () => {
    assert.ok(css.includes('inset: -8px -16px -8px 0;'), '官方 0.2.3 起 rail 在左缘，命中区必须向右扩')
    assert.ok(!css.includes('-8px 0 -8px -16px'), '不得保留右缘时代的向左扩')
  })

  it('这条是布局功能：不带色调门（官方默认档同样生效）', () => {
    assert.ok(!css.includes('data-dsh-theme-tone-plain'), 'nav-pin 规则不应带色调门')
  })

  it('不依赖运行期锚点 / JS', async () => {
    const { readFile } = await import('node:fs/promises')
    const src = await readFile(new URL('../src/nav-pin.ts', import.meta.url), 'utf8')
    for (const forbidden of ['querySelector', 'MutationObserver', 'ResizeObserver', 'anchorSelector', 'ANCHOR']) {
      assert.ok(!src.includes(forbidden), `nav-pin 不得使用 ${forbidden}`)
    }
    assert.ok(!/\bhas\(/u.test(src), '不引入 :has()')
  })
})
