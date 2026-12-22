export const REVIEW_FRAME_CSS = `
.dsh-desk-review {
  container-type: inline-size;
  --dsh-desk-annotation-accent: var(--dsw-alias-state-warn-primary, #f59e0b);
  --dsh-desk-annotation-ink: var(--dsw-alias-state-warn-label, #dd8629);
  --dsh-desk-annotation-soft: var(--dsw-alias-state-warn-tertiary, #fef5e7);
  --dsh-desk-annotation-on-accent: var(--dsw-static-neutral-1000, #1f2329);
  --dsh-desk-review-bar-h: 36px;
  --dsh-desk-review-bar-bottom: 18px;
  /* Scroll-end clearance for the floating bar: the last line must rest ABOVE the buttons so it can
     still be selected and annotated, while mid-scroll content continues under the glass. */
  --dsh-desk-review-bar-clear: calc(var(--dsh-desk-review-bar-h) + var(--dsh-desk-review-bar-bottom) + 14px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;
  height: 100%;
  min-height: 0;
  padding: 10px 12px 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
}
/* Review entry marks: the sidebar Session-row mark and the official document-preview header action
   both use the Desk One glyph (「✦」) in the official business blue, no filled badge. The official
   Session row owns the 16px leading cell and swaps in a status dot for busy rows, so the mark
   stays purely decorative. */
.dsh-desk-review-session-mark {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
/* Busy rows replace the leading cell with the official status dot, so the same mark rides the
   trailing cell (one pixel smaller) while a review Session runs or waits for input. */
.dsh-desk-review-session-mark-trailing {
  width: 14px;
  height: 14px;
}
.dsh-desk-review-session-mark-clear {
  appearance: none;
  border: 0;
  padding: 0;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  font: inherit;
}
.dsh-desk-review-session-mark-clear:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.05));
}
/* The document-preview header entry is one compact control matching the official sibling buttons:
   24px tall, a hairline drawn INSIDE the box (inset shadow, no outer border), a 16px glyph. The
   names are prefixed "entry"/"tool" so the pane-floor bar below (.dsh-desk-review-split) can
   never restyle this row. */
.dsh-desk-review-header-actions {
  display: inline-flex;
  flex: none;
  align-self: center;
  margin-left: 6px;
}
.dsh-desk-review-entry {
  display: inline-flex;
  align-items: stretch;
  box-sizing: border-box;
  height: 24px;
  gap: 0;
  border-radius: var(--dsw-radius-sm);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l4, #4a4d52);
  overflow: hidden;
}
.dsh-desk-review-tool {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 26px;
  height: 100%;
  padding: 3px 5px;
  color: inherit;
  line-height: 1;
  background: transparent;
  border: none;
  border-radius: 0;
  cursor: pointer;
}
.dsh-desk-review-tool svg {
  width: 16px;
  height: 16px;
  display: block;
}
.dsh-desk-review-tool:disabled {
  cursor: default;
  opacity: 0.4;
}
@media (hover: hover) {
  .dsh-desk-review-tool:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  }
}
.dsh-desk-review-tool:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6));
  outline-offset: -2px;
}

/* Frontmatter block: quiet metadata card above the page content (raw frontmatter is stripped from body). */
.dsh-desk-review-frontmatter {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0 0 8px;
  padding: 8px 10px;
  border: 0.5px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
}
.dsh-desk-review-field {
  display: flex;
  gap: 8px;
  min-width: 0;
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-review-field dt {
  flex: none;
  min-width: 56px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-review-field dd {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary, #6b7280);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The notebook-area tab glyph before the review tab title, so the review tab and the 笔记 tab match. */
.dsh-desk-review-tabicon {
  display: inline-flex;
  flex: 0 0 auto;
  margin-right: 4px;
  vertical-align: middle;
}
.dsh-desk-review-tabicon svg {
  flex: none;
}

/* Mirrors the official document-preview header: 38px row, official viewer-tool button, hairline. */
.dsh-desk-review-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  height: 38px;
  padding: 0 6px 0 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12));
}
.dsh-desk-review-path {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 600;
}
.dsh-desk-review-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  padding: 10px 2px 12px;
  overflow: hidden;
}
`
