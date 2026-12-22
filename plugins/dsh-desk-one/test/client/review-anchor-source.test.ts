import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  annotateRenderedOccurrences, chooseRemappedOccurrence, findSourceQuoteCandidates, lineRangeForOccurrence,
  makeTextAnchor, normalizeSourceForSearch, renderedQuoteOccurrences,
} from '../../lib/client/notebook/review/anchor-source.js'


const withLines = (lines: readonly string[]): string => lines.join('\n')


describe('源码行号与渲染文本的对应', () => {
  it('去掉标题、列表、强调、行内代码和链接标记后仍保留真实行号', () => {
    const source = withLines([
      '# 标题',
      '',
      '2. 每条格式：`你的批注：✏️`。你可以只批注 `你的批注：✏️` 那一行，见[说明](https://example.test/x)。',
      '- **你的批注**：✏️',
      '',
      '普通段落里的 你的批注：✏️ 结束。',
    ])
    const candidates = findSourceQuoteCandidates(source, '你的批注：✏️')
    assert.deepEqual(candidates.map(candidate => candidate.startLine), [3, 3, 4, 6])
    assert.match(candidates[1]?.before ?? '', /你可以只批注 $/u)
    assert.match(candidates[1]?.after ?? '', /^ 那一行/u)
  })

  it('多行引用记录起止行号，围栏代码块内不解析 Markdown 标记', () => {
    const source = withLines([
      '开头',
      '',
      '```ts',
      'const a = 1',
      'const b = 2',
      '```',
      '',
      '落款 **目标** 句。',
    ])
    const candidates = findSourceQuoteCandidates(source, 'const a = 1 const b = 2')
    assert.deepEqual(candidates.map(candidate => [candidate.startLine, candidate.endLine]), [[4, 5]])
    const footer = findSourceQuoteCandidates(source, '落款 目标 句。')
    assert.deepEqual(footer.map(candidate => [candidate.startLine, candidate.endLine]), [[8, 8]])
  })

  it('源码与渲染文本中的重复引用按出现次序配对，行号一一对应', () => {
    const source = withLines([
      '第一段：`重复` 开头。',
      '',
      '第二段：**重复** 结尾。',
    ])
    const haystack = '第一段：重复 开头。 第二段：重复 结尾。'
    const rendered = renderedQuoteOccurrences(haystack, '重复')
    assert.equal(rendered.length, 2)
    const annotated = annotateRenderedOccurrences(rendered, findSourceQuoteCandidates(source, '重复'))
    assert.deepEqual(annotated.map(item => item.startLine), [1, 3])
    assert.deepEqual(
      annotated.map(item => lineRangeForOccurrence(haystack, source, '重复', item)?.startLine),
      [1, 3],
    )
  })

  it('行号配不准时宁可不填，不把同一行号套给多处不同引用', () => {
    const source = '唯一一次：`引用`。'
    const rendered = renderedQuoteOccurrences('引用 和 再次 引用', '引用')
    assert.equal(rendered.length, 2)
    const annotated = annotateRenderedOccurrences(rendered, findSourceQuoteCandidates(source, '引用'))
    assert.deepEqual(annotated.map(item => item.startLine), [undefined, undefined])
  })
})


describe('文档改动后的多信号重映射', () => {
  const original = withLines([
    '# 标题',
    '',
    '2. 每条格式：`你的批注：✏️`。你可以只批注 `你的批注：✏️` 那一行。',
    '- **你的批注**：✏️',
    '',
    '普通段落里的 你的批注：✏️ 结束。',
  ])
  const originalHaystack = '标题 每条格式：你的批注：✏️。你可以只批注 你的批注：✏️ 那一行。 你的批注：✏️ 普通段落里的 你的批注：✏️ 结束。'
  const originalCandidates = annotateRenderedOccurrences(
    renderedQuoteOccurrences(originalHaystack, '你的批注：✏️'),
    findSourceQuoteCandidates(original, '你的批注：✏️'),
  )
  const storedSecond = {
    before: originalCandidates[1]?.before,
    after: originalCandidates[1]?.after,
    startLine: originalCandidates[1]?.startLine,
  }

  it('在正文前插入若干行、其他位置也改动后，重复引用仍按上下文选回原处', () => {
    const edited = withLines([
      'AI 新增的第一行',
      'AI 新增的第二行',
      '',
      ...original.split('\n').map(line => line === '普通段落里的 你的批注：✏️ 结束。' ? '改过的普通段落。' : line),
      '',
      '尾部补充。',
    ])
    const editedHaystack = `AI 新增的第一行 AI 新增的第二行 标题 每条格式：你的批注：✏️。你可以只批注 你的批注：✏️ 那一行。 你的批注：✏️ 改过的普通段落。 尾部补充。`
    const candidates = annotateRenderedOccurrences(
      renderedQuoteOccurrences(editedHaystack, '你的批注：✏️'),
      findSourceQuoteCandidates(edited, '你的批注：✏️'),
    )
    const chosen = chooseRemappedOccurrence(candidates, storedSecond)
    assert.equal(chosen, 1)
    assert.equal(candidates[chosen]?.startLine, 6)
    assert.equal(candidates[chosen]?.start, originalCandidates[1]!.start + 'AI 新增的第一行 AI 新增的第二行 '.length)
    assert.equal(candidates[chosen]?.before.endsWith(storedSecond.before ?? ''), true)
    assert.equal(candidates[chosen]?.after.startsWith(' 那一行。 你的批注：✏️ '), true)
  })

  it('上下文被改掉但引用仍重复时，只接受唯一吻合的原始行号', () => {
    const candidates = renderedQuoteOccurrences('完全不同 引用 甲 另一个 引用 乙', '引用')
      .map((candidate, index) => ({ ...candidate, startLine: index === 0 ? 1 : 3, endLine: index === 0 ? 1 : 3 }))
    assert.equal(chooseRemappedOccurrence(candidates, { before: '旧的前文', after: '旧的后续', startLine: 2 }), null)
    assert.equal(chooseRemappedOccurrence(candidates, { before: '旧的前文', after: '旧的后续', startLine: 9 }), null)
    assert.equal(chooseRemappedOccurrence(candidates, { before: '旧的前文', after: '旧的后续', startLine: 1 }), 0)
  })

  it('引用被改掉后没有候选，不猜位置', () => {
    assert.equal(chooseRemappedOccurrence(renderedQuoteOccurrences('原文已完全换写', '你的批注：✏️'), storedSecond), null)
  })

  it('没有上下文和行号的旧锚点遇到重复引用时保持未定位，不跳回第一处', () => {
    const candidates = renderedQuoteOccurrences(originalHaystack, '你的批注：✏️')
    assert.equal(candidates.length, 4)
    assert.equal(chooseRemappedOccurrence(candidates, {}), null)
    assert.equal(chooseRemappedOccurrence(originalCandidates, { startLine: 4 }), 2)
  })

  it('上下文完全一样时用保存的行号打破平局，仍平局则不猜', () => {
    const base = { before: '相同上下文 ', after: ' 相同后文', start: 0, end: 2 }
    const candidates = [
      { ...base, occurrence: 0, start: 10, end: 12, startLine: 10 },
      { ...base, occurrence: 1, start: 30, end: 32, startLine: 20 },
    ]
    assert.equal(chooseRemappedOccurrence(candidates, { before: base.before, after: base.after, startLine: 10 }), 0)
    assert.equal(chooseRemappedOccurrence(candidates, { before: base.before, after: base.after, startLine: 15 }), null)
  })

  it('全文只剩一处同文引用时可直接重映射，并写回新的行号与上下文', () => {
    const candidates = annotateRenderedOccurrences(
      renderedQuoteOccurrences('标题 只有一处 你的批注：✏️ 的正文', '你的批注：✏️'),
      findSourceQuoteCandidates('标题\n\n只有一处 **你的批注**：✏️ 的正文', '你的批注：✏️'),
    )
    assert.equal(chooseRemappedOccurrence(candidates, storedSecond), 0)
    const anchor = makeTextAnchor({
      start: candidates[0]!.start,
      end: candidates[0]!.end,
      documentHash: 'doc-v2',
      occurrence: candidates[0],
      lines: { startLine: candidates[0]!.startLine ?? 3, endLine: candidates[0]!.endLine ?? 3 },
    })
    assert.equal(anchor.before, candidates[0]?.before)
    assert.equal(anchor.after, candidates[0]?.after)
    assert.equal(anchor.startLine, 3)
    assert.equal(anchor.endLine, 3)
    assert.equal(anchor.documentHash, 'doc-v2')
  })

  it('规范化源码搜索文本时合并空白，并保持行号索引长度一致', () => {
    const normalized = normalizeSourceForSearch('a   b\n\nc')
    assert.equal(normalized.text, 'a b c')
    assert.equal(normalized.lineAt.length, normalized.text.length)
    assert.deepEqual(Array.from(normalized.lineAt), [1, 1, 1, 3, 3])
  })

  it('去掉 HTML 标签直到稳定，嵌套尖括号不会重新组合成标签', () => {
    const normalized = normalizeSourceForSearch('<<script>script> 安全 <b>正文</b> <scr<script>ipt>')
    assert.equal(normalized.text, '安全 正文 ipt>')
    assert.doesNotMatch(normalized.text, /<\/?[A-Za-z][^>]*>/u)
  })
})
