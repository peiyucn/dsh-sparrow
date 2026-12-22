export const SCHEDULE_SOURCES_CSS = `/* sources page (in-panel, not a modal) */
.dsh-desk-schedule-sources-page { display: flex; flex-direction: column; gap: 16px; max-width: 620px; }
.dsh-desk-schedule-connection-card {
  display: flex; flex-direction: column; gap: 8px; font-size: 12px;
  padding: 12px 14px; border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #fff);
}
.dsh-desk-schedule-form-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; }
.dsh-desk-schedule-connection-card header { display: flex; align-items: center; gap: 8px; }
/* Sub-page content scale matches trash / archive: primary row 14px, meta 12px. */
.dsh-desk-schedule-connection-card h3 { margin: 0; font-size: 14px; font-weight: 600; line-height: 20px; }
.dsh-desk-schedule-connection-status {
  margin-left: auto; font-size: 11px; padding: 1px 8px; border-radius: 999px;
  background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-desk-schedule-connection-status[data-error='true'] { color: #c2410c; }
.dsh-desk-schedule-connection-card label { display: flex; flex-direction: column; gap: 4px; }
.dsh-desk-schedule-connection-card input {
  font: inherit; padding: 6px 8px; border-radius: 6px; color: inherit;
  border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); background: transparent;
}
.dsh-desk-schedule-form-note { margin: 0; color: var(--dsw-alias-label-tertiary, #8a919f); font-size: 11px; }
.dsh-desk-schedule-form-ok { margin: 0; color: #2f8d5b; }
.dsh-desk-schedule-form-actions { display: flex; gap: 8px; align-items: center; }
.dsh-desk-schedule-source {
  display: flex; flex-direction: column; gap: 2px; padding: 10px 0 2px; font-size: 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
}
.dsh-desk-schedule-statusdot {
  width: 8px; height: 8px; min-width: 8px; border-radius: 50%;
  background: var(--dsw-alias-label-tertiary, #b8bec8);
}
.dsh-desk-schedule-statusdot[data-on='true'] { background: #2f9e5b; }
.dsh-desk-schedule-statusdot[data-error='true'] { background: #c2410c; }
.dsh-desk-schedule-statusdot[data-tone='warn'] { background: #b7791f; }
.dsh-desk-schedule-source-issues { display: flex; flex-direction: column; gap: 4px; padding: 6px 0 2px; }
.dsh-desk-schedule-source-error-list {
  margin: 0;
  padding-left: 16px;
  color: #c2410c;
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-schedule-connection-count { font-size: 10px; color: var(--dsw-alias-label-tertiary, #8a919f); margin-left: 6px; }
.dsh-desk-schedule-connection-form { display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); }
.dsh-desk-schedule-subscription { display: flex; flex-direction: column; gap: 2px; padding: 8px 0 4px; border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); }
.dsh-desk-schedule-subscription:first-of-type { border-top: 0; }
.dsh-desk-schedule-subscription-head { display: flex; align-items: center; gap: 6px; padding-bottom: 2px; }
.dsh-desk-schedule-subscription-head .dsh-desk-schedule-link { margin-left: auto; font-size: 11px; }
.dsh-desk-schedule-mgmt-row {
  display: flex; align-items: center; gap: 7px; min-width: 0; padding: 6px 2px;
  border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
}
.dsh-desk-schedule-mgmt-row:first-of-type { border-top: 0; }
.dsh-desk-schedule-mgmt-row[data-off='true'] .dsh-desk-schedule-mgmt-name { color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-mgmt-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }
.dsh-desk-schedule-mgmt-count { flex: none; font-size: 12px; color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-mgmt-label { flex: none; font-size: 11px; color: var(--dsw-alias-label-tertiary, #8a919f); margin-left: 6px; }
.dsh-desk-schedule-sync-hint { margin: 0 0 4px; font-size: 11px; line-height: 15px; color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-colorbutton {
  width: 12px; height: 12px; min-width: 12px; padding: 0; border: 0; border-radius: 50%;
  cursor: pointer; box-shadow: inset 0 0 0 1px rgba(0,0,0,.14);
}

@container (max-width: 760px) {
  .dsh-desk-schedule-actions { width: 100%; margin-left: 0; justify-content: flex-end; }
}
@container (max-width: 900px) {
  /* Keep all three cards side by side in a narrow panel; only the Start column tightens. */
  .dsh-desk-schedule-top { grid-template-columns: 0.3fr minmax(0, 1fr) minmax(0, 1fr); gap: 6px; }
  .dsh-desk-schedule-start { padding: 8px 7px 9px; }
  .dsh-desk-start-actions .dsh-desk-action { padding: 0 3px; gap: 2px; }
}
.dsh-desk-schedule-steps { margin: 6px 0; font-size: 12px; color: var(--dsw-alias-label-secondary, #6b7280); }
.dsh-desk-schedule-steps summary { cursor: pointer; color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-steps ol { margin: 6px 0 0 18px; padding: 0; }

/* Narrow panels: two cards + a full-width Start row, then one column on phones. */
@container (max-width: 760px) {
  .dsh-desk-schedule-top { height: auto; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .dsh-desk-schedule-start { grid-column: 1 / -1; height: auto; }
  .dsh-desk-start-actions { flex-direction: row; }
  .dsh-desk-schedule-start > header { display: flex; align-items: center; gap: 8px; }
}
@container (max-width: 560px) {
  .dsh-desk-schedule-top { grid-template-columns: minmax(0, 1fr); }
  .dsh-desk-schedule-today, .dsh-desk-schedule-upcoming { height: auto; min-height: 132px; }
  .dsh-desk-today-split { grid-template-columns: minmax(0, 1fr); }
}
`
