import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { CCB_CLASS, buildModelLabelCss } from '../lib/client/styles.js'
import { showsProviderMark } from '../lib/client/provider-mark.js'


const SOURCE = new URL('../src/client/CodeBuddyModelLabel.tsx', import.meta.url)
const source = await readFile(SOURCE, 'utf8')
const css = buildModelLabelCss()

describe('输入框下的 CodeBuddy 模型标识与事实', () => {
  it('只在 CodeBuddy provider 的触发器位置显示图标', () => {
    assert.equal(showsProviderMark('codebuddy-credits', 'trigger'), true)
    assert.equal(showsProviderMark('codebuddy-credits', 'menu'), false)
    assert.equal(showsProviderMark('codebuddy-credits', 'option'), false)
    assert.equal(showsProviderMark('deepseek-official', 'trigger'), false)
  })

  it('CodeBuddyMark 使用与额度卡一致的彩色渐变方标，渐变 id 按实例唯一', async () => {
    const mark = await readFile(new URL('../src/client/CodeBuddyMark.tsx', import.meta.url), 'utf8')
    assert.match(mark, /import \{ useId \} from 'react'/u)
    assert.match(mark, /useId\(\)\.replace\(/u, '渐变 id 必须包含 useId 生成的作用域')
    assert.match(mark, /<radialGradient/u)
    assert.match(mark, /gradientTransform="matrix\(-9\.00009 -16 16 -9\.00009 21 24\.5\)"/u)
    assert.match(mark, /<stop stopColor="#2EA99D" \/>/u)
    assert.match(mark, /<stop offset="1" stopColor="#6C4DFF" \/>/u)
    assert.match(mark, /fill=\{`url\(#\$\{gradientId\}\)`\}/u, '方块底色必须引用实例自己的渐变')
    const indicator = await readFile(new URL('../src/client/CodeBuddyCreditsIndicator.tsx', import.meta.url), 'utf8')
    const square = /const MARK_SQUARE_SVG = '([^']+)'/u.exec(indicator)?.[1] ?? ''
    assert.ok(square.includes('#2EA99D') && square.includes('#6C4DFF'), '额度卡方标也必须是同一组品牌渐变')
    assert.ok(!/fill="currentColor"/u.test(mark), '模型图标不得再是单色 currentColor')
  })

  it('触发器标签在模型名前渲染 CodeBuddyMark', () => {
    assert.match(source, /import \{ CodeBuddyMark \} from '\.\/CodeBuddyMark\.js'/u)
    assert.match(source, /showsProviderMark\(providerId, props\.placement \?\? 'menu'\)/u)
    assert.match(source, /className=\{CCB_CLASS\.modelLabelMark\}/u)
    assert.match(source, /<CodeBuddyMark size=\{14\} \/>/u)
    const markAt = source.indexOf('CCB_CLASS.modelLabelMark')
    const nameAt = source.indexOf('CCB_CLASS.modelLabelName')
    assert.ok(markAt >= 0 && nameAt > markAt, '图标必须在模型名称之前渲染')
  })

  it('触发器也显示倍率与上下文，非触发器不套触发器布局', () => {
    assert.match(source, /const isTrigger = props\.placement === 'trigger'/u)
    assert.match(source, /const facts = providerId === PROVIDER_ID\s*\n\s*\? modelFactsParts\(factsByModel\.get\(modelId\)\)/u)
    assert.match(source, /!isTrigger && hasFacts \? CCB_CLASS\.modelLabelWide/u)
    assert.match(source, /isTrigger && hasFacts \? CCB_CLASS\.modelLabelTrigger/u)
    assert.match(source, /isTrigger \? `\$\{CCB_CLASS\.modelLabelFacts\} \$\{CCB_CLASS\.modelLabelFactsTrigger\}` : CCB_CLASS\.modelLabelFacts/u)
    assert.match(source, /<Tag tone="info" className=\{`\$\{CCB_CLASS\.factTag\} \$\{CCB_CLASS\.factCredits\}`\}>\{facts\.credits\}<\/Tag>/u)
    assert.match(source, /<Tag tone="neutral" className=\{`\$\{CCB_CLASS\.factTag\} \$\{CCB_CLASS\.factCapacity\}`\}>\{facts\.capacity\}<\/Tag>/u)
    assert.ok(source.indexOf('CCB_CLASS.modelLabelName') < source.indexOf('CCB_CLASS.modelLabelFacts'), '事实应显示在模型名之后')
  })

  it('图标不可压缩，触发器事实紧凑且不换行', () => {
    assert.equal(CCB_CLASS.modelLabelMark, 'ccb-model-label-mark')
    assert.equal(CCB_CLASS.modelLabelTrigger, 'ccb-model-label-trigger')
    assert.equal(CCB_CLASS.modelLabelFactsTrigger, 'ccb-model-labelFacts-trigger')
    assert.match(css, /\.ccb-model-label-mark \{[^}]*flex: none/u, '图标不得被挤压')
    assert.match(css, /\.ccb-model-label-mark \{[^}]*display: inline-flex/u)
    assert.match(css, /\.ccb-model-label-trigger \{[^}]*gap: 4px/u, '触发器更紧凑')
    assert.match(css, /\.ccb-model-labelFacts-trigger \{[^}]*display: inline-flex/u)
    assert.match(css, /\.ccb-model-labelFacts-trigger \.ccb-fact-tag \{[^}]*padding: 0 5px/u)
    assert.match(css, /\.ccb-model-labelFacts-trigger \.ccb-fact-tag \{[^}]*white-space: nowrap/u)
  })
})
