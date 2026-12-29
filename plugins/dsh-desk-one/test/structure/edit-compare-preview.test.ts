import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'
import { FILE_EDIT_CSS } from '../../lib/client/file-edit/styles.js'


describe('编辑模式对照实时预览接线', () => {
  it('「对照预览」是编辑分段下拉里的对勾选项，默认关闭、记住选择，只影响编辑档的预览分栏', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const i18n = await read('src/client/i18n/editor.ts')
    const types = await read('src/client/file-edit/revision-types.ts')
    assert.match(tab, /const \[compare, setCompare\] = useState\(\(\) => readEditCompare\(\)\)/u)
    assert.match(tab, /const \[viewMenuOpen, setViewMenuOpen\] = useState\(false\)/u)
    assert.match(tab, /useEffect\(\(\) => \{\s*writeEditCompare\(compare\)\s*\}, \[compare\]\)/u)
    assert.match(tab, /<Menu[\s\S]*?open=\{viewMenuOpen\}[\s\S]*?align="end"[\s\S]*?portal/u)
    assert.match(tab, /items=\{\[\{\s*id: 'compare',\s*label: t\('edit\.comparePreview'\),\s*icon: <IconCompareSplitOutlineRegular \/>,?\s*\}\]/u)
    assert.match(tab, /selectedIds=\{compare \? \['compare'\] : \[\]\}/u)
    assert.match(tab, /onSelect=\{\(\) => \{\s*setCompare\(enabled => !enabled\)\s*setViewMenuOpen\(false\)/u)
    assert.match(tab, /aria-haspopup="menu"/u)
    assert.match(tab, /aria-expanded=\{viewMenuOpen\}/u)
    assert.match(tab, /className="dsh-desk-edit-mode-menu"/u)
    assert.match(tab, /aria-label=\{t\('edit\.viewOptions'\)\}/u)
    assert.match(tab, /t\('edit\.comparePreview'\)/u)
    assert.doesNotMatch(tab, /dsh-desk-edit-act-compare|aria-pressed=\{compare\}/u, '不再保留独立的「对照」按钮')
    const modeIndex = tab.indexOf('<SegmentedControl<RevisionViewMode>')
    const menuIndex = tab.indexOf('className="dsh-desk-edit-mode-menu"')
    const actionsIndex = tab.indexOf('<div className="dsh-desk-edit-actions">')
    assert.ok(modeIndex > 0 && menuIndex > modeIndex && actionsIndex > menuIndex,
      '对着编辑分段的下拉应挂在模式切换内，位于右侧还原 / 保存操作组之前')
    assert.match(types, /dsh-desk-one\.edit-compare\.v1/u)
    assert.match(i18n, /'edit\.comparePreview': '对照预览'/u)
    assert.match(i18n, /'edit\.comparePreview': 'Split preview'/u)
    assert.match(i18n, /'edit\.viewOptions': '编辑视图选项'/u)
    assert.match(i18n, /'edit\.viewOptions': 'Edit view options'/u)
    assert.doesNotMatch(i18n, /'edit\.compare':/u)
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
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-modecluster\[data-view='edit'\] \.dsh-desk-edit-modes \{[^}]*flex-basis: 168px/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-modecluster\[data-view='edit'\] \.dsh-desk-edit-modes \[role='tab'\]\[aria-selected='true'\] \{[^}]*padding-right: 18px/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-mode-menu \{[^}]*position: absolute[^}]*right: 2px/u)
  })
})
