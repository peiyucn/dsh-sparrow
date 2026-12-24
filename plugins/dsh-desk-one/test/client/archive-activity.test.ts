import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { archiveActivityKindsText, parseArchiveActivity } from '../../lib/archive-activity.js'
import { archiveActivityLines } from '../../lib/client/sessions/archiveActivity.js'
import { zh } from '../../lib/client/i18n/sessions.js'

const translate = (key: string, params: Record<string, unknown> = {}): string => {
  const table: Record<string, string> = zh
  const template = table[key]
  assert.notEqual(template, undefined, `缺少文案键 ${key}`)
  return template.replace(/\{(\w+)\}/gu, (_, name: string) => String(params[name] ?? ''))
}

describe('归档活动：解析、摘要与确认列表', () => {
  it('只保留结构合法的种类与条目，未知种类和可序列化字段不丢失', () => {
    const parsed = parseArchiveActivity([
      null,
      { kind: '' },
      { kind: '   ' },
      { kind: 7 },
      { kind: 'turn', items: 'not-array', extra: 'ignored' },
      {
        kind: 'job',
        items: [
          null,
          { id: 3 },
          { id: 'job-1', label: 7 },
          { id: 'job-2', label: '构建' },
          { id: 'job-3', label: undefined, extra: true },
        ],
      },
      { kind: 'future-kind', items: [{ id: 'x', label: '新类型' }] },
    ])
    assert.deepEqual(parsed, [
      { kind: 'turn' },
      { kind: 'job', items: [{ id: 'job-1' }, { id: 'job-2', label: '构建' }, { id: 'job-3' }] },
      { kind: 'future-kind', items: [{ id: 'x', label: '新类型' }] },
    ])
    assert.equal(parseArchiveActivity({ kind: 'turn' }).length, 0)
    assert.equal(archiveActivityKindsText(parsed), 'turn、job、future-kind')
  })

  it('确认列表按种类生成文案，标签优先并回退 id，未知种类也可读', () => {
    const lines = archiveActivityLines(translate as never, [
      { kind: 'turn' },
      { kind: 'subagent', items: [{ id: 'sub-1', label: '调研' }, { id: 'sub-2', label: '   ' }] },
      { kind: 'job', items: [{ id: 'job-1', label: '构建' }] },
      { kind: 'schedule', items: [{ id: 'sch-1' }, { id: 'sch-2', label: '周报' }] },
      { kind: 'future-kind', items: [{ id: 'x', label: '部署' }] },
      { kind: 'mystery' },
    ])
    assert.deepEqual(lines, [
      '正在进行的回合',
      '运行中的子智能体（2）：调研、sub-2',
      '后台任务（1）：构建',
      '定时任务（2）：sch-1、周报',
      '其他活动（future-kind）：部署',
      '其他活动（mystery，0 项）',
    ])
    assert.deepEqual(archiveActivityLines(translate as never, []), [])
  })
})
