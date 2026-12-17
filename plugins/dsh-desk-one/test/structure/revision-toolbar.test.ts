import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'

describe('修订工具栏与 tab 图标', () => {
  it('修订 tab 使用 Desk One 图标而不是通用编辑图标', async () => {
    const title = await read('src/client/file-edit/FileEditTabTitle.tsx')
    assert.match(title, /from '\.\.\/brand\.js'/u)
    assert.match(title, /<DeskGlyph size=\{16\} strokeWidth=\{2\} tone="brand" \/>/u)
    assert.doesNotMatch(title, /IconEditOutlineRegular/u)
  })

  it('顶部是带色修订工具栏，含修订模式、关闭退出和官方 Toast', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const styles = await read('src/client/file-edit/styles.ts')
    assert.match(tab, /edit\.revisionMode/u)
    assert.match(tab, /edit\.closeRevision/u)
    assert.match(tab, /info\.tab\.actions\.close\(\)/u)
    assert.match(tab, /<Toast/u)
    assert.match(tab, /onNotice=\{notify\}/u)
    assert.match(styles, /dsh-desk-edit-head[\s\S]*linear-gradient/u)
    assert.match(styles, /dsh-desk-edit-head[\s\S]*color-mix/u)
    assert.doesNotMatch(styles, /\.dsh-desk-edit-notice\s*\{/u)
  })
})
