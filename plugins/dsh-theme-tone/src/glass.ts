import {
  ABOVE_CONTENT_Z_INDEX,
  PLAIN_ATTR,
  RIGHT_PANEL_ATTR,
} from './constants.js'
import { BACKDROP_GRADIENTS, DITHER_SIZE, DITHER_TILE } from './backdrop.js'

export const HEADER_HEIGHT_PX = 76

export const COMPOSER_BLUR = 'blur(16px) saturate(105%) brightness(1.14)'

export const GLASS_BLUR = 'blur(24px) saturate(170%) brightness(1.04)'

export const BAR_FILL_ALPHA = 0.54

export const BAR_GOLD_PERCENT = 85

export const COMPOSER_VEIL_PERCENT = 62

export const COMPOSER_LIFT_PERCENT = 40

export const COMPOSER_VEIL_PERCENT_LIGHT = 60

export const COMPOSER_CORE_WIDTH_PX = 1.5

export const COMPOSER_BLOOM_WIDTH_PX = 5

export const COMPOSER_CORE_ALPHA = 0.08
export const COMPOSER_CORE_ALPHA_LIGHT = 0.05

const P = `body:not([${PLAIN_ATTR}])`


export const PANEL_BAND_PX = 38


function viewportLight(position: string, size = '100vw 100vh'): string {
  return `  background-image: ${BACKDROP_GRADIENTS};
  background-size: ${size};
  background-position: ${position};
  background-repeat: no-repeat;`
}


function darkGlassFilm(): string {
  return `  background-color: color-mix(in srgb,
    color-mix(in srgb, var(--dsw-alias-bg-base) ${100 - COMPOSER_LIFT_PERCENT}%, var(--dsw-alias-bg-layer-3) ${COMPOSER_LIFT_PERCENT}%) ${COMPOSER_VEIL_PERCENT}%,
    transparent);
  backdrop-filter: ${COMPOSER_BLUR};`
}


function barGlass(): string {
  const top = `color-mix(in srgb, var(--dsh-theme-tone-top, transparent) ${BAR_GOLD_PERCENT}%, transparent)`
  const left = `color-mix(in srgb, var(--dsh-theme-tone-left, transparent) ${BAR_GOLD_PERCENT}%, transparent)`
  return `  background-color: color-mix(in srgb, var(--dsw-alias-bg-base) ${BAR_FILL_ALPHA * 100}%, transparent);
  backdrop-filter: ${GLASS_BLUR};
  
  background-image:
    radial-gradient(ellipse 80vw 45vh at 50% -10vh, ${top}, transparent var(--dsh-theme-tone-top-stop, 62%)),
    radial-gradient(ellipse 38vw 58vh at 0% -6vh, ${left}, transparent 68%);
  background-size: 100vw 100vh, 100vw 100vh;
  background-position: 0 0, 0 0;
  background-repeat: no-repeat, no-repeat;
  background-attachment: fixed, fixed;`
}


function composerEdgeLight(coreAlpha: number): string {
  const a = coreAlpha
  const stops = `rgba(255, 255, 255, ${a}) 0%, rgba(255, 255, 255, ${a * 0.4}) 34%, rgba(255, 255, 255, ${a * 0.1}) 70%, rgba(255, 255, 255, 0) 100%`
  const c = COMPOSER_CORE_WIDTH_PX
  const b = COMPOSER_BLOOM_WIDTH_PX
  return `radial-gradient(ellipse 52% ${b}px at 50% 0, ${stops}),
    radial-gradient(ellipse 52% ${b}px at 50% 100%, ${stops}),
    radial-gradient(ellipse ${b}px 52% at 0 50%, ${stops}),
    radial-gradient(ellipse ${b}px 52% at 100% 50%, ${stops}),
    radial-gradient(ellipse 26% ${c}px at 50% 0, rgba(255, 255, 255, ${a * 0.9}), transparent 100%),
    radial-gradient(ellipse 26% ${c}px at 50% 100%, rgba(255, 255, 255, ${a * 0.9}), transparent 100%),
    radial-gradient(ellipse ${c}px 26% at 0 50%, rgba(255, 255, 255, ${a * 0.9}), transparent 100%),
    radial-gradient(ellipse ${c}px 26% at 100% 50%, rgba(255, 255, 255, ${a * 0.9}), transparent 100%)`
}


function composerEdgeWash(alpha: number): string {
  return `inset 1px 1px 2px rgba(255, 255, 255, ${alpha}),
    inset 3px 2px 9px -5px rgba(255, 255, 255, ${alpha * 0.9}),
    inset -2px 0 9px -6px rgba(255, 255, 255, ${alpha * 0.28}),
    inset 0 -2px 9px -6px rgba(255, 255, 255, ${alpha * 0.18})`
}


function composerMaterial(): string {
  return `${darkGlassFilm()}
  background-image: ${composerEdgeLight(COMPOSER_CORE_ALPHA)};
  background-repeat: no-repeat;
  
  box-shadow:
    0 16px 36px -24px rgba(0, 0, 0, 0.55),
    0 8px 20px -12px rgba(0, 0, 0, 0.38),
    0 2px 8px -4px rgba(0, 0, 0, 0.26),
    0 1px 2px rgba(0, 0, 0, 0.30),
    ${composerEdgeWash(0.08)};`
}

const OBJECT_FIT_LIGHT = viewportLight('0 0', '100% 100%')


export const SEAT_BAND_PX = 48
export const OVERLAY_FADE_PX = 48


const STACK_GAP = 'var(--dsh-composer-stack-gap, 6px)'

const DOCK_CARDS = `:is([data-testid='todo-panel'], [data-queue-dock], [data-goal-bar], .timeline-dock)`


function groundRepaint(): string {
  return `  background-color: var(--dsw-alias-bg-base);
  background-image: ${BACKDROP_GRADIENTS}, ${DITHER_TILE};
  background-size: auto, auto, auto, ${DITHER_SIZE};
  background-attachment: fixed;
  background-repeat: no-repeat, no-repeat, no-repeat, repeat;`
}

const RP = `[${RIGHT_PANEL_ATTR}][data-sidebar-right-open] [data-dockkit-pane]`

const PANEL_HEADERS = [
  `${P} ${RP} [data-files-page] > *:first-child`,
  `${P} ${RP} [data-textpreview-state='unsupported'] > *:first-child`,
  `${P} ${RP} [data-textpreview-state='directory'] > *:first-child`,
  `${P} ${RP} [data-textpreview-state='loading'] > *:first-child`,
  `${P} ${RP} [data-textpreview-state='text'] > *:first-child:not([data-textpreview-changed]):not([data-textpreview-meta-failed])`,
  `${P} ${RP} [data-textpreview-state='text'] > [data-textpreview-changed] + *`,
  `${P} ${RP} [data-textpreview-state='text'] > [data-textpreview-meta-failed] + *`,
].join(',\n')


const LIFTED_SCROLLS = [
  `${P} ${RP} [data-files-page] [data-files-body]`,
  `${P} ${RP} [data-textpreview-state='text'] [data-textpreview-body]:not(:has([data-code-preview]))`,
  `${P} ${RP} [data-textpreview-state='unsupported'] [data-textpreview-body]`,
].join(',\n')

const LIFTED_TRACKS = LIFTED_SCROLLS.split(',\n').map(selector => `${selector}::-webkit-scrollbar-track`).join(',\n')

export function buildGlassCss(): string {
  return `
${P} [data-phase='active'] { position: relative; }
${P} [data-phase='active'] [data-slot='conversation.header'] > header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: ${ABOVE_CONTENT_Z_INDEX};
}

${P} [data-phase='active'] [data-slot='conversation.header'] > header::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
${barGlass()}
}
${P} [data-phase='active'] [data-conversation-scroll] {
  padding-top: ${HEADER_HEIGHT_PX}px;
}
${P} [data-phase='active'] [data-conversation-scroll]::-webkit-scrollbar-track {
  margin: calc(${HEADER_HEIGHT_PX}px + 2px) 2px 2px;
}
${P} [data-phase='active'] [data-width-handle] {
  top: ${HEADER_HEIGHT_PX}px;
}


${P} [data-composer-card] {
  position: relative;
  z-index: 0;
  background-color: transparent;
  box-shadow: none;
  --dsw-specific-selector: transparent;
}
${P} [data-composer-card]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
${composerMaterial()}
}

body:not([${PLAIN_ATTR}]):not([data-ds-dark-theme]) [data-composer-card]::before {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-base) ${COMPOSER_VEIL_PERCENT_LIGHT}%, transparent);
  background-image: ${composerEdgeLight(COMPOSER_CORE_ALPHA_LIGHT)};
  box-shadow:
    0 16px 36px -24px rgba(31, 35, 60, 0.24),
    0 8px 20px -12px rgba(31, 35, 60, 0.16),
    0 2px 8px -4px rgba(31, 35, 60, 0.10),
    0 1px 2px rgba(31, 35, 60, 0.10),
    ${composerEdgeWash(0.12)};
}




${P} [data-phase='active'] [data-composer-seat]::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  width: min(calc(100% - 2 * var(--dsh-composer-side-clearance)), var(--dsh-composer-card-max-width));
  margin-inline: auto;
  bottom: 0;
  height: ${SEAT_BAND_PX}px;
  z-index: -1;
  pointer-events: none;
${groundRepaint()}
}
${P} [data-phase='active'] [data-conversation-scroll]:has([data-conversation-composer-overlay]) [data-composer-seat]::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -${OVERLAY_FADE_PX}px;
  height: ${OVERLAY_FADE_PX}px;
  z-index: -1;
  pointer-events: none;
${groundRepaint()}
  mask-image: linear-gradient(180deg, transparent 0, rgb(0 0 0 / 1) 100%);
}

${P} [data-phase='active'] [data-conversation-scroll]:has([data-conversation-composer-overlay]) [data-composer-seat]::after {
  top: 0;
  bottom: 0;
  height: auto;
  width: auto;
  margin-inline: 0;
}
${P} [data-phase='active'] [data-composer-seat] ${DOCK_CARDS} {
  position: relative;
  overflow: visible;
}
${P} [data-phase='active'] [data-composer-seat] ${DOCK_CARDS}::after {
  content: '';
  position: absolute;
  top: calc(100% - 20px);
  left: 0;
  right: 0;
  width: min(100%, var(--dsh-composer-card-max-width));
  margin-inline: auto;
  height: calc(${STACK_GAP} + 20px + 24px);
  z-index: -1;
  pointer-events: none;
${groundRepaint()}
}

${P} [data-conversation-composer-overlay] {
  background: transparent;
}
${P} [data-conversation-composer-overlay] :has(> [data-trajectory-scroll]) {
  background: transparent;
}
${P} [data-conversation-composer-overlay] table {
  background: transparent;
}
${P} [data-conversation-composer-overlay] [role='toolbar'] {
${groundRepaint()}
}


${P} ${RP} {
  background-color: var(--dsw-alias-bg-base);
${viewportLight('100% 0')}
}

${P} ${RP} .timeline-detail-actions {
  background: transparent;
}
${P} ${RP} .timeline-detail-actions .timeline-task-action:not([aria-pressed='true']):not(:hover) {
  background: transparent;
}


${P} ${RP} > *:first-child {
  margin-bottom: -${PANEL_BAND_PX}px;
}
${P} ${RP} > *:last-child > [data-sidebar-right-tab] {
  padding-top: ${PANEL_BAND_PX}px;
  box-sizing: border-box;
}


${PANEL_HEADERS} {
  position: relative;
  z-index: 2;
}
${PANEL_HEADERS.split(',\n').map(selector => `${selector}::before`).join(',\n')} {
  content: '';
  position: absolute;
  top: -${PANEL_BAND_PX}px;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
${barGlass()}
}

${LIFTED_TRACKS} {
  margin-block-start: ${PANEL_BAND_PX * 2 + 2}px !important;
}
${LIFTED_SCROLLS} {
  margin-top: -${PANEL_BAND_PX * 2}px !important;
  padding-top: ${PANEL_BAND_PX * 2}px;
}

${P} [${RIGHT_PANEL_ATTR}][data-sidebar-right-open] [data-dockkit-strip] {
  position: relative;
  z-index: 3;
}


${P} [data-shortcut-modal='settings'] {
${OBJECT_FIT_LIGHT}
}

`
}
