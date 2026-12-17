
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'


const CLIENT = new URL('../src/client/', import.meta.url)
const read = (name) => readFile(new URL(name, CLIENT), 'utf8')


const TEXT_LOADING_SITES = [
  ['CodeBuddyProviderCard.tsx', '\'picker.trigger.loading\''],
  ['credits-panel.tsx', '\'indicator.loading\''],
  ['CodeBuddyModelMenuPane.tsx', '\'indicator.loading\''],
]

describe('codebuddy-credits：加载态只给转圈、不给纯文字', () => {
  it('BusyDot 应该 用官方 StateDot 且自带无障碍名称', async () => {
    const src = await read('BusyDot.tsx')
    assert.match(src, /import \{ StateDot \} from '@deepseek-ai\/dsh-client-ui-primitives'/u,
      'BusyDot 必须直接用官方 StateDot（不自画几何）')
    assert.match(src, /state="ongoing"/u, '用官方 ongoing（圆弧 spinner）那一档')
    assert.match(src, /role="status"/u, '容器带 role=status')
    assert.match(src, /aria-label=\{label\}/u, '文案挂在 aria-label 上（读屏器仍会念）')
  })

  it('⛔ 各处 loading 不得再作为可见文本渲染（必须包在 BusyDot 里）', async () => {
    for (const [file, key] of TEXT_LOADING_SITES) {
      const src = await read(file)

      const asVisibleText = new RegExp(`>[^<]*\\{\\s*t\\(\\s*${key.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}\\s*\\)`, 'u')
      assert.ok(!asVisibleText.test(src), `${file} 里 ${key} 又被当成可见文字渲染了（应改为 <BusyDot label={…} />）`)
      assert.ok(src.includes(`<BusyDot label={t(${key})}`),
        `${file} 应该用 <BusyDot label={t(${key})} /> 呈现加载态`)
    }
  })

  it('⛔ 不得为了转圈去覆盖官方配色（官方 .spinner 自带中性灰）', async () => {
    const src = await read('BusyDot.tsx')

    assert.ok(!/style=/u.test(src), 'BusyDot 不得再接 inline style（静态样式进 styles.ts）')
    const styles = await read('styles.ts')
    const block = /\.ccb-busy-dot \{([^}]*)\}/u.exec(styles)
    assert.ok(block !== null, 'styles.ts 里缺 .ccb-busy-dot 规则')
    assert.ok(!/\bcolor\s*:/u.test(block[1]), '不得给加载态覆盖 color（官方 .spinner 自带 --dsw-alias-label-tertiary）')
    assert.ok(!/\bbackground/u.test(block[1]), '不得给加载态加背景')
  })
})
