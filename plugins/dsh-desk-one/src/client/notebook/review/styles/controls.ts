export const REVIEW_CONTROLS_CSS = `.dsh-desk-review-annohead {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.dsh-desk-review-annorange {
  color: var(--dsh-desk-annotation-ink);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.dsh-desk-review-annoquote {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-caption, #8a919f);
  font-size: 10px;
}
.dsh-desk-review-float {
  position: absolute;
  z-index: 50;
  pointer-events: auto;
  padding: 4px 10px;
  border: 0;
  border-radius: 999px;
  background: var(--dsh-desk-annotation-accent);
  color: var(--dsh-desk-annotation-on-accent);
  font: inherit;
  font-size: 11px;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: var(--dsw-elevation-prominent, 0 4px 12px rgba(0, 0, 0, 0.2));
}
/* The element also carries .dsh-desk-action, whose generic hover would paint it white; keep the
   annotation orange and deepen it on hover. */
.dsh-desk-review-float:hover {
  background: color-mix(in srgb, var(--dsh-desk-annotation-accent) 86%, #000000);
}
.dsh-desk-review-difftag {
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
/* The collapsed "本轮改动" row renders the tags side by side; keep a readable gap from the title
   text and between the two tags. */
.dsh-desk-review-difftags {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
}
.dsh-desk-review-difftag-plus {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #3a9a5b) 16%, transparent);
  color: var(--dsw-alias-state-success-primary, #3a9a5b);
}
.dsh-desk-review-difftag-minus {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c0503f) 16%, transparent);
  color: var(--dsw-alias-state-error-primary, #c0503f);
}

.dsh-desk-review-float {
  padding: 2px 10px;
  font-size: 11px;
  border-radius: 999px;
}
.dsh-desk-review-rendered {
  position: relative;
  flex: 1;
  box-sizing: border-box;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px var(--dsh-desk-review-bar-clear);
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-1, rgba(0, 0, 0, 0.02));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.7;
}
.dsh-desk-edit-annotate .dsh-desk-review-rendered {
  border-color: var(--dsh-desk-annotation-accent);
  box-shadow: 0 0 0 1px var(--dsh-desk-annotation-accent);
}

/* Official composer-pill reading: transparent, centred pills on the pane floor. */
.dsh-desk-review-bar {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: var(--dsh-desk-review-bar-bottom);
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: var(--dsh-desk-review-bar-h);
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  pointer-events: none;
}
/* Fade the last lines into the pane ground, mirroring the official @ / slash composer lists. */
.dsh-desk-review::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: calc(var(--dsh-desk-review-bar-h) + var(--dsh-desk-review-bar-bottom) + 24px);
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(
    to top,
    var(--dsw-alias-bg-base, #151517) 18%,
    color-mix(in srgb, var(--dsw-alias-bg-base, #151517) 72%, transparent) 55%,
    transparent 100%
  );
}
.dsh-desk-review-bar > * {
  pointer-events: auto;
}
/* Split action controls: official task-page create-button geometry (main label + chevron menu)
   painted with the OFFICIAL primary-button tokens. In the dark theme that token is the near-white
   primary fill with dark ink (the clean white the rest of the app uses); no hand-made glass. */
.dsh-desk-review-split {
  display: inline-flex;
  flex: 0 1 auto;
  align-items: stretch;
  box-sizing: border-box;
  min-width: 0;
  height: var(--dsh-desk-review-bar-h);
  border-radius: 999px;
  background: var(--dsw-alias-button-primary-fill, #4176e6);
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
  font-size: 13px;
  line-height: 20px;
}
.dsh-desk-review-split-main,
.dsh-desk-review-split-arrow {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  height: 100%;
  margin: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.dsh-desk-review-split-main {
  gap: 8px;
  min-width: 0;
  padding: 0 12px 0 16px;
  border-radius: 999px 0 0 999px;
}
.dsh-desk-review-split-icon {
  display: inline-flex;
  flex: none;
}
.dsh-desk-review-split-icon svg {
  width: 16px;
  height: 16px;
}
.dsh-desk-review-split-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.dsh-desk-review-split-count {
  flex: none;
  color: color-mix(in srgb, currentColor 68%, transparent);
  font-size: 12px;
}
.dsh-desk-review-split > .dsh-desk-review-difftag,
.dsh-desk-review-split-main > .dsh-desk-review-difftag {
  flex: none;
}
.dsh-desk-review-split-arrow {
  flex: none;
  justify-content: center;
  width: 34px;
  padding: 0;
  border-left: 0.5px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 0 999px 999px 0;
}
.dsh-desk-review-split-arrow svg {
  width: 15px;
  height: 15px;
  color: inherit;
}
.dsh-desk-review-split-arrow[aria-expanded='true'] {
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.dsh-desk-review-split-main:hover,
.dsh-desk-review-split-arrow:hover,
.dsh-desk-review-split-arrow[aria-expanded='true'] {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.dsh-desk-review-split:has(.dsh-desk-review-split-main:hover),
.dsh-desk-review-split:has(.dsh-desk-review-split-arrow:hover) {
  background: var(--dsw-alias-button-primary-hover, #3568d4);
}
.dsh-desk-review-split-main:focus-visible,
.dsh-desk-review-split-arrow:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6);
  outline-offset: 2px;
}
.dsh-desk-review-split-main:disabled {
  cursor: default;
  opacity: 0.4;
}
.dsh-desk-review-split-main:disabled:hover {
  background: transparent;
}
@container (max-width: 430px) {
  .dsh-desk-review-bar {
    left: 8px;
    right: 8px;
    gap: 6px;
  }
  .dsh-desk-review-split-main {
    gap: 6px;
    padding: 0 10px;
  }
  .dsh-desk-review-split-arrow {
    width: 26px;
  }
}
`
