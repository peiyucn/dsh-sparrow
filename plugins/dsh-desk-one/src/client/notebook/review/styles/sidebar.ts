export const REVIEW_SIDEBAR_CSS = `.dsh-desk-review-outline {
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
  padding: 4px 4px calc(var(--dsh-desk-review-bar-clear) + 8px);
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
  padding: 8px 8px calc(var(--dsh-desk-review-bar-clear) + 8px);
}
.dsh-desk-review-aside[data-mode='follow'] .dsh-desk-review-aside-body {
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0 0 calc(var(--dsh-desk-review-bar-clear) + 8px);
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
`
