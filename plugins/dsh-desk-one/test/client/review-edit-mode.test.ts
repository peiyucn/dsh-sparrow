import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { autoGrow } from '../../lib/client/tasks/components/taskCardUtils.js'
import { REVIEW_CSS } from '../../lib/client/notebook/review-styles.js'


const readSource = (relative: string) => readFile(
  new URL(`../../src/client/${relative}`, import.meta.url),
  'utf8',
)

describe('批注编辑态：清楚区分修改原有批注与新建', () => {
  it('编辑已有批注从就地卡片或批注草稿列表发起，输入框预填原意见', async () => {
    const tab = await readSource('notebook/review/ReviewTab.tsx')
    const layers = await readSource('notebook/review/components/ReviewLayers.tsx')
    const inline = await readSource('notebook/review/components/InlineAnnotations.tsx')
    assert.match(tab, /const startEdit = \(annotation: DraftAnnotation\): void => \{[\s\S]*?review\.startCompose\([\s\S]*?editingId: annotation\.id[\s\S]*?\}, annotation\.text\)/u)
    assert.match(tab, /onEdit=\{startEdit\}/u)
    assert.match(tab, /onEditAnnotation=\{startEdit\}/u)
    assert.match(tab, /onDeleteAnnotation=\{review\.deleteAnnotation\}/u)
    assert.match(inline, /composer === null && openGroup\.length > 0 && openRange !== null/u, '编辑期间以输入框为主，不再叠加原卡片')
    assert.match(inline, /props\.onDelete\(annotation\.id\)/u)
    assert.match(layers, /onEditAnnotation\(annotation\)/u)
    assert.match(layers, /onDeleteAnnotation\(annotation\.id\)/u)
  })

  it('编辑时预填原批注正文，新建批注仍为空', async () => {
    const tab = await readSource('notebook/review/ReviewTab.tsx')
    const hook = await readSource('notebook/review/hooks/useReviewInteraction.ts')
    const composer = await readSource('notebook/review/components/ReviewComposer.tsx')
    const prefillCalls = tab.match(/\}, annotation\.text\)/gu) ?? []
    assert.equal(prefillCalls.length, 1, '只保留行内批注编辑')
    assert.match(hook, /readonly startCompose: \(target: ComposeTarget, initialComment\?: string\) => void/u)
    assert.match(hook, /const startCompose = useCallback\(\(next: ComposeTarget, initial = ''\): void => \{[\s\S]*?composerRefValue\.current = next[\s\S]*?setInitialComment\(initial\)/u)
    assert.match(composer, /initialComment: string/u)
    assert.match(composer, /input\.value = initialComment/u)
    assert.doesNotMatch(tab, /整篇批注|wholeDoc|onWholeDocument|documentScope/u)
  })

  it('编辑态有独立标题、占位符和保存按钮文案', async () => {
    const composer = await readSource('notebook/review/components/ReviewComposer.tsx')
    const i18n = await readSource('i18n/review.ts')
    for (const key of ['review.editTitle', 'review.editPlaceholder', 'review.saveEdit']) {
      assert.ok(i18n.includes(`'${key}'`), `缺少 ${key}`)
    }
    assert.match(composer, /const editing = composer\.editingId !== undefined/u)
    assert.match(composer, /data-editing=\{editing \? 'true' : undefined\}/u)
    assert.match(composer, /editing \? t\('review\.editTitle'\) : t\('review\.placeholder'\)/u)
    assert.match(composer, /t\(editing \? 'review\.editPlaceholder' : 'review\.placeholder'\)/u)
    assert.match(composer, /t\(editing \? 'review\.saveEdit' : 'review\.save'\)/u)
  })

  it('覆盖保存沿用原批注的 createdAt，不当作新建记录', async () => {
    const hook = await readSource('notebook/review/hooks/useReviewInteraction.ts')
    assert.match(hook, /const previous = activeComposer\.editingId === undefined[\s\S]*?annotations\.find\(item => item\.id === activeComposer\.editingId\)/u)
    assert.match(hook, /createdAt: previous\?\.createdAt \?\? new Date\(\)\.toISOString\(\)/u)
  })

  it('编辑态标题用批注橙色标示，区别于新建态', async () => {
    const styles = REVIEW_CSS
    assert.match(styles, /\.dsh-desk-review-composer\[data-editing='true'\] \.dsh-desk-review-annoquote \{[^}]*--dsh-desk-annotation-ink/u)
  })

  it('批注输入框随内容自动向下增高，最高 40vh', async () => {
    const composer = await readSource('notebook/review/components/ReviewComposer.tsx')
    const styles = REVIEW_CSS
    assert.match(composer, /import \{ autoGrow \} from '\.\.\/\.\.\/\.\.\/tasks\/components\/taskCardUtils\.js'/u)
    assert.match(composer, /const inputRef = useRef<HTMLTextAreaElement \| null>\(null\)/u)
    assert.match(composer, /useLayoutEffect\(\(\) => \{[\s\S]*?autoGrow\(input\)[\s\S]*?\}, \[initialComment\]\)/u)
    assert.match(composer, /ref=\{inputRef\}/u)
    assert.match(composer, /onInput=\{\(event\) => \{[\s\S]*?autoGrow\(input\)/u)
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
