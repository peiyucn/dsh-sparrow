

export const TASK_BOARD_CSS = `

.dsh-desk-tasksview {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  gap: 10px;
  padding: calc(var(--dsh-desk-header-h) + 16px) var(--dsh-desk-content-inline) 10px;
}
.dsh-task-lanes {
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: var(--dsh-desk-content-max, 1100px);
  margin: 0 auto;
  display: flex;
  gap: 14px;

  overflow: hidden;
}

.dsh-task-lane {
  --dsh-task-lane-accent: var(--dsw-alias-label-secondary, #6b7280);
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 12px 11px 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l3, #d5d9e0) 76%, transparent);
  border-radius: 18px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 95%, transparent), transparent 112px),
    color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 92%, var(--dsw-alias-label-primary, #1f2329));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 80%, transparent),
    0 1px 2px rgba(15, 18, 25, 0.04),
    0 18px 38px -32px rgba(15, 18, 25, 0.42);
}
.dsh-task-lane[data-lane='doing'] {
  --dsh-task-lane-accent: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-task-lane[data-lane='done'] {
  --dsh-task-lane-accent: var(--dsw-alias-state-success-primary, #22a06b);
}
.dsh-task-lane[data-over='true'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 42%, transparent);
  box-shadow:
    inset 0 0 0 1.5px color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 30%, transparent),
    0 14px 30px -26px rgba(20, 50, 110, 0.36);
}
.dsh-task-lane-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 3px;
  padding: 3px 4px 10px;
  border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-l3, #d5d9e0) 62%, transparent);
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-task-lane-title {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 700;
  line-height: 20px;
  text-transform: uppercase;
  letter-spacing: 0.075em;
  white-space: nowrap;
  color: var(--dsh-task-lane-accent);
}
.dsh-task-lane-title::before {
  content: '';
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 15%, transparent);
}
.dsh-task-count {
  margin-left: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 19px;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 6%, transparent);
  font-size: 11px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-add {
  appearance: none;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border-radius: var(--dsw-radius-xs, 4px);
  color: var(--dsw-alias-label-tertiary, #8a919f);
  cursor: pointer;
}
.dsh-task-lane-head .dsh-task-add:first-of-type {
  margin-left: auto;
}
.dsh-task-add:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-add:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6));
  outline-offset: 1px;
}
.dsh-task-add svg {
  display: block;
  width: 15px;
  height: 15px;
}
.dsh-task-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 2px;

  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 24%, transparent) transparent;
  scrollbar-gutter: stable;
}
.dsh-task-list::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
.dsh-task-list::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 4px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 24%, transparent);
  background-clip: content-box;
}
.dsh-task-list::-webkit-scrollbar-track {
  background: transparent;
}
.dsh-task-archive {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 24%, transparent) transparent;
}
.dsh-task-archive::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
.dsh-task-archive::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 4px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 24%, transparent);
  background-clip: content-box;
}


.dsh-task-block {
  position: relative;
  flex: none;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.dsh-task-block[data-drop='true']::before {
  content: '';
  position: absolute;
  z-index: 3;
  left: 2px;
  right: 2px;
  top: -1px;
  height: 2px;
  border-radius: 1px;
  background: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6);
  pointer-events: none;
}
.dsh-task-block-dropend {
  flex: none;
  height: 2px;
  margin: 0 2px;
  border-radius: 1px;
  background: transparent;
}
.dsh-task-block-dropend[data-active='true'] {
  background: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6);
}

.dsh-task-card-dropmark {
  flex: none;
  height: 2px;
  margin: 1px 2px;
  border-radius: 2px;
  background: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 16%, transparent);
}
.dsh-task-empty {
  margin: 12px 4px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}

.dsh-task-empty-guide {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-task-empty-main {
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-task-empty-sub {
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-caption, #8a919f);
}
`
