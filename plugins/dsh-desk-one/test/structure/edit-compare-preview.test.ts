import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'
import { FILE_EDIT_CSS } from '../../lib/client/file-edit/styles.js'


describe('编辑模式对照实时预览接线', () => {
  it('工具栏有「对照」开关，默认关闭、记住选择，只影响编辑档的预览分栏', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const i18n = await read('src/client/i18n/editor.ts')
    const types = await read('src/client/file-edit/revision-types.ts')
    assert.match(tab, /const \[compare, setCompare\] = useState\(\(\) => readEditCompare\(\)\)/u)
    assert.match(tab, /useEffect\(\(\) => \{\s*writeEditCompare\(compare\)\s*\}, \[compare\]\)/u)
    assert.match(tab, /aria-pressed=\{compare\}/u)
    assert.match(tab, /IconCompareSplitOutlineRegular/u)
    assert.match(tab, /t\('edit\.compare'\)/u)
    assert.match(tab, /t\('edit\.comparePreview'\)/u)
    assert.match(types, /dsh-desk-one\.edit-compare\.v1/u)
    assert.match(i18n, /'edit\.compare': '对照'/u)
    assert.match(i18n, /'edit\.compare': 'Split'/u)
    assert.match(i18n, /'edit\.comparePreview': '对照预览'/u)
    assert.match(i18n, /'edit\.comparePreview': 'Split preview'/u)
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

  it('对照只对 Markdown 文件开放，.txt 隐藏按钮且不渲染预览', async () => {
    const tab = await read('src/client/file-edit/FileEditTab.tsx')
    const preview = await read('src/client/file-edit/preview.ts')
    assert.match(preview, /export function isMarkdownPath\(path: string\): boolean/u)
    assert.match(preview, /isMarkdownPath\(path\)/u)
    assert.match(tab, /const compareAvailable = isMarkdownPath\(state\.absolutePath \|\| targetPath \|\| ''\)/u)
    assert.match(tab, /const showCompare = compare && compareAvailable/u)
    assert.match(tab, /\{compareAvailable\s*\?\s*\(\s*<Tooltip label=\{t\('edit\.comparePreview'\)\}/u)
    assert.match(tab, /\{showCompare\s*\?\s*\(\s*<EditMarkdownPreview/u)
    assert.match(tab, /if \(!showCompare \|\| view !== 'edit' \|\| state\.phase !== 'ready'\) return/u)
  })

  it('对照分栏样式与其他玻璃互不依赖：编辑壳与预览并排、预览可滚动并沿用文档字号', async () => {
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-body\[data-compare='true'\] \{[^}]*flex-direction: row[^}]*gap: 8px/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-preview \{[^}]*overflow-y: auto[^}]*border: 0\.5px solid[^}]*font-size: var\(--dsh-content-font-size, 14px\)/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-preview-frontmatter \{[^}]*border: 0\.5px solid/u)
    assert.match(FILE_EDIT_CSS, /\.dsh-desk-edit-act-compare\[aria-pressed='true'\] \{[^}]*color: var\(--dsw-alias-state-business-primary/u)
  })
})
