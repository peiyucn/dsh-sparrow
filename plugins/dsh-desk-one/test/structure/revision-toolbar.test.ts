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

  it('顶部是中性表面的修订工具栏，含修订模式、关闭退出和官方 Toast', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const styles = await read('src/client/file-edit/styles.ts')
    assert.match(tab, /edit\.revisionMode/u)
    assert.match(tab, /edit\.closeRevision/u)
    assert.match(tab, /info\.tab\.actions\.close\(\)/u)
    assert.match(tab, /<Toast/u)
    assert.match(tab, /onNotice=\{notify\}/u)
    assert.match(styles, /\.dsh-desk-edit-head \{[^}]*background: var\(--dsw-alias-bg-layer-1/u)
    assert.match(styles, /\.dsh-desk-edit-head \{[^}]*border: 0\.5px solid var\(--dsw-alias-border-l2/u)
    assert.ok(!/\.dsh-desk-edit-head \{[^}]*linear-gradient/u.test(styles), '不再用品牌渐变底')
    assert.doesNotMatch(styles, /\.dsh-desk-edit-notice\s*\{/u)
  })

  it('还原 / 保存按钮统一为同级官方按钮（outline + primary）', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    assert.match(tab, /variant="outline"\s+size="sm"\s+disabled=\{!dirty \|\| state\.saving\}\s+onClick=\{\(\) => \{ void discard\(\) \}\}/u)
    assert.match(tab, /variant="primary"\s+size="sm"\s+icon=\{<IconSaveOutlineRegular \/>\}\s+disabled=\{!dirty \|\| state\.saving \|\| state\.readOnly\}/u)
  })

  it('批注样式用品牌蓝 token，不在深色主题下变白', async () => {
    const styles = await read('src/client/file-edit/styles.ts')
    const review = await read('src/client/notebook/review-styles.ts')
    assert.match(review, /\.dsh-desk-review-composer \{[\s\S]*--dsw-alias-brand-primary-new-colorprimary-new-color/u)
    assert.doesNotMatch(styles, /var\(--dsw-alias-brand-primary,/u)
    assert.doesNotMatch(review, /var\(--dsw-alias-brand-primary,/u)
  })

  it('所有批注未清理前切编辑都经过弹窗守卫，且不再有「交给 AI 处理并编辑」', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const review = await read('src/client/notebook/review/ReviewTab.tsx')
    const doc = await read('src/client/notebook/review/hooks/useReviewDocument.ts')
    assert.match(tab, /edit\.pendingEditTitle/u)
    assert.match(tab, /edit\.pendingClearAndEdit/u)
    assert.doesNotMatch(tab, /pendingSubmitAndEdit|submitPendingEdit|onSubmitPending/u)
    assert.match(tab, /pendingDraftCheckedRef/u)
    assert.match(tab, /notebook\.draft\(file\.id\)/u)
    assert.match(review, /pendingCount: data\.annotations\.length/u)
    assert.match(review, /onClearPending:/u)
    assert.match(tab, /\(draft\?\.drafts \?\? \[\]\)\.length === 0/u)
    assert.doesNotMatch(doc, /reanchorAnnotations/u)
  })

  it('提交批注写入等待修改标记，并在文件内容变化后自动清理', async () => {
    const review = await read('src/client/notebook/review/ReviewTab.tsx')
    const interaction = await read('src/client/notebook/review/hooks/useReviewInteraction.ts')
    const doc = await read('src/client/notebook/review/hooks/useReviewDocument.ts')
    assert.match(review, /review\.submittedBar/u)
    assert.match(interaction, /submittedAt, submittedHash/u)
    assert.match(interaction, /annotations\.every\(isSubmittedAnnotation\)/u)
    assert.match(doc, /submittedFileFingerprint/u)
    assert.match(doc, /review\.submittedCleared/u)
  })

  it('主按钮始终叫「交给 AI 处理」，不再出现「再次填入输入框」', async () => {
    const review = await read('src/client/i18n/review.ts')
    const bar = await read('src/client/notebook/review/components/ReviewSubmitBar.tsx')
    const layers = await read('src/client/notebook/review/components/ReviewLayers.tsx')
    assert.match(review, /'review\.submitAll': '交给 AI 处理'/u)
    assert.doesNotMatch(review, /resubmitAll|再次填入输入框/u)
    assert.match(bar, /const submitLabel = t\('review\.submitAll'\)/u)
    assert.match(layers, /const submitLabel = t\('review\.submitAll'\)/u)
    assert.match(review, /'review\.submittedBar': '已交给 AI 处理 \{count\} 条，等待修改'/u)
  })

  it('外部文件变化不再弹 Toast，也不订阅只为提示服务的资源版本', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const editor = await read('src/client/i18n/editor.ts')
    assert.doesNotMatch(tab, /edit\.externalChanged/u)
    assert.doesNotMatch(tab, /useResource<'file'>/u)
    assert.doesNotMatch(editor, /edit\.externalChanged/u)
  })

  it('编辑守卫依赖 file-edit 自己的文件身份，导航参数被覆盖后仍能再次弹出', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const review = await read('src/client/notebook/review/ReviewTab.tsx')
    assert.match(tab, /navigationParams=\{reviewTarget \?\? undefined\}/u)
    assert.match(tab, /revisionNavigationParams\(navParams, reviewTarget, next\)/u)
    assert.match(tab, /revisionNavigationParams\(navParams, reviewTarget, view\)/u)
    assert.match(review, /props\.navigationParams/u)
  })
})
