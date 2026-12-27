
export const TASK_ACTIVITY_CSS = `

.dsh-task-activity-pop {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 12px 13px 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l3, #d5d9e0) 88%, transparent);
  border-radius: 15px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 86%, transparent), transparent 86px),
    color-mix(in srgb, var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1, #ffffff)) 96%, transparent);
  color: var(--dsw-alias-label-primary, #1f2329);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 82%, transparent),
    var(--dsw-elevation-prominent, 0 3px 8px rgba(15, 18, 25, 0.05)),
    0 26px 64px -26px rgba(10, 15, 30, 0.48);
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px) saturate(150%));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px) saturate(150%));
  font-size: 12px;
  line-height: 18px;
  user-select: text;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 24%, transparent) transparent;
  animation: dsh-task-activity-in 0.14s ease-out;
}
.dsh-task-activity-pop button,
.dsh-task-activity-pop [role='button'] {
  user-select: text;
}
.dsh-task-activity-pop button:focus-visible,
.dsh-task-activity-pop [role='button']:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6));
  outline-offset: 1px;
}
.dsh-task-activity-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dsh-task-activity-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: 0.005em;
}
.dsh-task-activity-open {
  appearance: none;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, #d5d9e0) 76%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 58%, transparent);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 11px;
  line-height: 18px;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}
.dsh-task-activity-open:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 18, 25, 0.06));
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 30%, transparent);
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-activity-open:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.dsh-task-activity-open svg {
  display: block;
  width: 12px;
  height: 12px;
}
.dsh-task-activity-dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-activity-dot[data-state='running'] {
  background: var(--dsw-alias-state-success-primary, #22a06b);
  animation: dsh-task-activity-pulse 1.8s ease-out infinite;
}
.dsh-task-activity-dot[data-state='available'] {
  background: var(--dsw-alias-state-success-primary, #22a06b);
}
.dsh-task-activity-dot[data-state='waiting'] {
  background: var(--dsw-alias-state-warn-primary, #d9822b);
}
.dsh-task-activity-dot[data-state='unread'] {
  background: var(--dsw-alias-state-success-primary, #22a06b);
}
.dsh-task-activity-dot[data-state='failed'] {
  background: var(--dsw-alias-state-error-primary, #d9534f);
}
.dsh-task-activity-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  margin-top: 8px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}
.dsh-task-activity-stats > span {
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 5%, transparent);
}
.dsh-task-activity-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 12px 0 5px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l3, #d5d9e0) 68%, transparent);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  letter-spacing: 0.035em;
}
.dsh-task-activity-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 19px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 7%, transparent);
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0;
  font-variant-numeric: tabular-nums;
}
.dsh-task-activity-tree,
.dsh-task-activity-jobs,
.dsh-task-activity-timelines {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-task-activity-tree .dsh-task-activity-tree {
  margin-left: 6px;
  padding-left: 8px;
  border-left: 1px solid color-mix(in srgb, var(--dsw-alias-border-l3, #d5d9e0) 78%, transparent);
}
.dsh-task-activity-tree li {
  position: relative;
}
.dsh-task-activity-tree .dsh-task-activity-tree > li::before {
  content: '';
  position: absolute;
  top: 14px;
  left: -8px;
  width: 6px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l3, #d5d9e0) 78%, transparent);
}
.dsh-task-activity-node,
.dsh-task-activity-job {
  appearance: none;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 4px 6px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease;
}
.dsh-task-activity-node:hover:not([aria-disabled='true']),
.dsh-task-activity-job:hover:not([aria-disabled='true']) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 18, 25, 0.06));
  border-color: color-mix(in srgb, var(--dsw-alias-border-l2, #d5d9e0) 55%, transparent);
}
.dsh-task-activity-node[aria-disabled='true'] {
  opacity: 0.45;
  cursor: not-allowed;
}
.dsh-task-activity-node-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-task-activity-job {
  align-items: flex-start;
}
.dsh-task-activity-job-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.dsh-task-activity-job-main,
.dsh-task-activity-job-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.dsh-task-activity-job-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-task-activity-job-kind {
  flex: none;
  max-width: 96px;
  overflow: hidden;
  padding: 0 5px;
  border: 1px solid var(--dsw-alias-border-l2, #d5d9e0);
  border-radius: 5px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 55%, transparent);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 10px;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-task-activity-job-meta {
  flex-wrap: wrap;
  gap: 2px 7px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
}
.dsh-task-activity-job-detail {
  min-width: 0;
  overflow-wrap: anywhere;
}
.dsh-task-activity-node-state,
.dsh-task-activity-job-state {
  flex: none;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
}
.dsh-task-activity-node[data-state='waiting'] .dsh-task-activity-node-state {
  color: var(--dsw-alias-state-warn-primary, #d9822b);
}
.dsh-task-activity-node[data-state='failed'] .dsh-task-activity-node-state {
  color: var(--dsw-alias-state-error-primary, #d9534f);
}
.dsh-task-activity-more,
.dsh-task-activity-empty {
  margin: 3px 0 0;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 17px;
}
.dsh-task-activity-job-dot {
  flex: none;
  width: 6px;
  height: 6px;
  margin-top: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-activity-job[data-status='running'] .dsh-task-activity-job-dot {
  background: var(--dsw-alias-state-success-primary, #22a06b);
}
.dsh-task-activity-job[data-status='stopping'] .dsh-task-activity-job-dot {
  background: var(--dsw-alias-state-warn-primary, #d9822b);
}
.dsh-task-activity-job[data-status='failed'] .dsh-task-activity-job-dot {
  background: var(--dsw-alias-state-error-primary, #d9534f);
}
.dsh-task-activity-job-owner {
  flex: none;
  max-width: 72px;
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-task-activity-job-progress {
  flex: none;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.dsh-task-activity-timelines {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.dsh-task-activity-timeline {
  --dsh-task-tree-accent: var(--dsw-alias-label-secondary, #6b7280);
  appearance: none;
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  padding: 7px 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, #d5d9e0) 72%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 62%, transparent);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
}
.dsh-task-activity-timeline[data-status='active'] {
  --dsh-task-tree-accent: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-task-activity-timeline[data-status='blocked'] {
  --dsh-task-tree-accent: var(--dsw-alias-state-error-primary, #d9534f);
}
.dsh-task-activity-timeline[data-status='paused'] {
  --dsh-task-tree-accent: var(--dsw-alias-state-warn-label, #a56a1b);
}
.dsh-task-activity-timeline[data-status='done'] {
  --dsh-task-tree-accent: var(--dsw-alias-state-success-primary, #2e9e5b);
}
.dsh-task-activity-timeline[data-current='true'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 34%, transparent);
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 8%, transparent), transparent 46%),
    color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 78%, transparent);
}
.dsh-task-activity-timeline:hover:not([aria-disabled='true']) {
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 92%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 28%, var(--dsw-alias-border-l2, #d5d9e0));
  box-shadow: 0 4px 12px -9px rgba(15, 18, 25, 0.38);
}
.dsh-task-activity-timeline[aria-disabled='true'] {
  opacity: 0.6;
  cursor: not-allowed;
}
.dsh-task-activity-timeline-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.dsh-task-activity-timeline-head > svg {
  display: block;
  flex: none;
  width: 13px;
  height: 13px;
  color: var(--dsh-task-tree-accent);
  opacity: 0.88;
}
.dsh-task-activity-timeline-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-task-activity-timeline-current {
  flex: none;
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 12%, transparent);
  color: var(--dsw-alias-state-business-primary, #4176e6);
  font-size: 10px;
  font-weight: 600;
  line-height: 16px;
}
.dsh-task-activity-timeline-percent {
  flex: none;
  color: var(--dsh-task-tree-accent);
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}
.dsh-task-activity-timeline-track {
  position: relative;
  display: block;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 10%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 5%, transparent);
}
.dsh-task-activity-timeline-track::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(
    90deg,
    transparent 0,
    transparent calc(20% - 1px),
    color-mix(in srgb, var(--dsw-alias-bg-layer-2, #ffffff) 72%, transparent) calc(20% - 1px),
    color-mix(in srgb, var(--dsw-alias-bg-layer-2, #ffffff) 72%, transparent) 20%
  );
  opacity: 0.62;
}
.dsh-task-activity-timeline-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--dsh-task-tree-accent);
  transition: width 0.18s ease;
}
.dsh-task-activity-timeline-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: var(--dsh-task-tree-accent);
  font-size: 11px;
  line-height: 16px;
}
.dsh-task-activity-timeline-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  font-weight: 500;
}
.dsh-task-activity-timeline-status-dot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 2px color-mix(in srgb, currentColor 16%, transparent);
}
.dsh-task-activity-timeline-blocked {
  flex: none;
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d9534f) 9%, transparent);
  color: var(--dsw-alias-state-error-primary, #d9534f);
  font-size: 10px;
  font-weight: 500;
  line-height: 16px;
}
.dsh-task-activity-timeline-arrow {
  display: block;
  flex: none;
  width: 12px;
  height: 12px;
  margin-left: auto;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  opacity: 0.68;
  transition: transform 0.12s ease, color 0.12s ease, opacity 0.12s ease;
}
.dsh-task-activity-timeline:hover:not([aria-disabled='true']) .dsh-task-activity-timeline-arrow,
.dsh-task-activity-timeline[data-opening='true'] .dsh-task-activity-timeline-arrow {
  color: var(--dsh-task-tree-accent);
  opacity: 1;
  transform: translate(1px, -1px);
}
.dsh-task-activity-timeline-state {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 17px;
}
.dsh-task-activity-timeline-retry {
  appearance: none;
  flex: none;
  padding: 1px 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, #d5d9e0) 82%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 58%, transparent);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 11px;
  line-height: 17px;
  cursor: pointer;
}
.dsh-task-activity-timeline-retry:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 18, 25, 0.06));
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-task-activity-timeline-note {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 17px;
}
.dsh-task-activity-timeline-failed {
  margin: 4px 0 0;
  color: var(--dsw-alias-state-error-primary, #d9534f);
  font-size: 11px;
  line-height: 17px;
}
.dsh-task-activity-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l3, #d5d9e0) 68%, transparent);
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 17px;
}
.dsh-task-activity-close {
  appearance: none;
  flex: none;
  padding: 2px 7px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, #d5d9e0) 80%, transparent);
  border-radius: 6px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 58%, transparent);
  color: inherit;
  font: inherit;
  font-size: 10px;
  line-height: 15px;
  cursor: pointer;
}
.dsh-task-activity-close:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 18, 25, 0.06));
  color: var(--dsw-alias-label-primary, #1f2329);
}
@keyframes dsh-task-activity-in {
  from {
    opacity: 0;
    transform: translateY(-3px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@keyframes dsh-task-activity-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 45%, transparent); }
  70% { box-shadow: 0 0 0 5px transparent; }
  100% { box-shadow: 0 0 0 0 transparent; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-task-activity-pop { animation: none; }
  .dsh-task-color-pop,
  .dsh-task-session-pop { animation: none; }
  .dsh-task-activity-dot[data-state='running'] { animation: none; }
  .dsh-task-activity-timeline-fill { transition: none; }
}
`
