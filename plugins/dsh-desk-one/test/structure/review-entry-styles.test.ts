
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { REVIEW_CSS } from '../../lib/client/notebook/review-styles.js'
import { read } from './helpers.ts'

const ACTION = 'src/client/notebook/DocReviewAction.tsx'
const BAR = 'src/client/notebook/review/components/ReviewSubmitBar.tsx'

describe('审阅入口样式隔离', () => {
  it('文档头部入口与栏底工具条不得共用样式类名', async () => {
    const action = await read(ACTION)
    const bar = await read(BAR)
    const entryClasses = new Set([...action.matchAll(/dsh-desk-review-[a-z-]+/gu)].map(match => match[0]))
    const barClasses = new Set([...bar.matchAll(/dsh-desk-review-[a-z-]+/gu)].map(match => match[0]))
    const shared = [...entryClasses].filter(name => barClasses.has(name))
    assert.deepEqual(shared, [], '头部入口与栏底工具条共用了类名，后定义的规则会覆盖前一组')
  })

  it('头部入口的样式只能出现在栏底工具条之前，不得被后置规则覆盖', async () => {
    const action = await read(ACTION)
    const barStart = REVIEW_CSS.indexOf('.dsh-desk-review-bar {')
    assert.ok(barStart > 0, '样式表应包含栏底工具条')
    const classes = [...new Set([...action.matchAll(/dsh-desk-review-[a-z-]+/gu)].map(match => match[0]))]
    assert.ok(classes.length > 0, '头部入口必须有样式类名')
    for (const name of classes) {
      const lastIndex = REVIEW_CSS.lastIndexOf(`.${name} `)
      assert.ok(lastIndex >= 0, `${name} 在样式表里没有定义`)
      assert.ok(lastIndex < barStart, `${name} 在栏底工具条之后又被定义，说明两组样式仍混在同一命名空间`)
    }
  })

  it('头部入口必须收敛为一个纯下拉按钮，菜单只保留批注与编辑', async () => {
    const action = await read(ACTION)
    assert.match(action, /className="dsh-desk-review-tool dsh-desk-review-tool-arrow"/u, '入口必须是一个组合样式的下拉按钮')
    assert.doesNotMatch(action, /dsh-desk-review-tool-split/u, '不再保留分体主键与箭头')
    assert.doesNotMatch(action, /role="group"/u, '不再保留包住两个按钮的分组')
    assert.match(action, /aria-haspopup="menu"/u, '入口必须声明弹出菜单')
    assert.doesNotMatch(action, /id: 'current'/u, '菜单里不得再出现当前会话项')
    assert.doesNotMatch(action, /id: 'new'/u, '菜单里不得再出现新会话批注项')
    assert.match(action, /id: 'annotate'/u, '菜单需要批注项')
    assert.match(action, /id: 'edit'/u, '菜单需要编辑项')
    assert.doesNotMatch(action, /review\.newSession/u, '入口不再提供在新会话批注')
    assert.doesNotMatch(action, /mode: 'new'/u, '批注入口不得强制新建会话')
    assert.match(action, /review\.open\(\{ path: relativePath, fileId: file\.id, workspaceId: workspace\.workspaceId \}\)/u, '批注复用默认 reuse 语义')
  })

  it('头部入口的类名不得是栏底胶囊类名的后缀', async () => {
    const action = await read(ACTION)
    const entryClasses = [...new Set([...action.matchAll(/dsh-desk-review-(?:entry|split)[a-z-]*/gu)].map(match => match[0]))]
    assert.ok(entryClasses.length > 0, '头部入口必须有样式类名')
    for (const name of entryClasses) {
      assert.doesNotMatch(name, /-split(?:-|$)/u, `头部入口类名 ${name} 落在栏底胶囊命名空间里`)
    }
  })
})
