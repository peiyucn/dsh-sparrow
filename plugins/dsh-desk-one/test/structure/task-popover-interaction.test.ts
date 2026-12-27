import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'

describe('任务卡浮层指针事件隔离', () => {
  it('会话活动浮层阻止 pointerdown 冒泡到任务卡拖拽', async () => {
    const source = await read('src/client/tasks/components/SessionActivityPopover.tsx')
    assert.match(source, /className="dsh-task-activity-pop"[\s\S]*?onPointerDown=\{\(event\) => event\.stopPropagation\(\)\}/u)
  })

  it('会话选择器与颜色浮层同样阻止拖拽冒泡', async () => {
    const picker = await read('src/client/tasks/components/TaskCardSessionPicker.tsx')
    const colors = await read('src/client/tasks/components/TaskColorMenu.tsx')
    assert.match(picker, /className="dsh-task-session-pop"[\s\S]*?onPointerDown=\{\(event\) => event\.stopPropagation\(\)\}/u)
    assert.match(colors, /className="dsh-task-color-pop"[\s\S]*?onPointerDown=\{\(event\) => event\.stopPropagation\(\)\}/u)
  })

  it('拖拽只在越过阈值、真正开始时才锁定文字选择', async () => {
    const source = await read('src/client/tasks/hooks/useTaskBoardDrag.ts')
    assert.doesNotMatch(source, /const releaseSelection = lockSelection\(\)/u)
    assert.match(source, /const begin = \(\): void => \{\s*releaseSelection = lockSelection\(\)/u)
    assert.equal(source.match(/releaseSelection = lockSelection\(\)/gu)?.length, 2)
  })
})
