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

  it('模式切换与操作按钮共用一套紧凑控件规格（28px / 8px / 12px 500），只有保存带主按钮强调', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const styles = await read('src/client/file-edit/styles.ts')
    assert.match(tab, /<SegmentedControl<RevisionViewMode>/u)
    assert.doesNotMatch(tab, /<SegmentedTabs/u)
    assert.match(tab, /className="dsh-desk-edit-act dsh-desk-edit-act-outline"[\s\S]*?icon=\{<RestoreIcon \/>\}[\s\S]*?disabled=\{!dirty \|\| state\.saving\}/u)
    assert.match(tab, /className="dsh-desk-edit-act dsh-desk-edit-act-primary"[\s\S]*?icon=\{<IconSaveOutlineRegular \/>\}[\s\S]*?disabled=\{!dirty \|\| state\.saving \|\| state\.readOnly\}/u)
    assert.match(tab, /className="dsh-desk-edit-act dsh-desk-edit-act-icon"[\s\S]*?icon=\{<IconRefreshOutlineRegular \/>\}/u)
    assert.match(tab, /className="dsh-desk-edit-act dsh-desk-edit-act-icon"[\s\S]*?icon=\{<IconCloseOutlineRegular \/>\}/u)
    for (const selector of ['.dsh-desk-edit-act', '.dsh-desk-edit-act-outline', '.dsh-desk-edit-act-primary', '.dsh-desk-edit-act-icon', ".dsh-desk-edit-head .dsh-desk-edit-modes [role='tab']"]) {
      assert.ok(styles.includes(selector), `样式缺少 ${selector}`)
    }
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-act \{[^}]*height: 28px[^}]*border-radius: var\(--dsw-radius-sm, 8px\)[^}]*font-size: 12px[^}]*font-weight: 500/u)
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-modes \{[^}]*margin-left: 6px/u, '模式切换与「修订模式」标题之间留出间距')
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-act-outline \{[^}]*background: transparent/u, '还原是描边次级按钮，不填充')
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-act-primary \{[^}]*background: var\(--dsw-alias-label-primary/u, '保存用反色主按钮，不新增强调色相')
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-act-icon \{[^}]*width: 28px[^}]*padding: 0/u, '纯图标按钮与带文字按钮同高同圆角')
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-modes [^{]*\{[^}]*height: 28px/u, '切换条外框与操作按钮同高')
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-modes \[role='tab'\] \{[^}]*height: 24px[^}]*font-size: 12px/u)
    assert.match(tab, /function ModeSegment\(/, '模式切换带图标')
    assert.match(tab, /MODE_ICONS: Record<RevisionViewMode, ReactElement> = \{[\s\S]*?annotate: <IconQuoteOutlineRegular size=\{13\} \/>[\s\S]*?edit: <IconEditOutlineRegular size=\{13\} \/>/u)
    assert.match(tab, /<ModeSegment value="annotate" label=\{t\('edit\.viewAnnotate'\)\} \/>/u)
    assert.match(tab, /<ModeSegment value="edit" label=\{t\('edit\.viewEdit'\)\} \/>/u)
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-seg-icon \{[^}]*width: 13px[^}]*height: 13px/u)
    assert.match(styles, /\.dsh-desk-edit-head \.dsh-desk-edit-modes \[role='tab'\] \{[^}]*padding: 0 8px/u)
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

  it('编辑守卫弹窗把「取消」呈现为主安全操作，「清空所有批注并编辑」降为红色 ghost 且需再点一次确认', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const styles = await read('src/client/file-edit/styles.ts')
    const editor = await read('src/client/i18n/editor.ts')
    const start = tab.indexOf('open={pendingEdit !== null}')
    assert.ok(start > 0, '应能找到未清理批注的守卫弹窗')
    const guard = tab.slice(start)
    assert.match(
      guard,
      /<Button\s+variant="ghost"\s+size="sm"\s+className="dsh-desk-edit-pending-clear"\s+data-armed=\{clearPendingArmed \? 'true' : undefined\}\s+onClick=\{clearPendingEdit\}\s+onBlur=\{\(\) => \{ setClearPendingArmed\(false\) \}\}\s+>\{clearPendingArmed \? t\('edit\.pendingClearConfirm'\) : t\('edit\.pendingClearAndEdit'\)\}<\/Button>/u,
      '清空批注必须是左侧弱化的 ghost 按钮，带红色危险样式与两段式确认标签',
    )
    assert.match(
      guard,
      /<Button variant="primary" size="sm" onClick=\{cancelPendingEdit\}>\{t\('review\.cancel'\)\}<\/Button>/u,
      '取消仍必须是右侧唯一填色的 primary 主按钮',
    )
    assert.doesNotMatch(guard, /<Button variant="primary" size="sm" onClick=\{clearPendingEdit\}/u, '清空批注绝不能再是 primary 主按钮')
    assert.doesNotMatch(guard, /<Button variant="ghost" size="sm" onClick=\{cancelPendingEdit\}/u, '取消不能再是弱化的 ghost 按钮')
    assert.match(guard, /className="dsh-desk-edit-dialog dsh-desk-edit-dialog-pending"/u, '危险样式限定在本守卫弹窗的 class 下')

    assert.match(tab, /const \[clearPendingArmed, setClearPendingArmed\] = useState\(false\)/u, '需要独立的二段确认状态')
    assert.match(
      tab,
      /const clearPendingEdit = \(\): void => \{\s*if \(pendingEdit === null\) return\s*if \(!clearPendingArmed\) \{\s*setClearPendingArmed\(true\)\s*return\s*\}\s*setClearPendingArmed\(false\)\s*pendingEdit\.onClearPending\(\)/u,
      '第一次点击清空只进入确认态，第二次才真正 onClearPending 并进入编辑',
    )
    assert.match(tab, /const cancelPendingEdit = \(\): void => \{\s*setClearPendingArmed\(false\)\s*setPendingEdit\(null\)/u, '取消时必须复位确认态')
    assert.match(tab, /onClick=\{clearPendingEdit\}\s+onBlur=\{\(\) => \{ setClearPendingArmed\(false\) \}\}/u, '失焦后复位确认态，避免回来后一键清空')

    assert.match(editor, /'edit\.pendingClearConfirm': '再点一次清空批注'/u)
    assert.match(editor, /'edit\.pendingClearConfirm': 'Click again to clear annotations'/u)
    assert.match(editor, /'edit\.pendingClearAndEdit': '清空所有批注并编辑'/u)
    assert.match(editor, /'edit\.pendingClearAndEdit': 'Clear all annotations and edit'/u)

    assert.match(styles, /\.dsh-desk-edit-dialog \.dsh-desk-edit-pending-clear \{[^}]*color: var\(--dsw-alias-state-error-primary, #c62828\)[^}]*background: transparent/u, '清空按钮默认是透明底红色文字')
    assert.match(styles, /\.dsh-desk-edit-dialog \.dsh-desk-edit-pending-clear:hover:not\(:disabled\) \{[^}]*background: color-mix\(in srgb, var\(--dsw-alias-state-error-primary, #c62828\) 10%, transparent\)/u, '悬停时显示淡红底')
    assert.match(styles, /\.dsh-desk-edit-dialog \.dsh-desk-edit-pending-clear\[data-armed='true'\] \{[^}]*background: color-mix\(in srgb, var\(--dsw-alias-state-error-primary, #c62828\) 16%, transparent\)[^}]*box-shadow: inset 0 0 0 0\.5px color-mix\(in srgb, var\(--dsw-alias-state-error-primary, #c62828\) 45%, transparent\)/u, '确认态加强红色底与红色描边')
    assert.match(styles, /\.dsh-desk-edit-dialog \.dsh-desk-edit-pending-clear\[data-armed='true'\]:hover:not\(:disabled\) \{[^}]*22%, transparent/u)
    assert.doesNotMatch(styles, /\.dsh-desk-edit-pending-clear[^{]*\{[^}]*background: var\(--dsw-alias-state-error-primary/u, '清空按钮不应是整块实心红底（避免盖过安全操作）')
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

  it('编辑模式带与软换行对齐的行号栏，长行照常自动换行', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const styles = await read('src/client/file-edit/styles.ts')
    assert.match(tab, /className="dsh-desk-edit-shell"/u)
    assert.match(tab, /className="dsh-desk-edit-linenos"/u)
    assert.match(tab, /onScroll=\{gutterScrollHandler\}/u)
    assert.match(tab, /wrap="soft"/u)
    assert.ok(!/wrap="off"/u.test(tab), '编辑区必须恢复自动换行')
    assert.match(tab, /const mirrorRef = useRef<HTMLDivElement \| null>\(null\)/u)
    assert.match(tab, /className="dsh-desk-edit-mirror"/u)
    assert.match(tab, /const width = `\$\{input\.clientWidth\}px`/u, '镜像层宽度取 textarea 客户区宽度')
    assert.match(tab, /if \(mirror\.style\.width !== width\) mirror\.style\.width = width/u, '仅在宽度变化时回写镜像层，镜像层宽度必须跟 textarea 客户区一致')
    assert.match(tab, /measured\[index\]\?\.getBoundingClientRect\(\)\.height/u)
    assert.match(tab, /row\.style\.height = next/u)
    assert.match(tab, /new ResizeObserver\(\(\) => \{ syncGutter\(\) \}\)/u, '容器尺寸变化时重新对齐行高')
    assert.match(tab, /gutter\.scrollTop = input\.scrollTop/u)
    assert.match(styles, /\.dsh-desk-edit-linenos \{[^}]*font-variant-numeric: tabular-nums[^}]*user-select: none/u)
    assert.match(styles, /\.dsh-desk-edit-textarea \{[^}]*white-space: pre-wrap[^}]*overflow-wrap: break-word/u)
    assert.match(styles, /\.dsh-desk-edit-mirror \{[^}]*visibility: hidden[^}]*white-space: pre-wrap/u)
    assert.match(styles, /\.dsh-desk-edit-lineno \{[^}]*height: calc\(1em \* 1\.65\)/u)
    assert.ok((styles.match(/line-height: 1\.65;/gu) ?? []).length >= 3, '行号栏、镜像层与编辑区共享同一行高')
    assert.match(styles, /\.dsh-desk-edit-shell \{[^}]*position: relative/u, '镜像层相对外壳绝对定位')
  })

  it('编辑区是非受控 textarea：打字不触发 React 重渲染与 defaultValue 写回', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const textarea = tab.slice(tab.indexOf('<textarea'), tab.indexOf('</textarea>') === -1 ? tab.length : tab.indexOf('onKeyDown={onEditorKeyDown}'))
    assert.doesNotMatch(textarea, /\bdefaultValue=/u, '不向 React 传会触发 defaultValue 写回的受控/半受控属性')
    assert.match(tab, /useLayoutEffect\(\(\) => \{[\s\S]*?if \(input\.value !== state\.text\) input\.value = state\.text/u, '初始文本由布局副作用直接写入 DOM')
    assert.doesNotMatch(textarea, /\bvalue=\{state\.text\}/u, '不再把 value 交给 React 受控')
    assert.doesNotMatch(textarea, /\bonChange=/u)
    assert.match(tab, /onInput=\{\(event\) => \{[\s\S]*?updateEditorText\(event\.currentTarget\.value\)/u)
    assert.match(tab, /const updateEditorText = useCallback\(\(next: string\): void => \{[\s\S]*?stateRef\.current = \{ \.\.\.stateRef\.current, text: next, notice: null \}[\s\S]*?setState/u)
    assert.doesNotMatch(tab, /state\.text\.split\('\\n'\)\.map/u, '行号与镜像行不再由 React 每次按键重渲染')
    assert.doesNotMatch(tab, /\+ \{ \.\.\.previous, text, notice: null \}/u)
  })

  it('镜像行增量更新走文本节点，回写行高只量变化的行', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    assert.match(tab, /const syncGutter = useCallback\(\(incremental = false\): void => \{/u)
    assert.match(tab, /if \(changed\.length > 0\) measureRows\(changed\)/u)
    assert.match(tab, /const current = cell\.firstChild/u)
    assert.match(tab, /if \(current !== null && current\.nodeType === Node\.TEXT_NODE\)/u)
    assert.match(tab, /current\.nodeValue = nextText/u)
    assert.match(tab, /const scheduleGutterSync = useCallback\(\(\): void => \{[\s\S]*?window\.requestAnimationFrame\(\(\) => \{[\s\S]*?syncGutter\(true\)/u)
  })

  it('行数变化重建行号格后重新对齐滚动位置，回车不让行号回跳', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const start = tab.indexOf('const syncGutter = useCallback')
    const end = tab.indexOf('const scheduleGutterSync = useCallback')
    assert.ok(start >= 0 && end > start)
    const sync = tab.slice(start, end)
    const rebuildMeasure = sync.indexOf('measureRows(null)')
    const incrementalMeasure = sync.indexOf('if (changed.length > 0) measureRows(changed)')
    const resync = sync.lastIndexOf('if (gutter.scrollTop !== input.scrollTop) gutter.scrollTop = input.scrollTop')
    assert.ok(rebuildMeasure >= 0, '行数变化时重建行号格并整栏测量')
    assert.ok(incrementalMeasure > rebuildMeasure, '行数不变时只重量变化的行')
    assert.ok(resync > incrementalMeasure, '整栏与增量测量完成后都要重新同步 scrollTop')
    assert.doesNotMatch(sync.slice(rebuildMeasure, incrementalMeasure), /\breturn\b/u, '重建分支不能在重新同步前提前返回')
  })

  it('修订 tab 首次默认批注，工作区就绪后仍找不到时回退编辑', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const types = await read('src/client/file-edit/revision-types.ts')
    assert.match(types, /DEFAULT_REVISION_VIEW_MODE: RevisionViewMode = 'annotate'/u)
    assert.match(tab, /resolveRevisionViewMode\(navParams\?\.mode, address\)/u)
    assert.match(tab, /workspaceAccess\.subscribe\(/u)
    assert.match(tab, /if \(workspaceAccess\.isSettled\(\)\) \{[\s\S]*?notify\(tRef\.current\('edit\.annotateUnavailable'\)\)[\s\S]*?commitView\('edit'\)/u)
  })

  it('批注只保留选区行内模式，整篇批注入口已移除', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const i18n = await read('src/client/i18n/review.ts')
    const header = await read('src/client/notebook/review/components/ReviewHeader.tsx')
    const reviewTab = await read('src/client/notebook/review/ReviewTab.tsx')
    assert.doesNotMatch(tab, /review\.wholeDoc|onWholeDocument|wholeDocument/u)
    assert.doesNotMatch(i18n, /review\.wholeDoc|review\.documentScope/u)
    assert.doesNotMatch(header, /onWholeDocument|wholeDoc/u)
    assert.doesNotMatch(reviewTab, /onWholeDocument|wholeDocument|documentAnnotations|scope: 'document'|review\.documentScope|review\.wholeDoc/u)
  })

  it('批注模式有空态启动提示，点「知道了」后写入本地记忆不再出现', async () => {
    const tab = await read('src/client/notebook/review/ReviewTab.tsx')
    const hint = await read('src/client/notebook/review/start-hint.ts')
    const styles = await read('src/client/notebook/review-styles.ts')
    const i18n = await read('src/client/i18n/review.ts')
    assert.match(tab, /readReviewStartHintDismissed\(\)/u)
    assert.match(tab, /dismissReviewStartHint\(\)/u)
    assert.match(tab, /className="dsh-desk-review-start-hint"/u)
    assert.match(tab, /t\('review\.startHint'\)/u)
    assert.match(tab, /t\('review\.startHintDismiss'\)/u)
    assert.match(hint, /dsh-desk-one\.review-start-hint\.v1/u)
    assert.match(styles, /\.dsh-desk-review-start-hint \{/u)
    assert.match(styles, /\.dsh-desk-review-start-hint \{[^}]*margin: 8px 0 10px/u, '与工具栏 / 正文拉开间距')
    assert.match(styles, /\.dsh-desk-review-start-hint \{[^}]*background: var\(--dsw-alias-button-info-hover/u, '提示条底色用官方发送按钮 hover 时的蓝色')
    assert.match(styles, /\.dsh-desk-review-start-hint \{[^}]*color: var\(--dsw-alias-label-on-color/u, '提示条文字用 on-color 白色，深浅主题通用')
    assert.match(i18n, /'review\.startHintDismiss': '知道了'/u)
  })

  it('预览视图支持选中文字批注：引用文字是主锚点，源码里查得到就回填行号', async () => {
    const tab = await read('src/client/notebook/review/ReviewTab.tsx')
    const doc = await read('src/client/notebook/review/components/ReviewDocumentView.tsx')
    const hook = await read('src/client/notebook/review/hooks/useReviewInteraction.ts')
    assert.match(doc, /onMouseUp=\{props\.onMouseUp\}/u)
    assert.match(tab, /containerRef=\{review\.renderRef\}/u)
    assert.match(tab, /onMouseUp=\{review\.handleSelect\}/u)
    assert.match(hook, /locateQuoteInSource\(data\.currentText, quote\)/u)
    assert.match(hook, /locateQuoteInSource\(data\.currentText, activeComposer\.quote\)/u)
    assert.doesNotMatch(tab, /review\.renderHint/u)
  })

  it('修订模式保持批注 / 编辑两档：批注只有预览批注，没有源码批注或只读源码查看', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const reviewTab = await read('src/client/notebook/review/ReviewTab.tsx')
    const header = await read('src/client/notebook/review/components/ReviewHeader.tsx')
    const i18n = await read('src/client/i18n/review.ts')
    const editor = await read('src/client/i18n/editor.ts')
    const styles = await read('src/client/notebook/review-styles.ts')
    assert.match(tab, /\{ value: 'annotate' as const, label: <ModeSegment value="annotate" label=\{t\('edit\.viewAnnotate'\)\} \/> as unknown as string \}/u)
    assert.match(tab, /\{ value: 'edit' as const, label: <ModeSegment value="edit" label=\{t\('edit\.viewEdit'\)\} \/> as unknown as string \}/u)
    assert.doesNotMatch(tab, /value: 'preview' as const|value: 'source' as const/u, '不新增第三种修订模式')
    assert.doesNotMatch(tab, /annotateView|sourceReadOnly|edit\.viewSource|edit\.viewPreview|IconCodeOutlineRegular|IconEyeOutlineRegular/u, '批注内没有查看源码切换')
    assert.doesNotMatch(header, /Menu|onSelectView|review\.viewRender|review\.viewSource/u, '独立页也没有 Markdown / 代码视图菜单')
    assert.doesNotMatch(reviewTab, /ReviewCodeView|sourceReadOnly|onSelectView|menuOpen|review\.view\b/u)
    assert.doesNotMatch(i18n, /review\.viewRender|review\.viewSource/u)
    assert.doesNotMatch(editor, /edit\.viewSource|edit\.viewPreview|edit\.viewSourceAnnotate|edit\.viewPreviewAnnotate/u)
    assert.doesNotMatch(styles, /\.dsh-desk-review-code\b|\.dsh-desk-review-line\b|\.dsh-desk-review-source\b|\.dsh-desk-review-lineno\b/u)
    assert.match(reviewTab, /<ReviewDocumentView/u)
    assert.match(reviewTab, /onMouseUp=\{review\.handleSelect\}/u)
  })

  it('右键文件的修订项使用 Desk One 图标，文案与预览头 tooltip 统一为进入修订模式', async () => {
    const index = await read('src/client/index.ts')
    const action = await read('src/client/notebook/DocReviewAction.tsx')
    const editor = await read('src/client/i18n/editor.ts')
    const review = await read('src/client/i18n/review.ts')
    const { LOCALE_DICTS } = await import('../../lib/client/i18n.js')
    const { DeskGlyph } = await import('../../lib/client/brand.js')
    const { renderToStaticMarkup } = await import('react-dom/server')
    const { createElement } = await import('react')

    assert.equal(LOCALE_DICTS.zh['edit.contextMenu'], '进入修订模式')
    assert.equal(LOCALE_DICTS.en['edit.contextMenu'], 'Enter revision mode')
    assert.equal(LOCALE_DICTS.zh['review.entryLabel'], '进入修订模式')
    assert.equal(LOCALE_DICTS.en['review.entryLabel'], 'Enter revision mode')

    assert.match(index, /import \{ DeskGlyph \} from '\.\/brand\.js'/u, '右键菜单图标复用 Desk One 品牌图标')
    assert.match(index, /ctx\.slots\.inject\('contextMenu\.icon', \(\) => ctx\.slots\.register\(\{\s*name: 'contextMenu\.icon',\s*key: REVISION_MENU_ICON_KEY,\s*\}, DeskGlyph\)\)/u, '菜单图标按官方 keyed slot 注册')
    assert.match(index, /icon: \{ key: REVISION_MENU_ICON_KEY \}/u, '文件右键菜单项引用同一个图标 key')
    assert.doesNotMatch(index, /edit\.contextMenu': '在 DSH 中编辑|edit\.contextMenu': 'Edit in DSH'/u)
    assert.match(index, /label: menuCtx\.locale\.bind\(LOCALE_NAMESPACE\)\('edit\.contextMenu'\)/u, '右键菜单项文字走本地化字典')
    assert.match(index, /const result = await fileEdit\.open\(\{ sessionId: target\.sessionId, path: target\.path \}\)/u, '右键入口走默认 / 上次模式，不强制编辑')
    assert.doesNotMatch(index, /fileEdit\.open\(\{ sessionId: target\.sessionId, path: target\.path, mode: 'edit' \}\)/u)
    assert.doesNotMatch(editor, /在 DSH 中编辑|Edit in DSH/u, '旧右键文案不应残留')
    assert.doesNotMatch(review, /'review\.entryLabel': '修订'|'review\.entryLabel': 'Revise'/u, '旧 tooltip 文案不应残留')

    const iconHtml = renderToStaticMarkup(createElement(DeskGlyph, { size: 16, strokeWidth: 2 }))
    assert.match(iconHtml, /^<svg [^>]*width="16"[^>]*aria-hidden="true"/u, 'Desk One 图标可独立渲染为菜单前导图标')
    assert.match(action, /<DeskGlyph size=\{16\} strokeWidth=\{2\} tone="brand" \/>/u, '预览头入口沿用 Desk One 图标')
    assert.match(action, /aria-label=\{t\('review\.entryLabel'\)\}/u, '预览头按钮的无障碍名称与 tooltip 共用同一文案')
    assert.match(action, /const label = failed \?\? t\('review\.entryLabel'\)/u, '预览头 tooltip 文案来自字典')
  })

})
