export const FILE_EDIT_CSS = `
.dsh-desk-edit {
  container-type: inline-size;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 10px 12px 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
}
.dsh-desk-edit-head {
  display: flex;
  flex-direction: column;
  flex: none;
  gap: 6px;
  padding-bottom: 8px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
}
.dsh-desk-edit-headrow {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.dsh-desk-edit-modebar {
  gap: 8px;
}
.dsh-desk-edit-modes {
  flex: 0 1 260px;
  min-width: 0;
}
.dsh-desk-edit-modes [role='tab'] {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-desk-edit-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.dsh-desk-edit-status {
  flex: none;
  color: var(--dsw-alias-label-caption, #8a919f);
  font-size: 11px;
  white-space: nowrap;
}
.dsh-desk-edit-status[data-state='unsaved'] {
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-edit-readonly,
.dsh-desk-edit-mixed,
.dsh-desk-edit-notice {
  flex: none;
  margin: 8px 2px 0;
  color: var(--dsw-alias-label-caption, #8a919f);
  line-height: 1.5;
}
.dsh-desk-edit-notice {
  padding: 6px 9px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.03));
  color: var(--dsw-alias-label-secondary, #4e5969);
}
.dsh-desk-edit-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  padding: 10px 2px 12px;
  overflow: hidden;
}
.dsh-desk-edit-body[data-view='split'] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: stretch;
}
.dsh-desk-edit-annotate {
  display: flex;
  flex: 1;
  min-height: 0;
  padding-top: 10px;
}
.dsh-desk-edit-annotate .dsh-desk-review {
  flex: 1;
  height: auto;
  min-height: 0;
  padding: 0;
}
.dsh-desk-edit-textarea {
  flex: 1;
  box-sizing: border-box;
  width: 100%;
  min-height: 0;
  resize: none;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  padding: 10px 12px;
  outline: none;
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  color: inherit;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.65;
  tab-size: 2;
}
.dsh-desk-edit-textarea:focus-visible {
  border-color: var(--dsw-alias-state-business-primary, #4176e6);
  box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-edit-textarea[readonly] {
  opacity: 0.82;
}
.dsh-desk-edit-preview {
  flex: 1;
  box-sizing: border-box;
  min-height: 0;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  padding: 10px 12px;
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  color: inherit;
  font-size: 13px;
  line-height: 1.65;
  overflow: auto;
}
.dsh-desk-edit-pre {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.65;
}
.dsh-desk-edit-error-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.dsh-desk-edit-conflict {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
}
.dsh-desk-edit-diff {
  max-height: 46vh;
  overflow: auto;
}
.dsh-desk-edit-tabtitle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.dsh-desk-edit-tabdot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary, #4176e6);
}
`
