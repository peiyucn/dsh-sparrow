

export const REVIEW_CSS = `
.dsh-desk-review {
  container-type: inline-size;
  --dsh-desk-annotation-accent: var(--dsw-alias-state-warn-primary, #f59e0b);
  --dsh-desk-annotation-ink: var(--dsw-alias-state-warn-label, #dd8629);
  --dsh-desk-annotation-soft: var(--dsw-alias-state-warn-tertiary, #fef5e7);
  --dsh-desk-annotation-on-accent: var(--dsw-static-neutral-1000, #1f2329);
  --dsh-desk-review-bar-h: 36px;
  --dsh-desk-review-bar-bottom: 18px;
  /* Scroll-end clearance for the floating bar: the last line must rest ABOVE the buttons so it can
     still be selected and annotated, while mid-scroll content continues under the glass. */
  --dsh-desk-review-bar-clear: calc(var(--dsh-desk-review-bar-h) + var(--dsh-desk-review-bar-bottom) + 14px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;
  height: 100%;
  min-height: 0;
  padding: 10px 12px 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
}
/* Review entry marks: the sidebar Session-row mark and the official document-preview header action
   both use the Desk One glyph (「✦」) in the official business blue, no filled badge. The official
   Session row owns the 16px leading cell and swaps in a status dot for busy rows, so the mark
   stays purely decorative. */
.dsh-desk-review-session-mark {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
/* Busy rows replace the leading cell with the official status dot, so the same mark rides the
   trailing cell (one pixel smaller) while a review Session runs or waits for input. */
.dsh-desk-review-session-mark-trailing {
  width: 14px;
  height: 14px;
}
.dsh-desk-review-session-mark-clear {
  appearance: none;
  border: 0;
  padding: 0;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  font: inherit;
}
.dsh-desk-review-session-mark-clear:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.05));
}
/* The document-preview header entry is one compact control matching the official sibling buttons:
   24px tall, a hairline drawn INSIDE the box (inset shadow, no outer border), a 16px glyph. The
   names are prefixed "entry"/"tool" so the pane-floor bar below (.dsh-desk-review-split) can
   never restyle this row. */
.dsh-desk-review-header-actions {
  display: inline-flex;
  flex: none;
  align-self: center;
  margin-left: 6px;
}
.dsh-desk-review-entry {
  display: inline-flex;
  align-items: stretch;
  box-sizing: border-box;
  height: 24px;
  gap: 0;
  border-radius: var(--dsw-radius-sm);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l4, #4a4d52);
  overflow: hidden;
}
.dsh-desk-review-tool {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 26px;
  height: 100%;
  padding: 3px 5px;
  color: inherit;
  line-height: 1;
  background: transparent;
  border: none;
  border-radius: 0;
  cursor: pointer;
}
.dsh-desk-review-tool svg {
  width: 16px;
  height: 16px;
  display: block;
}
.dsh-desk-review-tool:disabled {
  cursor: default;
  opacity: 0.4;
}
@media (hover: hover) {
  .dsh-desk-review-tool:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  }
}
.dsh-desk-review-tool:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6));
  outline-offset: -2px;
}

/* Frontmatter block: quiet metadata card above the page content (raw frontmatter is stripped from body). */
.dsh-desk-review-frontmatter {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0 0 8px;
  padding: 8px 10px;
  border: 0.5px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
}
.dsh-desk-review-field {
  display: flex;
  gap: 8px;
  min-width: 0;
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-review-field dt {
  flex: none;
  min-width: 56px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-review-field dd {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary, #6b7280);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The notebook-area tab glyph before the review tab title, so the review tab and the 笔记 tab match. */
.dsh-desk-review-tabicon {
  display: inline-flex;
  flex: 0 0 auto;
  margin-right: 4px;
  vertical-align: middle;
}
.dsh-desk-review-tabicon svg {
  flex: none;
}

/* Mirrors the official document-preview header: 38px row, official viewer-tool button, hairline. */
.dsh-desk-review-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  height: 38px;
  padding: 0 6px 0 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));
}
.dsh-desk-review-path {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 600;
}
.dsh-desk-review-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  padding: 10px 2px 12px;
  overflow: hidden;
}
.dsh-desk-review-outline {
  flex: 0 0 200px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  margin-right: 10px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  overflow: hidden;
}
.dsh-desk-review-outline-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.08));
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}
.dsh-desk-review-outline-title {
  flex: none;
}
.dsh-desk-review-outline-count {
  flex: none;
  margin-left: auto;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}
.dsh-desk-review-outline-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 4px 8px;
  scrollbar-width: thin;
}
.dsh-desk-review-outline-item {
  appearance: none;
  position: relative;
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 4px 8px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 11px;
  line-height: 1.45;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}
.dsh-desk-review-outline-item:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 6%, transparent);
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-review-outline-item[data-active='true'] {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 12%, transparent);
  color: var(--dsw-alias-label-primary, #1f2329);
  font-weight: 600;
}
.dsh-desk-review-outline-item[data-active='true']::before {
  content: '';
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 0;
  width: 2px;
  border-radius: 2px;
  background: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-review-outline-item:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6);
  outline-offset: -2px;
}
.dsh-desk-review-aside {
  flex: 0 0 272px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  margin-left: 10px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  overflow: hidden;
}
.dsh-desk-review-aside-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.08));
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}
.dsh-desk-review-aside-title {
  flex: none;
}
.dsh-desk-review-aside-modes {
  display: flex;
  align-items: center;
  gap: 1px;
  margin-left: auto;
  padding: 2px;
  border-radius: 7px;
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06));
}
.dsh-desk-review-aside-mode {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  height: 22px;
  padding: 0 6px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-desk-review-aside-mode[aria-selected='true'] {
  background: var(--dsw-alias-bg-layer-2, #fff);
  color: var(--dsw-alias-label-primary, #1f2329);
  font-weight: 600;
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14)), 0 1px 2px rgba(0, 0, 0, 0.12);
}
.dsh-desk-review-aside-mode:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6);
  outline-offset: 1px;
}
.dsh-desk-review-aside-count {
  flex: none;
  min-width: 16px;
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsh-desk-annotation-accent) 18%, transparent);
  color: var(--dsh-desk-annotation-ink);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  text-align: center;
}
.dsh-desk-review-aside-body {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px;
}
.dsh-desk-review-aside[data-mode='follow'] .dsh-desk-review-aside-body {
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0;
  scrollbar-width: none;
}
.dsh-desk-review-aside[data-mode='follow'] .dsh-desk-review-aside-body::-webkit-scrollbar {
  width: 0;
  height: 0;
}
.dsh-desk-review-follow-canvas {
  position: relative;
  width: 100%;
}
.dsh-desk-review-follow-note {
  position: absolute;
  left: 8px;
  right: 8px;
  box-sizing: border-box;
  border-radius: var(--dsw-radius-sm, 8px);
  transition: box-shadow 0.12s ease;
}
.dsh-desk-review-follow-note[data-follow-editing='true'] {
  z-index: 4;
}
.dsh-desk-review-follow-note .dsh-desk-review-aside-group {
  margin-bottom: 0;
  background: var(--dsh-desk-annotation-soft);
  box-shadow: none;
  transition: box-shadow 0.12s ease, border-color 0.12s ease;
}
.dsh-desk-review-follow-note .dsh-desk-review-aside-group[data-resolved='false'] {
  border-left-color: var(--dsw-alias-border-l4, #b8bfcc);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.015));
}
.dsh-desk-review-follow-note .dsh-desk-review-aside-group[data-active='true'] {
  box-shadow: 0 2px 10px color-mix(in srgb, var(--dsh-desk-annotation-accent) 24%, transparent);
}
.dsh-desk-review-follow-composer .dsh-desk-review-aside-composer {
  margin-top: 0;
}
.dsh-desk-review-follow-note .dsh-desk-review-aside-composer .dsh-desk-review-input {
  max-height: min(140px, 20vh);
  overflow-y: auto;
  resize: none;
}
.dsh-desk-review-follow-note .dsh-desk-review-aside-composer .dsh-desk-review-quote {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 11px;
}
.dsh-desk-review-follow-hint {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.08));
  background: color-mix(in srgb, var(--dsh-desk-annotation-accent) 10%, transparent);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 10px;
  line-height: 1.5;
}
.dsh-desk-review-leaders {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  z-index: 5;
  pointer-events: none;
  color: var(--dsh-desk-annotation-accent);
}
.dsh-desk-review-leader {
  opacity: 0.7;
  transition: opacity 0.12s ease;
}
.dsh-desk-review-leader[data-active='true'] {
  opacity: 1;
}
.dsh-desk-review-leader-path {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.25;
  stroke-dasharray: 4 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
.dsh-desk-review-leader[data-active='true'] .dsh-desk-review-leader-path {
  stroke-width: 1.75;
}
.dsh-desk-review-leader-dot,
.dsh-desk-review-leader-end {
  fill: currentColor;
  stroke: var(--dsw-alias-bg-layer-1, #fff);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}
.dsh-desk-review-aside-empty {
  margin: 4px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 1.6;
}
.dsh-desk-review-aside-group {
  margin-bottom: 8px;
  border: 0.5px solid transparent;
  border-left: 2px solid color-mix(in srgb, var(--dsh-desk-annotation-accent) 48%, transparent);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsh-desk-annotation-soft);
}
.dsh-desk-review-aside-group[data-active='true'] {
  border-color: color-mix(in srgb, var(--dsh-desk-annotation-accent) 46%, transparent);
  border-left-color: var(--dsh-desk-annotation-accent);
}
.dsh-desk-review-aside-group[data-resolved='false'] {
  border-left-color: var(--dsw-alias-label-tertiary, #8a919f);
  background: transparent;
}
.dsh-desk-review-aside-note {
  padding: 2px 4px 4px;
}
.dsh-desk-review-aside-note + .dsh-desk-review-aside-note {
  border-top: 0.5px solid color-mix(in srgb, var(--dsh-desk-annotation-accent) 26%, transparent);
  padding-top: 6px;
}
.dsh-desk-review-aside-target {
  appearance: none;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  min-width: 0;
  padding: 4px 2px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-desk-review-aside-target:not(:disabled):hover {
  background: color-mix(in srgb, var(--dsh-desk-annotation-accent) 12%, transparent);
}
.dsh-desk-review-aside-target:disabled {
  cursor: default;
  opacity: 0.72;
}
.dsh-desk-review-aside-range {
  color: var(--dsh-desk-annotation-ink);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.dsh-desk-review-aside-quote {
  display: -webkit-box;
  margin: 2px 0 0;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 11px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.dsh-desk-review-aside-text {
  display: block;
  margin: 4px 0 0;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}
.dsh-desk-review-aside-actions {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
  margin-top: 2px;
}
.dsh-desk-review-aside-composer {
  margin-top: 8px;
}
.dsh-desk-review-aside-composer .dsh-desk-review-composer {
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  border-left: 2px solid var(--dsh-desk-annotation-accent);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsh-desk-annotation-soft);
}
.dsh-desk-review-inline-layer {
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
.dsh-desk-review-annohead {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.dsh-desk-review-annorange {
  color: var(--dsh-desk-annotation-ink);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.dsh-desk-review-annoquote {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-caption, #8a919f);
  font-size: 10px;
}
.dsh-desk-review-float {
  position: absolute;
  z-index: 50;
  pointer-events: auto;
  padding: 4px 10px;
  border: 0;
  border-radius: 999px;
  background: var(--dsh-desk-annotation-accent);
  color: var(--dsh-desk-annotation-on-accent);
  font: inherit;
  font-size: 11px;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: var(--dsw-elevation-prominent, 0 4px 12px rgba(0, 0, 0, 0.2));
}
/* The element also carries .dsh-desk-action, whose generic hover would paint it white; keep the
   annotation orange and deepen it on hover. */
.dsh-desk-review-float:hover {
  background: color-mix(in srgb, var(--dsh-desk-annotation-accent) 86%, #000000);
}
.dsh-desk-review-difftag {
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
/* The collapsed "本轮改动" row renders the tags side by side; keep a readable gap from the title
   text and between the two tags. */
.dsh-desk-review-difftags {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
}
.dsh-desk-review-difftag-plus {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #3a9a5b) 16%, transparent);
  color: var(--dsw-alias-state-success-primary, #3a9a5b);
}
.dsh-desk-review-difftag-minus {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c0503f) 16%, transparent);
  color: var(--dsw-alias-state-error-primary, #c0503f);
}

.dsh-desk-review-float {
  padding: 2px 10px;
  font-size: 11px;
  border-radius: 999px;
}
.dsh-desk-review-rendered {
  position: relative;
  flex: 1;
  box-sizing: border-box;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px var(--dsh-desk-review-bar-clear);
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.7;
}
.dsh-desk-edit-annotate .dsh-desk-review-rendered {
  border-color: var(--dsh-desk-annotation-accent);
  box-shadow: 0 0 0 1px var(--dsh-desk-annotation-accent);
}

/* Official composer-pill reading: transparent, centred pills on the pane floor. */
.dsh-desk-review-bar {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: var(--dsh-desk-review-bar-bottom);
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: var(--dsh-desk-review-bar-h);
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  pointer-events: none;
}
/* Fade the last lines into the pane ground, mirroring the official @ / slash composer lists. */
.dsh-desk-review::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: calc(var(--dsh-desk-review-bar-h) + var(--dsh-desk-review-bar-bottom) + 24px);
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(
    to top,
    var(--dsw-alias-bg-base, #151517) 18%,
    color-mix(in srgb, var(--dsw-alias-bg-base, #151517) 72%, transparent) 55%,
    transparent 100%
  );
}
.dsh-desk-review-bar > * {
  pointer-events: auto;
}
/* Split action controls: official task-page create-button geometry (main label + chevron menu)
   painted with the OFFICIAL primary-button tokens. In the dark theme that token is the near-white
   primary fill with dark ink (the clean white the rest of the app uses); no hand-made glass. */
.dsh-desk-review-split {
  display: inline-flex;
  flex: 0 1 auto;
  align-items: stretch;
  box-sizing: border-box;
  min-width: 0;
  height: var(--dsh-desk-review-bar-h);
  border-radius: 999px;
  background: var(--dsw-alias-button-primary-fill, #4176e6);
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
  font-size: 13px;
  line-height: 20px;
}
.dsh-desk-review-split-main,
.dsh-desk-review-split-arrow {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  height: 100%;
  margin: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.dsh-desk-review-split-main {
  gap: 8px;
  min-width: 0;
  padding: 0 12px 0 16px;
  border-radius: 999px 0 0 999px;
}
.dsh-desk-review-split-icon {
  display: inline-flex;
  flex: none;
}
.dsh-desk-review-split-icon svg {
  width: 16px;
  height: 16px;
}
.dsh-desk-review-split-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.dsh-desk-review-split-count {
  flex: none;
  color: color-mix(in srgb, currentColor 68%, transparent);
  font-size: 12px;
}
.dsh-desk-review-split > .dsh-desk-review-difftag,
.dsh-desk-review-split-main > .dsh-desk-review-difftag {
  flex: none;
}
.dsh-desk-review-split-arrow {
  flex: none;
  justify-content: center;
  width: 34px;
  padding: 0;
  border-left: 0.5px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 0 999px 999px 0;
}
.dsh-desk-review-split-arrow svg {
  width: 15px;
  height: 15px;
  color: inherit;
}
.dsh-desk-review-split-arrow[aria-expanded='true'] {
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.dsh-desk-review-split-main:hover,
.dsh-desk-review-split-arrow:hover,
.dsh-desk-review-split-arrow[aria-expanded='true'] {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.dsh-desk-review-split:has(.dsh-desk-review-split-main:hover),
.dsh-desk-review-split:has(.dsh-desk-review-split-arrow:hover) {
  background: var(--dsw-alias-button-primary-hover, #3568d4);
}
.dsh-desk-review-split-main:focus-visible,
.dsh-desk-review-split-arrow:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6);
  outline-offset: 2px;
}
.dsh-desk-review-split-main:disabled {
  cursor: default;
  opacity: 0.4;
}
.dsh-desk-review-split-main:disabled:hover {
  background: transparent;
}
@container (max-width: 430px) {
  .dsh-desk-review-bar {
    left: 8px;
    right: 8px;
    gap: 6px;
  }
  .dsh-desk-review-split-main {
    gap: 6px;
    padding: 0 10px;
  }
  .dsh-desk-review-split-arrow {
    width: 26px;
  }
}
`
