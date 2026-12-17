import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SESSION_PANEL_LAYER_CSS } from '../../lib/client/session-panel-layer-styles.js'
import { read } from './helpers.ts'

describe('窄窗口会话面板浮层层级', () => {
  it('overlay 会话面板所在的 Chat aside 必须高于官方输入区座位的 z-index', () => {
    assert.match(SESSION_PANEL_LAYER_CSS, /\[data-chat-aside\]:has\(\[data-session-panel='overlay'\]\)/u)
    const match = /z-index:\s*(\d+)/u.exec(SESSION_PANEL_LAYER_CSS)
    assert.ok(match !== null, '必须给 overlay 的 aside 设置 z-index')
    assert.ok(Number(match[1]) > 9, '官方输入区座位是 z-index 9，浮层必须更高')
    assert.doesNotMatch(SESSION_PANEL_LAYER_CSS, /data-session-panel='docked'/u)
  })

  it('该规则必须进入 Desk One 的全局样式表', async () => {
    const styles = await read('src/client/styles.ts')
    assert.match(styles, /SESSION_PANEL_LAYER_CSS/u)
    assert.match(styles, /\.\.\.|\$\{SESSION_PANEL_LAYER_CSS\}/u)
  })
})
