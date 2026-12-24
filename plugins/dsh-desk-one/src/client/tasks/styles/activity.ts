
export const TASK_ACTIVITY_CSS = `

.dsh-task-activity-pop {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 10px 12px 8px;
  border: 1px solid var(--dsw-alias-border-l2, #e2e5ea);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-primary, #1f2329);
  box-shadow: 0 16px 40px rgba(15, 18, 25, 0.18);
  font-size: 12px;
  line-height: 18px;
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
}
.dsh-task-activity-open {
  appearance: none;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 3px;
  padding: 2px 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
}
.dsh-task-activity-open:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 18, 25, 0.06));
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
  gap: 4px 10px;
  margin-top: 6px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.dsh-task-activity-section {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin: 10px 0 4px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  letter-spacing: 0.02em;
}
.dsh-task-activity-count {
  font-variant-numeric: tabular-nums;
}
.dsh-task-activity-tree,
.dsh-task-activity-jobs {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-task-activity-tree .dsh-task-activity-tree {
  margin-left: 6px;
  padding-left: 8px;
  border-left: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-task-activity-tree li {
  position: relative;
}
.dsh-task-activity-tree .dsh-task-activity-tree > li::before {
  content: '';
  position: absolute;
  top: 13px;
  left: -8px;
  width: 6px;
  border-top: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-task-activity-node,
.dsh-task-activity-job {
  appearance: none;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 3px 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-task-activity-node:hover:not(:disabled),
.dsh-task-activity-job:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 18, 25, 0.06));
}
.dsh-task-activity-node:disabled {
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
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: 4px;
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
  margin: 2px 0 0;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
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
.dsh-task-activity-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
}
.dsh-task-activity-close {
  appearance: none;
  padding: 1px 6px;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: 5px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 10px;
  cursor: pointer;
}
@keyframes dsh-task-activity-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 45%, transparent); }
  70% { box-shadow: 0 0 0 5px transparent; }
  100% { box-shadow: 0 0 0 0 transparent; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-task-activity-dot[data-state='running'] { animation: none; }
}
`
