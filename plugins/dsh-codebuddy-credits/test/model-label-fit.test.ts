import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { CCB_CLASS, buildModelLabelCss } from '../lib/client/styles.js'


const css = buildModelLabelCss()

describe('模型标签在窄模型菜单里能完整显示', () => {
  it('外层限宽、名称可收缩省略、角标不被压缩', () => {
    assert.equal(CCB_CLASS.modelLabelBadge, 'ccb-model-label-badge')
    assert.match(css, /\.ccb-model-label \{[^}]*max-width: 100%/u, '模型标签外层必须限宽在父容器内')
    assert.match(css, /\.ccb-model-labelName \{[^}]*flex: 1 1 auto/u, '模型名称必须可收缩才能让出位置给角标')
    assert.match(css, /\.ccb-model-label-badge \{[^}]*flex: none/u, '官方目录角标必须不可压缩')
  })

  it('CodeBuddyModelLabel 给目录角标的 Tag 挂上不可压缩类', async () => {
    const source = await readFile(new URL('../src/client/CodeBuddyModelLabel.tsx', import.meta.url), 'utf8')
    assert.match(source, /className=\{CCB_CLASS\.modelLabelBadge\}/u)
  })
})
