import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'
import { FILE_EDIT_CSS } from '../../lib/client/file-edit/styles.js'


describe('编辑模式对照实时预览接线', () => {
  it('「对照」是内嵌在编辑分段里的对勾选项，默认关闭、记住选择，只影响编辑档的预览分栏', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const i18n = await read('src/client/i18n/editor.ts')
    const types = await read('src/client/file-edit/revision-types.ts')
    assert.match(tab, /const \[compare, setCompare\] = useState\(\(\) => readEditCompare\(\)\)/u)
    assert.match(tab, /useEffect\(\(\) => \{\s*writeEditCompare\(compare\)\s*\}, \[compare\]\)/u)
    assert.match(tab, /role="checkbox"/u)
    assert.match(tab, /aria-checked=\{compare\}/u)
    assert.match(tab, /aria-label=\{t\('edit\.comparePreview'\)\}/u)
    assert.match(tab, /className="dsh-desk-edit-compare-check"/u)
    assert.match(tab, /className="dsh-desk-edit-compare-box" aria-hidden="true">\s*\{compare \? <IconCheckOutlineRegular size=\{10\} \/> : null\}/u)
    assert.match(tab, /onClick=\{\(\) => \{ setCompare\(enabled => !enabled\) \}\}/u)
    assert.match(tab, /t\('edit\.comparePreview'\)/u)
    assert.match(tab, /t\('edit\.compare'\)/u)
    assert.doesNotMatch(tab, /<Menu|dsh-desk-edit-mode-menu|dsh-desk-edit-act-compare|aria-pressed=\{compare\}|viewMenuOpen/u,
      '不保留下拉菜单或独立的「对照」按钮，对勾直接内嵌在编辑分段里')
    const modeIndex = tab.indexOf('<SegmentedControl<RevisionViewMode>')
    const checkIndex = tab.indexOf('className="dsh-desk-edit-compare-check"')
    const actionsIndex = tab.indexOf('<div className="dsh-desk-edit-actions">')
    assert.ok(modeIndex > 0 && checkIndex > modeIndex && actionsIndex > checkIndex,
      '内嵌对勾选项应挂在编辑分段所在的模式切换容器内，位于右侧还原 / 保存操作组之前')
    assert.match(types, /dsh-desk-one\.edit-compare\.v1/u)
    assert.match(i18n, /'edit\.compare': '对照'/u)
    assert.match(i18n, /'edit\.compare': 'Split'/u)
    assert.match(i18n, /'edit\.comparePreview': '对照预览'/u)
    assert.match(i18n, /'edit\.comparePreview': 'Split preview'/u)
    assert.doesNotMatch(i18n, /'edit\.viewOptions':/u)
    assert.match(i18n, /'edit\.previewLabel': '实时预览'/u)
    assert.match(i18n, /'edit\.previewLabel': 'Live preview'/u)
  })

  it('预览直接渲染编辑区当前草稿（deferred 防打字卡顿），不依赖保存', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const preview = await read('src/client/file-edit/MarkdownPreview.tsx')
    assert.match(tab, /const previewText = useDeferredValue\(state\.text\)/u)
    assert.match(tab, /data-compare=\{compare \? 'true' : undefined\}/u)
    assert.match(tab, /<EditMarkdownPreview[\s\S]*?text=\{previewText\}[\s\S]*?absolutePath=\{state\.absolutePath\}/u)
    assert.match(preview, /previewDocument\(text, absolutePath\)/u)
    assert.match(preview, /noteImageUrl\(document\.baseURI, absolutePath, value\)/u)
    assert.match(preview, /<MarkdownText[^>]*pathImages=\{pathImages\}[^>]*omitHtml/u)
    assert.doesNotMatch(tab, /edit\.saveBeforePreview|savedText.*MarkdownPreview/u)
  })

  it('编辑区与预览区双向同步滚动并带程序滚动回声防护', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    assert.match(tab, /onScroll=\{gutterScrollHandler\}/u, '原有行号栏滚动不丢')
    assert.match(tab, /addEventListener\('scroll', onScroll, \{ passive: true \}\)/u)
    assert.match(tab, /scrollTopForProgress\(\s*scrollProgress\(editor\.scrollTop, editor\.scrollHeight, editor\.clientHeight\)/u)
    assert.match(tab, /const handlePreviewScroll = useCallback/u)
    assert.match(tab, /scrollTopForProgress\(\s*scrollProgress\(preview\.scrollTop, preview\.scrollHeight, preview\.clientHeight\)/u)
    assert.match(tab, /scrollEchoRef\.current = \{ side: 'preview', top: next \}/u)
    assert.match(tab, /scrollEchoRef\.current = \{ side: 'editor', top: next \}/u)
    assert.match(tab, /onScroll=\{handlePreviewScroll\}/u)
    assert.match(tab, /syncEditorToPreview\(\)/u)
  })

  it('对照分栏样式与其他玻璃互不依赖：编辑壳与预览并排、预览可滚动并沿用文档字号', async () => {
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-body\[data-compare='true'\] \{[^}]*flex-direction: row[^}]*gap: 8px/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-preview \{[^}]*overflow-y: auto[^}]*border: 0\.5px solid[^}]*font-size: var\(--dsh-content-font-size, 14px\)/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-preview-frontmatter \{[^}]*border: 0\.5px solid/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-modecluster \{[^}]*position: relative[^}]*display: flex/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-modecluster\[data-view='edit'\] \.dsh-desk-edit-modes \{[^}]*flex-basis: 204px[^}]*grid-template-columns: 76px 1fr/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-modecluster\[data-view='edit'\] \.dsh-desk-edit-modes > span\[aria-hidden='true'\]:first-child \{[^}]*transform: translateX\(calc\(76px \+ 2px\)\)/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-modecluster\[data-view='edit'\] \.dsh-desk-edit-modes \[role='tab'\]\[aria-selected='true'\] \{[^}]*padding-right: 56px/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-compare-check \{[^}]*position: absolute[^}]*right: 3px[^}]*z-index: 2/u,
      '对勾选项必须压在官方分段按钮（z-index 1）之上，否则点击会被「编辑」tab 吃掉')
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-compare-box \{[^}]*width: 12px[^}]*border: 1px solid currentColor/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-compare-check\[aria-checked='true'\] \.dsh-desk-edit-compare-box \{[^}]*background: var\(--dsw-alias-state-business-primary/u)
  })
})
