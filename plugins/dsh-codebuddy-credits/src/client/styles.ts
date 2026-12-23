

import { MARK_COLLAPSE_PX, STYLE_SELECTOR } from '../constants.js'


export const CCB_CLASS = Object.freeze({

  trigger: 'ccb-indicator-trigger',
  triggerHero: 'ccb-indicator-trigger-hero',
  heroAnchor: 'ccb-hero-anchor',
  indicatorButton: 'ccb-indicator-button',
  markWide: 'ccb-mark-wide',
  markNarrow: 'ccb-mark-narrow',
  panel: 'ccb-indicator-panel',
  panelHead: 'ccb-indicator-panel-head',
  panelMark: 'ccb-indicator-panel-mark',
  panelTitle: 'ccb-indicator-panel-title',
  badge: 'ccb-indicator-badge',
  caption: 'ccb-caption',
  danger: 'ccb-danger',
  divider: 'ccb-divider',
  quotaTitle: 'ccb-indicator-quota-title',
  quotaTrack: 'ccb-indicator-quota-track',
  quotaFill: 'ccb-quota-fill',
  quotaText: 'ccb-indicator-quota-text',
  creditValue: 'ccb-indicator-credit-value',
  maxRow: 'ccb-indicator-max-row',
  maxLabel: 'ccb-indicator-max-label',
  maxSwitch: 'ccb-max-switch',
  maxSwitchOn: 'ccb-max-switch-on',
  maxKnob: 'ccb-max-knob',
  modelRow: 'ccb-indicator-model-row',
  modelName: 'ccb-indicator-model-name',
  modelFacts: 'ccb-indicator-model-facts',
  featuresRow: 'ccb-indicator-features',
  featuresValue: 'ccb-indicator-features-value',

  cardRoot: 'ccb-card-root',
  cardRootHidden: 'ccb-card-root-hidden',
  cardEditor: 'ccb-card-editor',
  cardHeader: 'ccb-card-header',
  cardTitle: 'ccb-card-title',
  cardField: 'ccb-card-field',
  cardLabel: 'ccb-card-label',
  cardInput: 'ccb-card-input',
  cardError: 'ccb-card-error',
  cardHint: 'ccb-card-hint',
  cardModels: 'ccb-card-models',
  cardModelsHeader: 'ccb-card-models-header',
  cardModelRow: 'ccb-card-model-row',
  cardModelName: 'ccb-card-model-name',
  cardModelFact: 'ccb-card-model-fact',
  cardActions: 'ccb-card-actions',
  cardButton: 'ccb-card-button',
  cardButtonPrimary: 'ccb-card-button-primary',
  cardButtonSecondary: 'ccb-card-button-secondary',
  cardButtonDanger: 'ccb-card-button-danger',
  cardButtonClear: 'ccb-card-button-clear',
  cardButtonRefresh: 'ccb-card-button-refresh',
  cardNotice: 'ccb-card-notice',

  statsPill: 'ccb-session-stats-pill',
  statsLabel: 'ccb-session-stats-label',

  turnTrigger: 'ccb-turn-credit-trigger',
  turnLabel: 'ccb-turn-credit-label',

  modelLabel: 'ccb-model-label',
  modelLabelWide: 'ccb-model-label-wide',
  modelLabelMark: 'ccb-model-label-mark',
  modelLabelTrigger: 'ccb-model-label-trigger',
  modelLabelName: 'ccb-model-labelName',
  modelLabelBadge: 'ccb-model-label-badge',
  modelLabelFacts: 'ccb-model-labelFacts',
  modelLabelFactsTrigger: 'ccb-model-labelFacts-trigger',
  factTag: 'ccb-fact-tag',
  factCredits: 'ccb-fact-credits',
  factCapacity: 'ccb-fact-capacity',

  dialog: 'ccb-credit-dialog',
  dialogTitle: 'ccb-credit-dialog-title',
  dialogTitleLabel: 'ccb-credit-dialog-title-label',
  dialogAmount: 'ccb-credit-dialog-amount',
  dialogRule: 'ccb-credit-dialog-rule',
  dialogDetails: 'ccb-credit-dialog-details',
  dialogTerm: 'ccb-credit-dialog-term',
  dialogGroup: 'ccb-credit-dialog-group',
  dialogValue: 'ccb-credit-dialog-value',
  dialogModel: 'ccb-credit-dialog-model',

  busyDot: 'ccb-busy-dot',
})


export function buildIndicatorCss(): string {
  return `
.ccb-indicator-button {
  display: inline-flex; align-items: center; justify-content: center;
  height: 28px; padding: 0 8px;
  border: none; border-radius: 8px;
  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
}
.ccb-mark-wide, .ccb-mark-narrow { line-height: 1; }
.ccb-mark-wide { display: inline-flex; }
.ccb-mark-narrow { display: none; }
@container (max-width: ${MARK_COLLAPSE_PX}px) {
  .ccb-mark-wide { display: none; }
  .ccb-mark-narrow { display: inline-flex; }
  .ccb-indicator-button { padding: 0 5px; }
}
.ccb-indicator-button:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.ccb-indicator-button:focus-visible {
  outline: none; box-shadow: 0 0 0 2px var(--dsw-alias-border-l3);
}
.ccb-quota-fill { height: 100%; min-width: 4px; transition: width 220ms ease-out; background: var(--dsw-alias-button-info-hover); }
.ccb-max-switch { position: relative; flex: 0 0 auto; width: 28px; height: 16px; padding: 0; border: none; border-radius: 8px; background: var(--dsw-alias-interactive-bg-hover); cursor: pointer; transition: background 120ms ease; }
.ccb-max-switch:disabled { cursor: default; opacity: 0.6; }
.ccb-max-switch:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--dsw-alias-border-l3); }
.ccb-max-switch-on { background: var(--dsw-alias-button-info-hover); }
.ccb-max-knob { position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--dsw-alias-label-primary, #fff); transition: transform 120ms ease; }
.ccb-max-switch-on .ccb-max-knob { transform: translateX(12px); }

.ccb-indicator-trigger { display: inline-flex; position: relative; }
.ccb-indicator-trigger-hero { position: absolute; z-index: 7; }

.ccb-hero-anchor { display: none; }

.ccb-indicator-panel {
  position: fixed;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 0;
  border-radius: 20px;
  background: var(--dsw-specific-menu);
  
  backdrop-filter: var(--dsw-menu-backdrop-filter);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
  z-index: 1000;
  text-align: left;
  font-family: inherit;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ccb-indicator-panel-head {
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; font-weight: 600; line-height: 18px; margin-bottom: 6px;
}
.ccb-indicator-panel-mark { display: inline-flex; flex: 0 0 auto; font-size: 16px; line-height: 1; }

.ccb-indicator-panel-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ccb-indicator-badge {
  margin-left: auto; flex: 0 0 auto;
  padding: 0 6px; border-radius: 4px;
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px; line-height: 18px; font-weight: 500;
  white-space: nowrap; text-decoration: none; cursor: pointer;
}

.ccb-caption { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.ccb-danger { font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }
.ccb-divider { height: 1px; background: var(--dsw-alias-border-l1); }
.ccb-indicator-quota-title { font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary); }

.ccb-indicator-quota-track {
  position: relative; height: 16px; border-radius: 8px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  background-image: repeating-linear-gradient(45deg, transparent 0px, transparent 5px, var(--dsw-alias-border-l1) 5px, var(--dsw-alias-border-l1) 7px);
  overflow: hidden;
}
.ccb-indicator-quota-text {
  position: absolute; inset: 0; z-index: 1;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; line-height: 16px; white-space: nowrap;
  color: var(--dsw-alias-label-primary);
  text-shadow: 0 0 4px var(--dsw-alias-bg-layer-2);
  pointer-events: none;
}
.ccb-indicator-credit-value { color: var(--dsw-alias-state-warn-primary, #d9822b); font-weight: 600; }
.ccb-indicator-max-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ccb-indicator-max-label { font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.ccb-indicator-model-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.ccb-indicator-model-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; line-height: 20px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.ccb-indicator-model-facts { flex: 0 0 auto; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.ccb-indicator-features { display: flex; justify-content: space-between; gap: 12px; }
.ccb-indicator-features-value { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
`
}


export function buildCardCss(): string {
  return `
.ccb-card-root-hidden { display: none; }
.ccb-card-editor {
  display: flex; flex-direction: column; gap: 14px;
  padding: 14px 16px; border-radius: 12px;
  background: var(--dsw-alias-bg-module-platform);
  width: 100%; box-sizing: border-box;
}
.ccb-card-header { display: flex; align-items: baseline; gap: 8px; }
.ccb-card-title { font-size: 14px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.ccb-card-field { display: flex; flex-direction: column; gap: 6px; }
.ccb-card-label { display: inline-flex; align-items: center; gap: 10px; font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
.ccb-card-input {
  box-sizing: border-box; width: 100%; height: 32px; padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l4); border-radius: 8px;
  font: inherit; font-size: 14px; line-height: 22px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
}
.ccb-card-input:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }
.ccb-card-input::placeholder { color: var(--dsw-alias-label-dimmed); }
.ccb-card-input:disabled { opacity: 0.6; cursor: default; }
.ccb-card-error { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }
.ccb-card-hint { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }

.ccb-card-notice { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-success-primary); }
.ccb-card-models { display: flex; flex-direction: column; gap: 6px; }
.ccb-card-models-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ccb-card-model-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 12px; line-height: 18px; }
.ccb-card-model-name { color: var(--dsw-alias-label-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ccb-card-model-fact { flex: none; display: grid; grid-template-columns: 48px 44px; column-gap: 6px; justify-content: end; align-items: center; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; }
.ccb-card-actions { display: flex; justify-content: flex-end; gap: 8px; }

.ccb-card-button {
  box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
  gap: 4px; height: 36px; padding: 0 14px; border: none; border-radius: 18px;
  font: inherit; font-size: 14px; line-height: 22px; cursor: pointer;
}
.ccb-card-button-primary { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.ccb-card-button-secondary { border: 0.5px solid var(--dsw-alias-border-l3); background: transparent; color: var(--dsw-alias-label-primary); }
.ccb-card-button-danger { border: 0.5px solid var(--dsw-alias-border-l3); background: transparent; color: var(--dsw-alias-state-error-primary); }
.ccb-card-button-clear { margin-right: auto; }

.ccb-card-button-refresh {
  height: 28px; padding: 0 10px; font-size: 12px; line-height: 18px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  background: transparent; color: var(--dsw-alias-label-primary);
}

li:has(.ccb-card-root) > div:first-child:not(:has(> span:last-child)) { display: none; }
`
}


export function buildStatsCss(): string {

  const pillRadius = 'var(--dsw-radius-sm)'
  const pillFontSize = 'calc(var(--dsh-content-font-size-secondary, 13px) - 1px)'
  const pillLineHeight = 'calc(20px + var(--dsh-content-font-delta-secondary, 0px))'
  return `
.ccb-session-stats-pill {
  display: inline-flex; align-items: center; gap: 6px;
  box-sizing: border-box; max-width: 100%;
  padding: 1px 8px; border: none;
  border-radius: ${pillRadius};
  background: transparent; color: var(--dsw-alias-label-tertiary);
  font: inherit; font-variant-numeric: tabular-nums;
  font-size: ${pillFontSize};
  line-height: ${pillLineHeight};
  white-space: nowrap; cursor: pointer;
}
.ccb-session-stats-pill svg {
  width: 14px; height: 14px; flex: none;
}
.ccb-session-stats-pill:hover, .ccb-session-stats-pill[aria-expanded="true"] {
  background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary);
}
.ccb-session-stats-label {
  min-width: 0; overflow: hidden; text-overflow: ellipsis;
}
`
}


export function buildTurnCreditCss(): string {
  return `
.ccb-turn-credit-trigger {
  display: inline-flex; align-items: center; gap: 6px; min-width: 0;
  height: calc(28px + var(--dsh-content-font-delta, 0px));
  padding: 6px 8px; border: none; border-radius: 28px;
  background: transparent; color: var(--dsw-alias-label-tertiary);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  font-variant-numeric: tabular-nums;
  line-height: calc(24px + var(--dsh-content-font-delta, 0px));
  white-space: nowrap; cursor: pointer;
}
.ccb-turn-credit-trigger svg {
  width: calc(15px + var(--dsh-content-font-delta, 0px)); height: calc(15px + var(--dsh-content-font-delta, 0px)); flex: none;
}
.ccb-turn-credit-trigger:hover, .ccb-turn-credit-trigger[aria-expanded="true"] {
  background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary);
}
.ccb-turn-credit-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 480px) {
  .ccb-turn-credit-trigger { justify-content: center; width: calc(28px + var(--dsh-content-font-delta, 0px)); padding: 6px; }
  .ccb-turn-credit-label { display: none; }
}
`
}


export function buildModelLabelCss(): string {
  return `
.ccb-model-label { display: inline-flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; }
.ccb-model-label-wide { display: flex; width: 100%; }
.ccb-model-label-wide .ccb-model-labelName { flex: 1 1 auto; }
.ccb-model-label-trigger { gap: 4px; vertical-align: top; }
.ccb-model-label-mark { flex: none; display: inline-flex; align-items: center; }
.ccb-model-labelName { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ccb-model-label-badge { flex: none; }
.ccb-model-labelFacts { flex: none; display: grid; grid-template-columns: 48px 44px; column-gap: 6px; justify-content: end; align-items: center; color: var(--dsw-alias-label-caption); font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; }
.ccb-model-labelFacts-trigger { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; line-height: 16px; }
.ccb-model-labelFacts-trigger .ccb-fact-tag { width: auto; height: 18px; padding: 0 5px; font-size: 11px; line-height: 16px; white-space: nowrap; }
.ccb-fact-tag { box-sizing: border-box; justify-content: center; width: 100%; }
.ccb-fact-credits { grid-column: 1; }
.ccb-fact-capacity { grid-column: 2; }
`
}


export function buildCreditDialogCss(): string {
  return `
.ccb-credit-dialog {
  position: fixed;
  z-index: 1100;
  box-sizing: border-box;
  
  width: max-content;
  min-width: min(300px, calc(100vw - 24px));
  max-width: min(440px, calc(100vw - 24px));
  padding: 16px;
  border: 0;
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-specific-menu);
  
  backdrop-filter: var(--dsw-menu-backdrop-filter);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  cursor: default;
  max-height: calc(100dvh - 12px - max(12px, var(--dsh-frame-overlay-top, 12px)));
  overflow-x: hidden;
  overflow-y: auto;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
  position-area: none;
  top: max(12px, var(--dsh-frame-overlay-top, 12px));
  bottom: max(12px, calc(anchor(top) + 8px));
  left: max(12px, anchor(left));
  right: 12px;
  position-try-fallbacks: --ccb-stat-window, --ccb-stat-opposite, --ccb-stat-wide-opposite, --ccb-stat-tall, --ccb-stat-viewport;
  align-self: end;
  justify-self: start;
  height: fit-content;
  min-height: 0;
  margin: 0;
}

@position-try --ccb-stat-window {
  position-area: none;
  top: max(12px, var(--dsh-frame-overlay-top, 12px));
  bottom: max(12px, calc(anchor(top) + 8px));
  left: 12px;
  right: 12px;
  margin: 0;
  align-self: safe end;
  justify-self: safe end;
}

@position-try --ccb-stat-opposite {
  top: max(12px, calc(anchor(bottom) + 8px));
  bottom: 12px;
  align-self: start;
}
@position-try --ccb-stat-wide-opposite {
  top: max(12px, calc(anchor(bottom) + 8px));
  bottom: 12px;
  left: 12px;
  right: 12px;
  align-self: start;
  justify-self: safe end;
}

@position-try --ccb-stat-tall {
  position-area: none;
  top: max(12px, var(--dsh-frame-overlay-top, 12px));
  bottom: 12px;
  left: max(12px, anchor(left));
  right: 12px;
  margin: 0;
  align-self: safe start;
  justify-self: start;
}

@position-try --ccb-stat-viewport {
  position-area: none;
  inset: max(12px, var(--dsh-frame-overlay-top, 12px)) 12px 12px;
  margin: 0;
  align-self: safe start;
  justify-self: safe end;
}

.ccb-credit-dialog-title {
  display: flex; justify-content: space-between; gap: 16px;
  margin-bottom: 8px;
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}

.ccb-credit-dialog-title-label { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.ccb-credit-dialog-amount { font-variant-numeric: tabular-nums; }
.ccb-credit-dialog-rule { margin-bottom: 10px; border-top: 0.5px solid var(--dsw-alias-border-l2); }

.ccb-credit-dialog-details {
  display: grid;
  grid-template-columns: minmax(76px, auto) minmax(0, 1fr);
  gap: 6px 16px;
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
}
.ccb-credit-dialog-term { margin: 0; min-width: 0; }

.ccb-credit-dialog-group { margin: 0; min-width: 0; grid-column: 1 / -1; padding-top: 4px; }
.ccb-credit-dialog-value { margin: 0; min-width: 0; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; text-align: right; }

.ccb-credit-dialog-model { margin: 0; min-width: 0; overflow-wrap: anywhere; }
`
}


export function buildBusyDotCss(): string {
  return `
.ccb-busy-dot { display: inline-flex; align-items: center; }
`
}


export function buildCodeBuddyCss(): string {
  return [
    buildIndicatorCss(),
    buildCardCss(),
    buildStatsCss(),
    buildTurnCreditCss(),
    buildModelLabelCss(),
    buildCreditDialogCss(),
    buildBusyDotCss(),
  ].join('\n')
}


export function injectCodeBuddyStyles(): HTMLStyleElement {
  const css = buildCodeBuddyCss()
  const existing = document.querySelector<HTMLStyleElement>(STYLE_SELECTOR)
  if (existing !== null) {
    if (existing.textContent !== css) existing.textContent = css
    return existing
  }
  const style = document.createElement('style')
  style.setAttribute('data-dsh-codebuddy-credits', '')
  style.textContent = css
  document.head.appendChild(style)
  return style
}
