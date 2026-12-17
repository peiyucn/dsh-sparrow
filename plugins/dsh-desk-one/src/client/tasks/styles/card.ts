

export const TASK_CARD_CSS = `
/* Card: the whole card is the drag handle; inputs keep their own gestures. */
.dsh-task-card {
  position: relative;
  flex: none;
  user-select: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px 4px;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-left: 3px solid var(--dsh-desk-color-default-accent);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 1px 2px rgba(20, 25, 40, 0.05);
  cursor: grab;
  touch-action: none;
}
.dsh-task-card[data-dragging='true'] {
  opacity: 0.45;
  cursor: grabbing;
}
.dsh-task-card[data-due-soon='true'] {
  border-color: #d9a441;
  box-shadow: 0 1px 2px rgba(20, 25, 40, 0.05), inset 0 0 0 1px color-mix(in srgb, #d9a441 55%, transparent);
}
.dsh-task-card[data-overdue='true'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 55%, transparent);
}
.dsh-task-card[data-color='default'] { border-left-color: var(--dsh-desk-color-default-accent); }
.dsh-task-card[data-color='yellow'] { border-left-color: var(--dsh-desk-color-yellow-accent); }
.dsh-task-card[data-color='green'] { border-left-color: var(--dsh-desk-color-green-accent); }
.dsh-task-card[data-color='blue'] { border-left-color: var(--dsh-desk-color-blue-accent); }
.dsh-task-card[data-color='pink'] { border-left-color: var(--dsh-desk-color-pink-accent); }
/* View mode: card text is plain, non-selectable text so the whole card stays a grab surface.
   Textareas/inputs only exist while editing and re-enable selection. */
.dsh-task-card textarea,
.dsh-task-card input {
  user-select: text;
}
.dsh-task-text {
  cursor: text;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dsh-task-body-empty {
  opacity: 0.6;
}
/* Auto-growing textareas: wrapping text, never a scrollbar inside the card. */
.dsh-task-title {
  box-sizing: border-box;
  width: 100%;
  padding: 0;
  border: none;
  outline: none;
  resize: none;
  overflow: hidden;
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
}
.dsh-task-body {
  box-sizing: border-box;
  width: 100%;
  padding: 0;
  border: none;
  outline: none;
  resize: none;
  overflow: hidden;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 12px;
  line-height: 17px;
}
.dsh-task-body::placeholder {
  color: var(--dsw-alias-label-tertiary, #8a919f);
  opacity: 0.65;
}
.dsh-task-foot {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 20px;
  margin-top: 2px;
}
.dsh-task-color-pop {
  position: absolute;
  bottom: calc(100% + 6px);
  left: -4px;
  z-index: 20;
  display: flex;
  gap: 7px;
  padding: 7px 9px;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 10px 26px -14px rgba(20, 25, 40, 0.45);
}
.dsh-task-color-swatch {
  appearance: none;
  width: 14px;
  height: 14px;
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
}
.dsh-task-color-swatch[data-color='default'] { background: var(--dsh-desk-color-default-accent); }
.dsh-task-color-swatch[data-color='yellow'] { background: var(--dsh-desk-color-yellow-accent); }
.dsh-task-color-swatch[data-color='green'] { background: var(--dsh-desk-color-green-accent); }
.dsh-task-color-swatch[data-color='blue'] { background: var(--dsh-desk-color-blue-accent); }
.dsh-task-color-swatch[data-color='pink'] { background: var(--dsh-desk-color-pink-accent); }
.dsh-task-color-swatch[data-active='true'] {
  box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-1, #ffffff), 0 0 0 3.5px rgba(55, 53, 47, 0.55);
}
/* Linked sessions: available chips are green-tinted, archived ones neutral grey (no status dot). */
.dsh-task-sessions {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  margin-top: 2px;
}
.dsh-task-session-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
/* The @ entry starts its own line so it never reads as another chip of the linked row. */
.dsh-task-session-addrow {
  display: flex;
  align-items: center;
  min-height: 20px;
}
/* Neutral chip text: status lives in the border/ring, not the title color. */
.dsh-task-session {
  position: relative;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
  padding: 1px 2px 1px 6px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
/* Available sessions read as alive (green); archived ones read as neutral grey. */
/* Official success green, kept to borders/background/dot; text stays neutral. */
.dsh-task-session[data-state='running'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2e9e5b) 48%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2e9e5b) 10%, var(--dsw-alias-bg-layer-1, #ffffff));
}
/* A slow orbit ring is the only motion cue: running vs merely available, no extra hue.
   Animate the conic-gradient angle instead of rotating the element: the chip is a wide pill,
   so rotating the whole ring would sweep a huge oval across the card. */
@property --dsh-task-session-orbit-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
.dsh-task-session[data-state='running']::before {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: 999px;
  padding: 1px;
  background: conic-gradient(
    from var(--dsh-task-session-orbit-angle),
    transparent 0deg 210deg,
    var(--dsw-alias-state-success-primary, #2e9e5b) 270deg,
    transparent 330deg 360deg
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  mask-composite: exclude;
  animation: dsh-task-session-orbit 2.6s linear infinite;
  pointer-events: none;
}
@keyframes dsh-task-session-orbit {
  to { --dsh-task-session-orbit-angle: 360deg; }
}
.dsh-task-session[data-state='idle'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2e9e5b) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2e9e5b) 6%, var(--dsw-alias-bg-layer-1, #ffffff));
}
.dsh-task-session[data-state='waiting'],
.dsh-task-session-option[data-state='waiting'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d9822b) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d9822b) 11%, var(--dsw-alias-bg-layer-1, #ffffff));
}
.dsh-task-session[data-state='unread'],
.dsh-task-session-option[data-state='unread'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2e9e5b) 42%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2e9e5b) 13%, var(--dsw-alias-bg-layer-1, #ffffff));
}
.dsh-task-session[data-state='failed'],
.dsh-task-session-option[data-state='failed'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d9534f) 48%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d9534f) 10%, var(--dsw-alias-bg-layer-1, #ffffff));
}
.dsh-task-session[data-state='loading'] {
  border-color: color-mix(in srgb, #d9a441 45%, transparent);
  background: color-mix(in srgb, #d9a441 12%, var(--dsw-alias-bg-layer-1, #ffffff));
}
.dsh-task-session[data-state='archived'],
.dsh-task-session[data-state='unavailable'] {
  border-color: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 20%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 88%, var(--dsw-alias-label-primary, #1f2329));
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-session[data-state='unavailable'] {
  opacity: 0.65;
}
.dsh-task-session-title {
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  max-width: 130px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: inherit;
  color: inherit;
  cursor: pointer;
}
.dsh-task-session-title:hover {
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-session-remove {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 3px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  cursor: pointer;
  opacity: 0.55;
}
.dsh-task-session-remove:hover {
  opacity: 1;
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-task-session-remove svg {
  width: 10px;
  height: 10px;
}
.dsh-task-session-add {
  appearance: none;
  flex: none;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 4px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  cursor: pointer;
}
.dsh-task-session-add:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-session-pop {
  /* Body portal: left/top/width/max-height come from useAnchoredPanel. */
  position: fixed;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 12px 30px -16px rgba(20, 25, 40, 0.5);
}
.dsh-task-session-search {
  box-sizing: border-box;
  width: 100%;
  padding: 3px 6px;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: 12px;
  line-height: 16px;
  outline: none;
}
.dsh-task-session-list {
  margin: 0;
  padding: 0;
  list-style: none;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow-y: auto;
  scrollbar-width: none;
}
.dsh-task-session-list::-webkit-scrollbar {
  width: 0;
  height: 0;
}
.dsh-task-session-option {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 3px 4px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 12px;
  line-height: 16px;
  text-align: left;
  cursor: pointer;
}
.dsh-task-session-option[data-state='running'] {
  border-color: color-mix(in srgb, #2e9e5b 34%, transparent);
  background: color-mix(in srgb, #2e9e5b 9%, transparent);
}
.dsh-task-session-option[data-state='idle'] {
  border-color: color-mix(in srgb, #2e9e5b 22%, transparent);
  background: color-mix(in srgb, #2e9e5b 5%, transparent);
}
.dsh-task-session-option[data-state='loading'] {
  border-color: color-mix(in srgb, #d9a441 34%, transparent);
  background: color-mix(in srgb, #d9a441 9%, transparent);
}
.dsh-task-session-option[data-state='archived'],
.dsh-task-session-option[data-state='unavailable'] {
  border-color: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 18%, transparent);
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-session-option:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-task-session-option[aria-pressed='true'] {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 10%, transparent);
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-session-option:disabled {
  opacity: 0.45;
  cursor: default;
}
.dsh-task-session-option-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-task-session-option-state {
  flex: none;
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-session-empty {
  margin: 4px 2px;
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-color {
  appearance: none;
  position: relative;
  flex: none;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}
/* Stacked colour card: current colour front, palette neighbours fanned out behind. */
.dsh-task-color-layer {
  position: absolute;
  top: 3px;
  left: 2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 0 1px var(--dsw-alias-bg-layer-1, #ffffff);
}
.dsh-task-color-layer[data-depth='2'] {
  transform: translate(4px, -3px);
  opacity: 0.5;
}
.dsh-task-color-layer[data-depth='1'] {
  transform: translate(2px, -1.5px);
  opacity: 0.75;
}
.dsh-task-color-layer[data-depth='0'] {
  z-index: 1;
}
.dsh-task-color-layer[data-color='default'] { background: var(--dsh-desk-color-default-accent); }
.dsh-task-color-layer[data-color='yellow'] { background: var(--dsh-desk-color-yellow-accent); }
.dsh-task-color-layer[data-color='green'] { background: var(--dsh-desk-color-green-accent); }
.dsh-task-color-layer[data-color='blue'] { background: var(--dsh-desk-color-blue-accent); }
.dsh-task-color-layer[data-color='pink'] { background: var(--dsh-desk-color-pink-accent); }
/* Due date: a calendar icon does the labelling; the bare date never stands alone. */
.dsh-task-due {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: none;
  background: transparent;
  padding: 1px 2px;
  margin-left: -2px;
  border-radius: var(--dsw-radius-xs, 4px);
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  cursor: pointer;
}
.dsh-task-due-icon {
  flex: none;
  width: 12px;
  height: 12px;
}
.dsh-task-due[data-set='true'] {
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-task-due:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-due-date {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-task-due[data-soon='true'] {
  color: #a97b1f;
  font-weight: 500;
}
.dsh-task-due[data-overdue='true'] {
  color: var(--dsw-alias-state-error-primary, #c62828);
  font-weight: 500;
}
.dsh-task-due-input {
  width: 112px;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 11px;
}
.dsh-task-actions {
  margin-left: auto;
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.12s ease;
}
.dsh-task-card:hover .dsh-task-actions,
.dsh-task-card:focus-within .dsh-task-actions,
.dsh-task-actions[data-confirm='true'] {
  opacity: 1;
}
.dsh-desk-iconbtn-danger[data-confirm='true'] {
  color: var(--dsw-alias-state-error-primary, #c62828);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 10%, transparent);
}
.dsh-task-head {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
}
.dsh-task-head .dsh-task-title {
  flex: 1;
  min-width: 0;
}
.dsh-task-collapse {
  appearance: none;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin: -1px -3px 0 0;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  opacity: 0;
  cursor: pointer;
}
.dsh-task-collapse svg {
  display: block;
  width: 12px;
  height: 12px;
}
.dsh-task-card:hover .dsh-task-collapse,
.dsh-task-card:focus-within .dsh-task-collapse,
.dsh-task-card[data-card-collapsed='true'] .dsh-task-collapse {
  opacity: 1;
}
.dsh-task-collapse:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-body-row {
  display: flex;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
}
.dsh-task-body-row .dsh-task-body {
  flex: 1;
  min-width: 0;
}
.dsh-task-body[data-collapsed='true'] {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
}
.dsh-task-body-toggle {
  appearance: none;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 17px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  opacity: 0.55;
  cursor: pointer;
}
.dsh-task-body-toggle svg {
  display: block;
  width: 11px;
  height: 11px;
}
.dsh-task-body-toggle:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2329);
  opacity: 1;
}
.dsh-task-card[data-card-collapsed='true'] {
  padding-top: 7px;
  padding-bottom: 7px;
}
.dsh-task-card[data-card-collapsed='true'] .dsh-task-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dsh-task-compact {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 20px;
  margin-top: 2px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
}
.dsh-task-compact-due,
.dsh-task-compact-sessions {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-variant-numeric: tabular-nums;
}
.dsh-task-compact-due svg,
.dsh-task-compact-sessions svg {
  display: block;
  flex: none;
  width: 12px;
  height: 12px;
}
.dsh-task-compact-due[data-soon='true'] { color: #a97b1f; }
.dsh-task-compact-due[data-overdue='true'] { color: var(--dsw-alias-state-error-primary, #c62828); }
.dsh-task-card[data-color='default'] { --dsh-task-running-accent: var(--dsh-desk-color-default-accent); }
.dsh-task-card[data-color='yellow'] { --dsh-task-running-accent: var(--dsh-desk-color-yellow-accent); }
.dsh-task-card[data-color='green'] { --dsh-task-running-accent: var(--dsh-desk-color-green-accent); }
.dsh-task-card[data-color='blue'] { --dsh-task-running-accent: var(--dsh-desk-color-blue-accent); }
.dsh-task-card[data-color='pink'] { --dsh-task-running-accent: var(--dsh-desk-color-pink-accent); }
@property --dsh-task-card-orbit-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
.dsh-task-card[data-running='true']::after {
  content: '';
  position: absolute;
  inset: -1px;
  z-index: 0;
  box-sizing: border-box;
  padding: 1px;
  border-radius: inherit;
  background: conic-gradient(from var(--dsh-task-card-orbit-angle), transparent 0deg, var(--dsh-task-running-ring) 48deg, transparent 96deg, transparent 360deg);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  animation: dsh-task-card-orbit 3s linear infinite;
  pointer-events: none;
  --dsh-task-running-ring: color-mix(in srgb, var(--dsh-task-running-accent) 78%, var(--dsw-alias-label-primary, #1f2329));
}
@keyframes dsh-task-card-orbit {
  to { --dsh-task-card-orbit-angle: 360deg; }
}
`
