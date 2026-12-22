export const SCHEDULE_DETAIL_CSS = `/* event detail: fixed card anchored at the click point (not a page) */
.dsh-desk-schedule-detail-card {
  position: fixed; z-index: 50; box-sizing: border-box;
  max-height: 70vh; display: flex; flex-direction: column; gap: 8px;
  padding: 12px 14px; font-size: 12px; overflow-y: auto;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
  border-radius: 10px;
  box-shadow: 0 10px 32px rgba(0, 0, 0, .22);
}
.dsh-desk-schedule-detail-card header { display: flex; align-items: center; gap: 7px; }
.dsh-desk-schedule-detail-card h3 {
  margin: 0; font-size: 13px; font-weight: 600; flex: 1; min-width: 0;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.dsh-desk-schedule-detail-source { margin: 0; font-size: 11px; color: var(--dsw-alias-label-tertiary, #8a919f); overflow-wrap: anywhere; }
.dsh-desk-schedule-detail-card dl { display: grid; grid-template-columns: auto 1fr; gap: 5px 12px; margin: 0; }
.dsh-desk-schedule-detail-card dt { color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-detail-card dd { margin: 0; }
.dsh-desk-schedule-detail-desc { white-space: pre-wrap; max-height: 96px; overflow-y: auto; }
.dsh-desk-schedule-detail-card footer { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding-top: 2px; border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); }
/* People facts: the count is the default view, the full list opens on demand. */
.dsh-desk-schedule-detail-people { overflow-wrap: anywhere; }
.dsh-desk-schedule-detail-people > p { margin: 2px 0 0; overflow-wrap: anywhere; line-height: 1.45; }
.dsh-desk-schedule-people-list { display: flex; flex-wrap: wrap; gap: 4px 10px; }
.dsh-desk-schedule-people-list > span { color: var(--dsw-alias-label-secondary, #4e5969); overflow-wrap: anywhere; }
.dsh-desk-schedule-people-toggle {
  display: inline-flex; align-items: baseline; gap: 6px; border: 0; background: none; padding: 0;
  color: inherit; font: inherit; cursor: pointer;
}
.dsh-desk-schedule-people-toggle:hover .dsh-desk-schedule-people-action { text-decoration: underline; }
.dsh-desk-schedule-people-action { color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); font-size: 11px; }
.dsh-desk-schedule-readonly { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8a919f); }

`
