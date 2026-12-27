import type { Dispatch, ReactElement, SetStateAction } from 'react'
import type { DeskTask, TaskPatchRequest } from '../../../contract.js'
import { NOTE_COLORS } from '../../../constants.js'
import { ActionTooltip } from '../../app/ActionTooltip.js'
import type { DeskTranslator } from '../../app/types.js'

interface TaskColorMenuProps {
  readonly task: DeskTask
  readonly t: DeskTranslator
  readonly paletteOpen: boolean
  readonly setPaletteOpen: Dispatch<SetStateAction<boolean>>
  readonly behindColors: readonly string[]
  readonly onPatch: (task: DeskTask, patch: TaskPatchRequest) => void
}

export function TaskColorMenu({ task, t, paletteOpen, setPaletteOpen, behindColors, onPatch }: TaskColorMenuProps): ReactElement {
  return (
    <>
      <ActionTooltip label={t('task.color')}>
        <button
          type="button"
          className="dsh-task-color"
          data-color-anchor="true"
          aria-label={t('task.color')}
          aria-haspopup="true"
          aria-expanded={paletteOpen}
          onClick={() => setPaletteOpen(open => !open)}
        >
          {behindColors.map((color, position) => (
            <span
              key={color}
              className="dsh-task-color-layer"
              data-color={color}
              data-depth={position === 0 ? 2 : 1}
              aria-hidden="true"
            />
          ))}
          <span className="dsh-task-color-layer" data-color={task.color} data-depth={0} aria-hidden="true" />
        </button>
      </ActionTooltip>
      {paletteOpen
        ? (
            <div
              className="dsh-task-color-pop"
              role="listbox"
              aria-label={t('task.color')}
              onPointerDown={(event) => event.stopPropagation()}
            >
              {NOTE_COLORS.map(color => (
                <ActionTooltip key={color} label={t(`color.${color}`)}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={task.color === color}
                    className="dsh-task-color-swatch"
                    data-color={color}
                    data-active={task.color === color}
                    aria-label={t(`color.${color}`)}
                    onClick={() => {
                      setPaletteOpen(false)
                      if (color !== task.color) onPatch(task, { color })
                    }}
                  />
                </ActionTooltip>
              ))}
            </div>
          )
        : null}
    </>
  )
}
