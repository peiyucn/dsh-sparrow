export const FILE_EDIT_CSS = `
.dsh-desk-edit {
  container-type: inline-size;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 10px 12px 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
}
.dsh-desk-edit-head {
  display: flex;
  flex: none;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 8px;
  box-sizing: border-box;
  min-height: 38px;
  padding: 4px 6px 4px 8px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #f9fafb);
}
.dsh-desk-edit-brand {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 24px;
}
.dsh-desk-edit-brand svg {
  display: block;
}
.dsh-desk-edit-brandlabel {
  flex: none;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-weight: 600;
  font-size: 13px;
  line-height: 18px;
  white-space: nowrap;
}
/* The mode switch and the action buttons share one compact control scale: 28px hit area,
   8px radius, 12px label, 500 weight. The segmented track stays recessed; only the active
   segment and the single primary action (Save) carry surface or color emphasis. Every
   selector is scoped under the toolbar because official primitive styles arrive later. */
.dsh-desk-edit-head .dsh-desk-edit-modes {
  flex: 0 1 132px;
  min-width: 104px;
  margin-left: 6px;
  gap: 2px;
  box-sizing: border-box;
  height: 28px;
  padding: 2px;
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06));
}
.dsh-desk-edit-head .dsh-desk-edit-modes {
  --dsh-desk-edit-mode-pill: var(--dsw-alias-bg-layer-2, #fff);
  --dsh-desk-edit-mode-edge: var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14));
  --dsh-desk-edit-mode-accent: var(--dsw-alias-label-primary, #1f2329);
  --dsh-desk-edit-mode-ink: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-edit-head .dsh-desk-edit-modes-annotate {
  --dsh-desk-edit-mode-pill: var(--dsw-alias-state-warn-tertiary, #fef5e7);
  --dsh-desk-edit-mode-edge: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 46%, transparent);
  --dsh-desk-edit-mode-accent: var(--dsw-alias-state-warn-primary, #f59e0b);
  --dsh-desk-edit-mode-ink: var(--dsw-alias-state-warn-label, #dd8629);
}
.dsh-desk-edit-head .dsh-desk-edit-modes-edit {
  --dsh-desk-edit-mode-pill: var(--dsw-alias-state-business-tertiary, #e8f0fe);
  --dsh-desk-edit-mode-edge: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 46%, transparent);
  --dsh-desk-edit-mode-accent: var(--dsw-alias-state-business-primary, #4176e6);
  --dsh-desk-edit-mode-ink: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-edit-head .dsh-desk-edit-modes > span[aria-hidden='true']:first-child {
  top: 2px;
  left: 2px;
  width: calc((100% - 4px - 2px * (var(--dsh-segment-count) - 1)) / var(--dsh-segment-count));
  height: calc(100% - 4px);
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsh-desk-edit-mode-pill);
  box-shadow: inset 0 0 0 0.5px var(--dsh-desk-edit-mode-edge), 0 1px 2px rgba(0, 0, 0, 0.12);
}
.dsh-desk-edit-head .dsh-desk-edit-modes [role='tab'] {
  height: 24px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm, 8px);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-desk-edit-seg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  height: 100%;
}
.dsh-desk-edit-head .dsh-desk-edit-seg-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 13px;
  height: 13px;
  opacity: 0.72;
}
.dsh-desk-edit-seg svg { display: block; width: 13px; height: 13px; }
.dsh-desk-edit-head .dsh-desk-edit-modes [role='tab'][aria-selected='true'] .dsh-desk-edit-seg-icon {
  opacity: 1;
  color: var(--dsh-desk-edit-mode-accent);
}
.dsh-desk-edit-seg-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-edit-head .dsh-desk-edit-modes [role='tab'][aria-selected='true'] {
  color: var(--dsh-desk-edit-mode-ink);
  font-weight: 600;
}
.dsh-desk-edit-head .dsh-desk-edit-modes [role='tab']:focus-visible {
  outline-offset: 0;
}
.dsh-desk-edit-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 4px;
  margin-left: auto;
}
.dsh-desk-edit-status {
  flex: none;
  color: var(--dsw-alias-label-caption, #8a919f);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
.dsh-desk-edit-status[data-state='unsaved'] {
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-edit-status[data-state='readonly'] {
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-desk-edit-head .dsh-desk-edit-act {
  height: 28px;
  min-width: 0;
  gap: 4px;
  padding: 0 9px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-sm, 8px);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
}
.dsh-desk-edit-head .dsh-desk-edit-act svg {
  width: 14px;
  height: 14px;
}
.dsh-desk-edit-head .dsh-desk-edit-act > span:first-child:has(svg) { display: inline-flex; width: 14px; height: 14px; }
.dsh-desk-edit-head .dsh-desk-edit-act:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6));
  outline-offset: 1px;
}
/* Secondary action: a hairline outline on the neutral surface, no extra fill. */
.dsh-desk-edit-head .dsh-desk-edit-act-outline {
  color: var(--dsw-alias-label-primary, #1f2329);
  background: transparent;
  border-color: var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14));
  box-shadow: none;
}
@media (hover: hover) {
  .dsh-desk-edit-head .dsh-desk-edit-act-outline:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  }
}
.dsh-desk-edit-head .dsh-desk-edit-act-outline[data-armed='true'] {
  color: var(--dsw-alias-state-error-primary, #c62828);
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 45%, transparent);
}
/* Primary action: the one filled control on the toolbar. It flips with the theme (dark ink
   on light, light ink on dark), so it never adds a second accent hue next to the brand blue. */
.dsh-desk-edit-head .dsh-desk-edit-act-primary {
  color: var(--dsw-alias-label-primary-foreground, #fff);
  background: var(--dsw-alias-label-primary, #1f2329);
  border-color: transparent;
  box-shadow: none;
}
@media (hover: hover) {
  .dsh-desk-edit-head .dsh-desk-edit-act-primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 88%, transparent);
  }
}
.dsh-desk-edit-head .dsh-desk-edit-act-primary:disabled {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06));
  color: var(--dsw-alias-label-caption, #8a919f);
  box-shadow: none;
  opacity: 1;
}
/* Icon-only actions: quiet ghost squares with the same hit area as their labeled siblings. */
.dsh-desk-edit-head .dsh-desk-edit-act-icon {
  width: 28px;
  padding: 0;
  color: var(--dsw-alias-label-secondary, #6b7280);
  background: transparent;
}
@media (hover: hover) {
  .dsh-desk-edit-head .dsh-desk-edit-act-icon:hover:not(:disabled) {
    color: var(--dsw-alias-label-primary, #1f2329);
    background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  }
}
.dsh-desk-edit-head .dsh-desk-edit-act-outline:disabled,
.dsh-desk-edit-head .dsh-desk-edit-act-icon:disabled {
  opacity: 0.4;
}
.dsh-desk-edit-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 10px 2px 12px;
  overflow: hidden;
}
.dsh-desk-edit-annotate {
  display: flex;
  flex: 1;
  min-height: 0;
}
.dsh-desk-edit-annotate .dsh-desk-review {
  flex: 1;
  height: auto;
  min-height: 0;
  padding: 0;
}
.dsh-desk-edit-shell {
  position: relative;
  display: flex;
  flex: 1;
  align-items: stretch;
  min-height: 0;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
}
.dsh-desk-edit-shell:focus-within {
  border-color: var(--dsw-alias-state-business-primary, #4176e6);
  box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-edit-linenos {
  flex: none;
  box-sizing: border-box;
  min-width: 3.2em;
  padding: 10px 8px 10px 10px;
  overflow: hidden;
  text-align: right;
  color: var(--dsw-alias-label-caption, #8a919f);
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.65;
  font-variant-numeric: tabular-nums;
  user-select: none;
  white-space: pre;
}
.dsh-desk-edit-lineno {
  display: block;
  height: calc(1em * 1.65);
  line-height: inherit;
  overflow: hidden;
}
.dsh-desk-edit-mirror {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
  box-sizing: border-box;
  padding: 10px 12px 10px 6px;
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.65;
  tab-size: 2;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}
.dsh-desk-edit-mirror > div {
  min-height: calc(1em * 1.65);
}
.dsh-desk-edit-textarea {
  flex: 1;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 0;
  resize: none;
  border: 0;
  border-radius: 0;
  padding: 10px 12px 10px 6px;
  outline: none;
  background: transparent;
  color: inherit;
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.65;
  tab-size: 2;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  overflow-y: auto;
  overflow-x: hidden;
}
.dsh-desk-edit-textarea[readonly] {
  opacity: 0.82;
}
.dsh-desk-edit-shell:has(.dsh-desk-edit-textarea[readonly]) .dsh-desk-edit-linenos {
  opacity: 0.82;
}
.dsh-desk-edit-error-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.dsh-desk-edit-conflict {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
}
/* Destructive clear action in the pending-annotations guard: quiet ghost button in the error
   red, and a stronger red confirm state only after the first click. The safe Cancel stays the
   only filled primary action next to it. */
.dsh-desk-edit-dialog .dsh-desk-edit-pending-clear {
  color: var(--dsw-alias-state-error-primary, #c62828);
  background: transparent;
}
@media (hover: hover) {
  .dsh-desk-edit-dialog .dsh-desk-edit-pending-clear:hover:not(:disabled) {
    color: var(--dsw-alias-state-error-primary, #c62828);
    background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 10%, transparent);
  }
}
.dsh-desk-edit-dialog .dsh-desk-edit-pending-clear[data-armed='true'] {
  color: var(--dsw-alias-state-error-primary, #c62828);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 16%, transparent);
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 45%, transparent);
}
@media (hover: hover) {
  .dsh-desk-edit-dialog .dsh-desk-edit-pending-clear[data-armed='true']:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 22%, transparent);
  }
}
.dsh-desk-edit-diff {
  max-height: 46vh;
  overflow: auto;
}
.dsh-desk-edit-tabtitle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.dsh-desk-edit-tabtitle svg {
  flex: none;
}
.dsh-desk-edit-tabdot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary, #4176e6);
}
`
