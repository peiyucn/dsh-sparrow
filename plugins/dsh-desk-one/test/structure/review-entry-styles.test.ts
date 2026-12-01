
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

  it('主键与下拉箭头必须是两个按钮，菜单里不再重复当前会话', async () => {
    const action = await read(ACTION)
    assert.match(action, /className="dsh-desk-review-tool"/u, '主键用主工具类')
    assert.match(action, /dsh-desk-review-tool-arrow/u, '箭头用次要揭示类')
    assert.match(action, /aria-haspopup="menu"/u, '箭头必须声明弹出菜单')
    assert.doesNotMatch(action, /id: 'current'/u, '菜单里不得再出现当前会话项')
    assert.match(action, /onClick=\{\(\) => \{ open\('current'\) \}\}/u, '主键直接在当前会话批注')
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
