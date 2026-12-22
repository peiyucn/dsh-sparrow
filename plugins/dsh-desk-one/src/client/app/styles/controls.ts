export const APP_CONTROLS_CSS = `/* Official Button (sm) parity: outlined by default, primary for the single main action. */
.dsh-desk-action {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-sizing: border-box;
  /* Official plugin-page toolbar Button: 32px high, 13px text, 12px radius
     (PluginManagerPage .addPrimary/.addMore overrides). */
  height: 32px;
  padding: 0 12px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md, 12px);
  background: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsh-button-outline-color, var(--dsw-alias-border-l3, #e2e5ea));
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease, box-shadow 0.12s ease;
}
.dsh-desk-action:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-desk-action:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.dsh-desk-action svg {
  display: block;
  flex: none;
  /* Match the official toolbar Button icon box (16px), not a hand-smaller glyph. */
  width: 16px;
  height: 16px;
}
/* Red exclamation on a toolbar action that has attention-worthy state (calendar sync issues). */
.dsh-desk-action-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--dsw-alias-state-error-primary, #c0503f);
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  font-size: 10px;
  font-weight: 700;
  line-height: 14px;
}
[data-busy='true'] svg { animation: dsh-desk-spin 1s linear infinite; }
@keyframes dsh-desk-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { [data-busy='true'] svg { animation: none; } }
.dsh-desk-action-primary {
  border: none;
  background: var(--dsw-alias-button-primary-fill, #4176e6);
  box-shadow: none;
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
}
.dsh-desk-action-primary:hover:not(:disabled) {
  background: var(--dsw-alias-button-primary-hover, #3568d4);
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
}
.dsh-desk-action[data-danger='true'] {
  color: var(--dsw-alias-state-error-primary, #c62828);
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 40%, transparent);
}
.dsh-desk-action[data-danger='true']:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 8%, transparent);
}
/* Sort dropdown: one compact trigger; options follow the official Menu card semantics. */
.dsh-desk-sort-trigger {
  white-space: nowrap;
}
.dsh-desk-sort-chevron {
  width: 12px !important;
  height: 12px !important;
  opacity: 0.7;
}
.dsh-desk-sort-menu {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 4px;
  border: 0;
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: var(--dsw-elevation-prominent, 0 10px 30px -12px rgba(20, 25, 40, 0.45));
  outline: 0.5px solid var(--dsw-alias-border-l1, #e2e5ea);
  outline-offset: -0.5px;
}
.dsh-desk-sort-option {
  appearance: none;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: 13px;
  line-height: 18px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-desk-sort-option:hover,
.dsh-desk-sort-option:focus-visible {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  outline: none;
}
.dsh-desk-sort-option[data-active='true'] {
  font-weight: 500;
}
.dsh-desk-sort-check {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6);
}
.dsh-desk-sort-check svg {
  display: block;
  width: 12px;
  height: 12px;
}/* Unified object-level icon button (task cards, group headers, note cards and trash rows). */
.dsh-desk-iconbtn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}
.dsh-desk-iconbtn svg {
  display: block;
  flex: none;
  width: 16px;
  height: 16px;
}
.dsh-desk-iconbtn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-iconbtn-danger:hover {
  color: var(--dsw-alias-state-error-primary, #c62828);
}
.dsh-desk-iconbtn-danger[data-confirm='true'] {
  color: var(--dsw-alias-state-error-primary, #c62828);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 10%, transparent);
}
.dsh-desk-iconbtn-sm {
  /* Same 24px hit target and 16px glyph as the standard icon button: the old 20/14 pair was
     hard to hit on note cards and task cards. */
  width: 24px;
  height: 24px;
}
.dsh-desk-iconbtn-sm svg {
  width: 16px;
  height: 16px;
}
/* Armed two-step action: the first click must not look like a no-op, so the button reveals
   its confirmation label until the second click (or blur). */
.dsh-desk-iconbtn[data-confirm='true'] {
  width: auto;
  padding: 0 8px;
  gap: 4px;
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
.dsh-desk-confirm-label { white-space: nowrap; }

.dsh-desk-error {
  flex: none;
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-state-error-primary, #c62828);
}
.dsh-desk-btn {
  appearance: none;
  align-self: flex-start;
  box-sizing: border-box;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: inherit;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-desk-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
`
