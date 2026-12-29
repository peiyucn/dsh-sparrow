export const FILE_EDIT_BODY_CSS = `.dsh-desk-edit-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 10px 2px 12px;
  overflow: hidden;
}
.dsh-desk-edit-body[data-compare='true'] {
  flex-direction: row;
  gap: 8px;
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
.dsh-desk-edit-shell {
  position: relative;
  display: flex;
  flex: 1;
  align-items: stretch;
  min-height: 0;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
}
.dsh-desk-edit-shell:focus-within {
  border-color: var(--dsw-alias-state-business-primary, #4176e6);
  box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-edit-linenos {
  flex: none;
  box-sizing: border-box;
  min-width: 3.2em;
  padding: 10px 8px 10px 10px;
  overflow: hidden;
  text-align: right;
  color: var(--dsw-alias-label-caption, #8a919f);
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.65;
  font-variant-numeric: tabular-nums;
  user-select: none;
  white-space: pre;
}
.dsh-desk-edit-lineno {
  display: block;
  height: calc(1em * 1.65);
  line-height: inherit;
  overflow: hidden;
}
.dsh-desk-edit-mirror {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
  box-sizing: border-box;
  padding: 10px 12px 10px 6px;
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.65;
  tab-size: 2;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}
.dsh-desk-edit-mirror > div {
  min-height: calc(1em * 1.65);
}
.dsh-desk-edit-textarea {
  flex: 1;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 0;
  resize: none;
  border: 0;
  border-radius: 0;
  padding: 10px 12px 10px 6px;
  outline: none;
  background: transparent;
  color: inherit;
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.65;
  tab-size: 2;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  overflow-y: auto;
  overflow-x: hidden;
}
.dsh-desk-edit-textarea[readonly] {
  opacity: 0.82;
}
.dsh-desk-edit-shell:has(.dsh-desk-edit-textarea[readonly]) .dsh-desk-edit-linenos {
  opacity: 0.82;
}
.dsh-desk-edit-preview {
  flex: 1;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  color: inherit;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.7;
}
.dsh-desk-edit-preview-frontmatter {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0 0 8px;
  padding: 8px 10px;
  border: 0.5px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
}
.dsh-desk-edit-preview-field {
  display: flex;
  gap: 8px;
  min-width: 0;
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-edit-preview-field dt {
  flex: none;
  min-width: 56px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-edit-preview-field dd {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary, #6b7280);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-desk-edit-preview-markdown {
  min-width: 0;
  overflow-wrap: break-word;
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

.dsh-desk-edit-dialog .dsh-desk-edit-pending-clear {
  color: var(--dsw-alias-state-error-primary, #c62828);
  background: transparent;
}
@media (hover: hover) {
  .dsh-desk-edit-dialog .dsh-desk-edit-pending-clear:hover:not(:disabled) {
    color: var(--dsw-alias-state-error-primary, #c62828);
    background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 10%, transparent);
  }
}
.dsh-desk-edit-dialog .dsh-desk-edit-pending-clear[data-armed='true'] {
  color: var(--dsw-alias-state-error-primary, #c62828);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 16%, transparent);
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 45%, transparent);
}
@media (hover: hover) {
  .dsh-desk-edit-dialog .dsh-desk-edit-pending-clear[data-armed='true']:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 22%, transparent);
  }
}
`
