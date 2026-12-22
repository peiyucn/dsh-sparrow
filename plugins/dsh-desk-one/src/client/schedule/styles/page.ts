export const SCHEDULE_PAGE_CSS = `
.dsh-desk-schedule {
  container-type: inline-size;
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  padding: calc(var(--dsh-desk-header-h) + 8px) var(--dsh-desk-content-inline) 14px;
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-schedule-page {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  padding: calc(var(--dsh-desk-header-h) + 10px) var(--dsh-desk-content-inline) 18px;
  box-sizing: border-box;
}

`
