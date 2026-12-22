export const REVIEW_INLINE_CSS = `.dsh-desk-review-inline-layer {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 5;
  pointer-events: none;
}
.dsh-desk-review-inline-card {
  position: absolute;
  width: min(340px, calc(100cqw - 48px));
  max-height: min(320px, 60vh);
  box-sizing: border-box;
  overflow-y: auto;
  padding: 7px 9px 8px;
  border-left: 2px solid var(--dsh-desk-annotation-accent);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsh-desk-annotation-soft);
  box-shadow: var(--dsw-elevation-prominent, 0 4px 12px rgba(0, 0, 0, 0.16));
  outline: 0.5px solid color-mix(in srgb, var(--dsh-desk-annotation-accent) 38%, transparent);
  outline-offset: -0.5px;
  pointer-events: auto;
}
.dsh-desk-review-inline-composer {
  position: absolute;
  width: min(380px, calc(100cqw - 48px));
  pointer-events: auto;
}
.dsh-desk-review-inline-composer .dsh-desk-review-composer {
  margin: 0;
  background: var(--dsh-desk-annotation-soft);
  box-shadow: var(--dsw-elevation-prominent, 0 4px 12px rgba(0, 0, 0, 0.16));
  outline: 0.5px solid color-mix(in srgb, var(--dsh-desk-annotation-accent) 38%, transparent);
  outline-offset: -0.5px;
}
.dsh-desk-review-inline-card-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.dsh-desk-review-inline-quote {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-caption, #8a919f);
  font-size: 10px;
}
.dsh-desk-review-inline-count {
  flex: none;
  color: var(--dsh-desk-annotation-ink);
  font-size: 10px;
  white-space: nowrap;
}
.dsh-desk-review-inline-link {
  flex: none;
  appearance: none;
  border: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: 20px;
  padding: 0 4px;
  border-radius: 4px;
  background: transparent;
  color: var(--dsh-desk-annotation-ink);
  font: inherit;
  font-size: 10px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-desk-review-inline-link:hover {
  background: color-mix(in srgb, var(--dsh-desk-annotation-accent) 14%, transparent);
}
.dsh-desk-review-inline-close {
  width: 20px;
  padding: 0;
  font-size: 15px;
  line-height: 1;
}
.dsh-desk-review-inline-entry {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 0.5px solid color-mix(in srgb, var(--dsh-desk-annotation-accent) 26%, transparent);
}
.dsh-desk-review-inline-card-head + .dsh-desk-review-inline-entry {
  margin-top: 4px;
  padding-top: 0;
  border-top: 0;
}
.dsh-desk-review-inline-entry-actions {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
  margin-top: 2px;
}
.dsh-desk-review-inline-text {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}
.dsh-desk-review-card {
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: 10px;
  padding: 10px 12px;
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
}
.dsh-desk-review-card h4 {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
}
.dsh-desk-review-field {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 3px 0;
}
/* Official pill-dialog layout: fixed title row with icon, content scrolls on its own. */
.dsh-desk-review-layer {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: calc(var(--dsh-desk-review-bar-h) + var(--dsh-desk-review-bar-bottom) + 4px);
  z-index: 20;
  display: flex;
  flex-direction: column;
  max-height: 60%;
  overflow: hidden;
  padding: 0;
  border-radius: var(--dsw-radius-lg, 14px);
  background: var(--dsw-menu-surface-fill, var(--dsw-specific-menu, #ffffff));
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(12px));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(12px));
  box-shadow: var(--dsw-elevation-panel, 0 -6px 24px rgba(0, 0, 0, 0.16));
  outline: 0.5px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.06));
  outline-offset: -0.5px;
}
.dsh-desk-review-layerhead {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 8px 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.06));
}
.dsh-desk-review-layericon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-desk-review-layericon svg {
  width: 16px;
  height: 16px;
}
.dsh-desk-review-layer[data-kind='annotations'] .dsh-desk-review-layericon {
  color: var(--dsh-desk-annotation-ink);
}
.dsh-desk-review-layerbody {
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px 12px;
}
.dsh-desk-review-record {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 9px 0;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.06));
}
.dsh-desk-review-record:first-child {
  padding-top: 0;
  border-top: 0;
}
.dsh-desk-review-fieldcount {
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.dsh-desk-review-recordehead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-review-layerhead h4 {
  flex: 1;
  margin: 0;
  font-size: 12px;
  font-weight: 600;
}
.dsh-desk-review-baseline {
  color: var(--dsw-alias-label-caption, #8a919f);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.dsh-desk-review-pending {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 0;
  border-top: 0.5px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.04));
}
.dsh-desk-review-pending-no {
  flex: none;
  width: 16px;
  color: var(--dsh-desk-annotation-ink);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.dsh-desk-review-pending-main {
  flex: 1;
  min-width: 0;
}
.dsh-desk-review-pending-locate {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: calc(100% + 8px);
  margin: -4px -4px;
  padding: 4px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-desk-review-pending-locate:hover {
  background: color-mix(in srgb, var(--dsh-desk-annotation-accent) 12%, transparent);
}
.dsh-desk-review-pending-locate:focus-visible {
  outline: 2px solid var(--dsh-desk-annotation-accent);
  outline-offset: 1px;
}
.dsh-desk-review-pending-text {
  display: block;
  margin: 4px 0 0;
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}
.dsh-desk-review-pending-range {
  display: block;
  margin: 0 0 4px;
  color: var(--dsh-desk-annotation-ink);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.dsh-desk-review-pending-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 2px;
}
.dsh-desk-review-quote {
  display: block;
  margin: 0;
  padding: 0 0 0 8px;
  border-left: 2px solid color-mix(in srgb, var(--dsh-desk-annotation-accent) 48%, transparent);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}
.dsh-desk-review-quote-inline {
  max-height: 96px;
  overflow: hidden;
}
/* The composer occupies exactly the slot a saved annotation will take: same left rail,
   same indent under the line numbers, same card rhythm. */
.dsh-desk-review-composer {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 2px 0 6px 2.6em;
  padding: 6px 8px;
  border-left: 2px solid var(--dsh-desk-annotation-accent);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsh-desk-annotation-soft);
}
.dsh-desk-review-composer .dsh-desk-review-quote {
  padding-left: 0;
  border-left: 0;
}
.dsh-desk-review-composer[data-editing='true'] .dsh-desk-review-annoquote {
  color: var(--dsh-desk-annotation-ink);
  font-weight: 500;
}
.dsh-desk-review-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 56px;
  max-height: 40vh;
  padding: 5px 8px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.6;
  resize: vertical;
}
.dsh-desk-review-input::placeholder {
  color: var(--dsw-alias-label-caption, #8a919f);
}
.dsh-desk-review-input:focus {
  outline: none;
  border-color: var(--dsh-desk-annotation-accent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsh-desk-annotation-accent) 35%, transparent);
}
.dsh-desk-review-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}
.dsh-desk-review-notice {
  margin: 0 0 8px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 0.5px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.04));
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 11px;
}

.dsh-desk-review-start-hint {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  margin: 8px 0 10px;
  padding: 8px 10px 8px 12px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-button-info-hover, #4176e6);
  color: var(--dsw-alias-label-on-color, #ffffff);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.6;
}
.dsh-desk-review-start-hint-text {
  flex: 1;
  min-width: 0;
}
.dsh-desk-review-start-hint-dismiss {
  flex: none;
  appearance: none;
  border: 0;
  padding: 2px 6px;
  border-radius: 4px;
  background: transparent;
  color: var(--dsw-alias-label-on-color, #ffffff);
  font: inherit;
  cursor: pointer;
}
.dsh-desk-review-start-hint-dismiss:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-on-color, #ffffff) 16%, transparent);
}
.dsh-desk-review-start-hint-dismiss:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-label-on-color, #ffffff);
  outline-offset: 1px;
}
`
