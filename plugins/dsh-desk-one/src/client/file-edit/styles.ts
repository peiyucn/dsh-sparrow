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
  flex: none;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 8px;
  box-sizing: border-box;
  min-height: 40px;
  padding: 6px 8px 6px 10px;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 34%, var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1)));
  border-radius: var(--dsw-radius-md, 12px);
  background: linear-gradient(120deg,
    color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 14%, var(--dsw-alias-bg-layer-2, #f5f6f8)),
    color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 4%, var(--dsw-alias-bg-layer-1, #f9fafb)));
  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6);
}
.dsh-desk-edit-brand {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 26px;
}
.dsh-desk-edit-brand svg {
  display: block;
}
.dsh-desk-edit-brandlabel {
  flex: none;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-weight: 600;
  font-size: var(--dsh-content-font-size-secondary, 13px);
  white-space: nowrap;
}
.dsh-desk-edit-modes {
  flex: 0 1 150px;
  min-width: 112px;
}
.dsh-desk-edit-modes [role='tab'] {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-desk-edit-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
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
.dsh-desk-edit-status[data-state='readonly'] {
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-desk-edit-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 10px 2px 12px;
  overflow: hidden;
}
.dsh-desk-edit-annotate {
  display: flex;
  flex: 1;
  min-height: 0;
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
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--dsh-content-font-size, 14px);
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
