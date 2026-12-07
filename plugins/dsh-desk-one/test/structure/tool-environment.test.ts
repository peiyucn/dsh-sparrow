

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { registerNotebookTools } from '../../lib/host/notebook/tools.js'
import { registerDeskTools } from '../../lib/host/notes/tools.js'
import { registerScheduleTools } from '../../lib/host/schedule/tools.js'
import { registerGroupTools } from '../../lib/host/tasks/group-tools.js'
import { registerTaskTools } from '../../lib/host/tasks/tools.js'
import { collectTools } from './helpers.ts'

type ToolRegistration = (ctx: unknown, dependency: unknown) => void

const REGISTRATIONS: ReadonlyArray<readonly [string, ToolRegistration]> = [
  ['便签', registerDeskTools],
  ['任务', registerTaskTools],
  ['任务分组', registerGroupTools],
  ['日程', registerScheduleTools],
  ['笔记', registerNotebookTools],
]

describe('agent 工具执行环境声明', () => {
  for (const [feature, registration] of REGISTRATIONS) {
    it(`${feature}工具全部声明 environment: 'independent'`, () => {
      const tools = collectTools(registration, {})
      assert.ok(tools.length > 0, `${feature} 没有注册任何工具，守护测试失效`)
      for (const tool of tools) {
        assert.equal((tool as { environment?: unknown }).environment, 'independent', `${tool.name} 缺少 environment: 'independent'`)
      }
    })
  }
})
