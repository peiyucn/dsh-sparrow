export const SESSION_TASKS_CSS = `
.dsh-desk-session-tasks {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-desk-session-tasks > li {
  list-style: none;
}
.dsh-desk-session-task-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  font-size: 11px;
}
.dsh-desk-session-task-status {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-session-task-status[data-status='doing'] {
  color: var(--dsw-alias-state-warn-primary, #d9822b);
}
.dsh-desk-session-task-status[data-status='done'] {
  color: var(--dsw-alias-state-success-primary, #2e9e5b);
}
.dsh-desk-session-task-due[data-overdue='true'] {
  color: var(--dsw-alias-state-error-primary, #d9534f);
}
.dsh-desk-session-tasks-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  color: var(--dsw-alias-state-error-primary, #d9534f);
  font-size: 12px;
}
`
