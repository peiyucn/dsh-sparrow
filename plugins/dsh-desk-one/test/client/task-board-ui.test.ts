import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  TASK_DRAG_THRESHOLD_PX, exceedsDragThreshold,
} from '../../lib/client/tasks/components/taskDrag.js'
import { TASK_ACTIVITY_CSS } from '../../lib/client/tasks/styles/activity.js'
import { TASK_BOARD_CSS } from '../../lib/client/tasks/styles/board.js'
import { TASK_CARD_CSS } from '../../lib/client/tasks/styles/card.js'

describe('任务卡拖拽阈值', () => {
  it('点击和轻微抖动不进入拖拽', () => {
    assert.equal(TASK_DRAG_THRESHOLD_PX, 8)
    assert.equal(exceedsDragThreshold(10, 10, 10, 10), false)
    assert.equal(exceedsDragThreshold(10, 10, 13, 16), false)
  })

  it('越过阈值后才进入拖拽', () => {
    assert.equal(exceedsDragThreshold(10, 10, 10, 18), true)
    assert.equal(exceedsDragThreshold(0, 0, 6, 8), true)
  })
})

describe('任务板与浮层视觉契约', () => {
  it('泳道有明确边界、状态色与层次', () => {
    assert.match(TASK_BOARD_CSS, /\.dsh-task-lane \{[^}]*border: 1px solid/u)
    assert.match(TASK_BOARD_CSS, /\.dsh-task-lane \{[^}]*box-shadow:/u)
    assert.match(TASK_BOARD_CSS, /\.dsh-task-lane\[data-lane='doing'\]/u)
    assert.match(TASK_BOARD_CSS, /\.dsh-task-lane\[data-lane='done'\]/u)
    assert.match(TASK_BOARD_CSS, /\.dsh-task-lane-title::before/u)
  })

  it('任务卡浮层使用更明显的边界、投影与点击层级', () => {
    assert.match(TASK_ACTIVITY_CSS, /\.dsh-task-activity-pop \{[^}]*border: 1px solid/u)
    assert.match(TASK_ACTIVITY_CSS, /\.dsh-task-activity-pop \{[^}]*backdrop-filter:/u)
    assert.match(TASK_ACTIVITY_CSS, /\.dsh-task-activity-pop \{[^}]*box-shadow:/u)
    assert.match(TASK_CARD_CSS, /\.dsh-task-session-pop \{[^}]*backdrop-filter:/u)
    assert.match(TASK_CARD_CSS, /\.dsh-task-color-pop \{[^}]*box-shadow:/u)
  })

  it('浮层文本可选择，任务树区块含当前标记、进度与可访问状态', () => {
    assert.match(TASK_ACTIVITY_CSS, /\.dsh-task-activity-pop button,\s*\.dsh-task-activity-pop \[role='button'\] \{\s*user-select: text;/u)
    assert.match(TASK_CARD_CSS, /\.dsh-task-session-pop button,\s*\.dsh-task-session-pop \[role='button'\],\s*\.dsh-task-session-pop input \{\s*user-select: text;/u)
    assert.match(TASK_ACTIVITY_CSS, /\.dsh-task-activity-timeline\[data-current='true'\]/u)
    assert.match(TASK_ACTIVITY_CSS, /\.dsh-task-activity-timeline-track::after/u)
    assert.match(TASK_ACTIVITY_CSS, /@media \(prefers-reduced-motion: reduce\)/u)
  })
})
