export const NOTEBOOK_LIST_CSS = `

.dsh-desk-notebook-card {
  box-sizing: border-box;
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  min-height: 0;
  max-height: 100%;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
}
.dsh-desk-notebook-cardhead {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-desk-notebook-cardhead-title {
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
}
.dsh-desk-notebook-cardhead-hint {
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-notebook-cardhead-usage {
  margin-left: 0;
}
.dsh-desk-notebook-rows {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}
.dsh-desk-notebook-row {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 10px;
  border-top: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-desk-notebook-row:nth-child(1) {
  border-top: 0;
}
.dsh-desk-notebook-rowbody {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}
button.dsh-desk-notebook-rowbody {
  cursor: pointer;
}
.dsh-desk-notebook-rowline {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dsh-desk-notebook-listhead,
.dsh-desk-notebook-rowline-file {
  display: grid;
  grid-template-columns: minmax(0, 28%) minmax(0, 1fr) 124px 124px minmax(0, auto);
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dsh-desk-notebook-listhead {
  flex: none;
  padding: 4px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-notebook-listhead > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-desk-notebook-rowname {
  display: flex;
  flex: 0 0 34%;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.dsh-desk-notebook-rowtitle {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 13px;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-desk-notebook-rowsuffix {
  flex: none;
  box-sizing: border-box;
  padding: 0 4px;
  border: 1px solid var(--dsw-alias-border-l2, #d5d9e0);
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-2, #f5f6f8);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-family: var(--dsw-font-mono, ui-monospace, monospace);
  font-size: 10px;
  line-height: 14px;
}
.dsh-desk-notebook-rowpath {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-desk-notebook-rowmeta {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
}
.dsh-desk-notebook-rowdate {
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-desk-notebook-rowtime {
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dsh-desk-notebook-rowaction {
  display: inline-flex;
  flex: none;
  align-items: center;
}
.dsh-desk-notebook-empty {
  margin: 0;
  padding: 14px 12px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 13px;
  line-height: 20px;
}
.dsh-desk-notebook-hint {
  margin: 0;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 13px;
  line-height: 20px;
}
.dsh-desk-notebook-pager {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
  min-height: 28px;
}
.dsh-desk-notebook-pagerstatus {
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}

@container (max-width: 860px) {
  .dsh-desk-notebook-listhead,
  .dsh-desk-notebook-rowline-file {
    grid-template-columns: minmax(0, 1fr) 124px 124px auto;
  }
  .dsh-desk-notebook-listhead-path,
  .dsh-desk-notebook-rowline-file .dsh-desk-notebook-rowpath {
    display: none;
  }
}
@container (max-width: 560px) {
  .dsh-desk-notebook-listhead,
  .dsh-desk-notebook-rowline-file {
    grid-template-columns: minmax(0, 1fr) 112px 112px auto;
    gap: 6px;
  }
}

`
