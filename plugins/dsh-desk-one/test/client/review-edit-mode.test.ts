import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { autoGrow } from '../../lib/client/tasks/components/taskCardUtils.js'


const readSource = (relative: string) => readFile(
  new URL(`../../src/client/${relative}`, import.meta.url),
  'utf8',
)

describe('批注编辑态：清楚区分修改原有批注与新建', () => {
  it('编辑已有批注时隐藏原卡片，编辑框出现在原位置', async () => {
    const tab = await readSource('notebook/review/ReviewTab.tsx')
    const view = await readSource('notebook/review/components/ReviewCodeView.tsx')
    assert.match(tab, /\.filter\(annotation => annotation\.id !== review\.composer\?\.editingId\)/u)
    assert.match(tab, /hiddenAnnotationId=\{review\.composer\?\.editingId\}/u)
    assert.match(view, /annotation\.id !== hiddenAnnotationId/u)
  })

  it('编辑时预填原批注正文，新建与整篇批注仍为空', async () => {
    const tab = await readSource('notebook/review/ReviewTab.tsx')
    const hook = await readSource('notebook/review/hooks/useReviewInteraction.ts')
    const prefillCalls = tab.match(/\}, annotation\.text\)/gu) ?? []
    assert.equal(prefillCalls.length, 2, '行内编辑与整篇批注编辑都要传入原文')
    assert.match(hook, /readonly startCompose: \(target: ComposeTarget, initialComment\?: string\) => void/u)
    assert.match(hook, /const startCompose = useCallback\(\(next: ComposeTarget, initialComment = ''\): void => \{[\s\S]*?setComment\(initialComment\)/u)
    assert.ok(!/startCompose\(\{ scope: 'document', quote: data\.page\?\.title \?\? target\.path \}, /.test(tab),
      '新建整篇批注不应预填')
  })

  it('编辑态有独立标题、占位符和保存按钮文案', async () => {
    const tab = await readSource('notebook/review/ReviewTab.tsx')
    const i18n = await readSource('i18n/review.ts')
    for (const key of ['review.editTitle', 'review.editPlaceholder', 'review.saveEdit']) {
      assert.ok(i18n.includes(`'${key}'`), `缺少 ${key}`)
    }
    assert.match(tab, /data-editing=\{review\.composer\?\.editingId === undefined \? undefined : 'true'\}/u)
    assert.match(tab, /t\('review\.editTitle'\)/u)
    assert.match(tab, /t\(review\.composer\?\.editingId === undefined \? 'review\.placeholder' : 'review\.editPlaceholder'\)/u)
    assert.match(tab, /t\(review\.composer\?\.editingId === undefined \? 'review\.save' : 'review\.saveEdit'\)/u)
  })

  it('覆盖保存沿用原批注的 createdAt，不当作新建记录', async () => {
    const hook = await readSource('notebook/review/hooks/useReviewInteraction.ts')
    assert.match(hook, /const previous = composer\.editingId === undefined[\s\S]*?annotations\.find\(item => item\.id === composer\.editingId\)/u)
    assert.match(hook, /createdAt: previous\?\.createdAt \?\? new Date\(\)\.toISOString\(\)/u)
  })

  it('编辑态标题用品牌色标示，区别于新建态', async () => {
    const styles = await readSource('notebook/review-styles.ts')
    assert.match(styles, /\.dsh-desk-review-composer\[data-editing='true'\] \.dsh-desk-review-annoquote \{[^}]*state-business-primary/u)
  })

  it('批注输入框随内容自动向下增高，最高 40vh', async () => {
    const tab = await readSource('notebook/review/ReviewTab.tsx')
    const styles = await readSource('notebook/review-styles.ts')
    assert.match(tab, /import \{ autoGrow \} from '\.\.\/\.\.\/tasks\/components\/taskCardUtils\.js'/u)
    assert.match(tab, /const composerInputRef = useRef<HTMLTextAreaElement \| null>\(null\)/u)
    assert.match(tab, /useLayoutEffect\(\(\) => \{\s*autoGrow\(composerInputRef\.current\)\s*\}, \[review\.comment, review\.composer\]\)/u)
    assert.match(tab, /ref=\{composerInputRef\}/u)
    assert.match(styles, /\.dsh-desk-review-input \{[^}]*max-height: 40vh/u)

    const heights: string[] = []
    const fakeTextarea = {
      style: {
        set height(value: string) { heights.push(value) },
        get height() { return heights.at(-1) ?? '' },
      },
      scrollHeight: 123,
    }
    autoGrow(fakeTextarea as unknown as HTMLTextAreaElement)
    assert.deepEqual(heights, ['auto', '123px'])
  })
})
