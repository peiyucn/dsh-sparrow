

export const TASK_ARCHIVE_CSS = `
/* Archive view: same row anatomy as the notes trash. */
.dsh-task-archive-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-task-archive-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 2px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-task-archive-dot {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--dsh-desk-color-default-accent);
}
.dsh-task-archive-dot[data-color='default'] { background: var(--dsh-desk-color-default-accent); }
.dsh-task-archive-dot[data-color='yellow'] { background: var(--dsh-desk-color-yellow-accent); }
.dsh-task-archive-dot[data-color='green'] { background: var(--dsh-desk-color-green-accent); }
.dsh-task-archive-dot[data-color='blue'] { background: var(--dsh-desk-color-blue-accent); }
.dsh-task-archive-dot[data-color='pink'] { background: var(--dsh-desk-color-pink-accent); }
.dsh-task-archive-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
}
.dsh-task-archive-lane {
  flex: none;
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-task-archive-count {
  flex: none;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-variant-numeric: tabular-nums;
}
.dsh-task-archive-group-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-task-archive-group-icon svg {
  display: block;
  width: 14px;
  height: 14px;
}
.dsh-task-archive-row[data-color='default'] { --dsh-task-running-accent: var(--dsh-desk-color-default-accent); }
.dsh-task-archive-row[data-color='yellow'] { --dsh-task-running-accent: var(--dsh-desk-color-yellow-accent); }
.dsh-task-archive-row[data-color='green'] { --dsh-task-running-accent: var(--dsh-desk-color-green-accent); }
.dsh-task-archive-row[data-color='blue'] { --dsh-task-running-accent: var(--dsh-desk-color-blue-accent); }
.dsh-task-archive-row[data-color='pink'] { --dsh-task-running-accent: var(--dsh-desk-color-pink-accent); }
.dsh-task-archive-row[data-running='true'] {
  position: relative;
  border-radius: 8px;
}
.dsh-task-archive-row[data-running='true']::after {
  content: '';
  position: absolute;
  inset: -1px;
  z-index: 0;
  box-sizing: border-box;
  padding: 1px;
  border-radius: 8px;
  background: conic-gradient(from var(--dsh-task-card-orbit-angle), transparent 0deg, var(--dsh-task-running-ring) 48deg, transparent 96deg, transparent 360deg);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  animation: dsh-task-card-orbit 3s linear infinite;
  pointer-events: none;
  --dsh-task-running-ring: color-mix(in srgb, var(--dsh-task-running-accent) 78%, var(--dsw-alias-label-primary, #1f2329));
}
`
