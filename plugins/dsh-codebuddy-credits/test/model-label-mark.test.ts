import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { CCB_CLASS, buildModelLabelCss } from '../lib/client/styles.js'
import { showsProviderMark } from '../lib/client/provider-mark.js'


const SOURCE = new URL('../src/client/CodeBuddyModelLabel.tsx', import.meta.url)
const source = await readFile(SOURCE, 'utf8')
const css = buildModelLabelCss()

describe('输入框下的 CodeBuddy 模型标识', () => {
  it('只在 CodeBuddy provider 的触发器位置显示图标', () => {
    assert.equal(showsProviderMark('codebuddy-credits', 'trigger'), true)
    assert.equal(showsProviderMark('codebuddy-credits', 'menu'), false)
    assert.equal(showsProviderMark('codebuddy-credits', 'option'), false)
    assert.equal(showsProviderMark('deepseek-official', 'trigger'), false)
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

  it('图标不可压缩，样式类名稳定', () => {
    assert.equal(CCB_CLASS.modelLabelMark, 'ccb-model-label-mark')
    assert.match(css, /\.ccb-model-label-mark \{[^}]*flex: none/u, '图标不得被挤压')
    assert.match(css, /\.ccb-model-label-mark \{[^}]*display: inline-flex/u)
  })
})
