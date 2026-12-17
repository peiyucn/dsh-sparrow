import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { CCB_CLASS, buildModelLabelCss } from '../lib/client/styles.js'
import { showsProviderMark } from '../lib/client/provider-mark.js'


const SOURCE = new URL('../src/client/CodeBuddyModelLabel.tsx', import.meta.url)
const source = await readFile(SOURCE, 'utf8')
const css = buildModelLabelCss()

describe('CodeBuddy 模型标识与事实（触发器与模型列表）', () => {
  it('CodeBuddy provider 的 trigger / menu / option 都显示图标', () => {
    assert.equal(showsProviderMark('codebuddy-credits'), true)
    assert.equal(showsProviderMark('deepseek-official'), false)
  })

  it('模型标签在名称前渲染 CodeBuddyMark（触发器、根菜单当前值与选项行）', () => {
    assert.match(source, /import \{ CodeBuddyMark \} from '\.\/CodeBuddyMark\.js'/u)
    assert.match(source, /const showProviderMark = showsProviderMark\(providerId\)/u)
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
    assert.match(css, /\.ccb-model-label-trigger \{[^}]*vertical-align: top/u, '触发器不得因 baseline 错位 1px')
    assert.match(css, /\.ccb-model-labelFacts-trigger \{[^}]*display: inline-flex/u)
    assert.match(css, /\.ccb-model-labelFacts-trigger \.ccb-fact-tag \{[^}]*padding: 0 5px/u)
    assert.match(css, /\.ccb-model-labelFacts-trigger \.ccb-fact-tag \{[^}]*white-space: nowrap/u)
  })
})
