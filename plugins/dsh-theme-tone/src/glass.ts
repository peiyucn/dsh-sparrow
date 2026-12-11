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

const OVERLAY_SEAT_FADE_PX = 36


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
  /* 与 .dsh-theme-tone 地面层同相位（fixed = 视口坐标）：取同一片光，颜色才和左栏顶部一致。
     只叠顶部 / 左侧两段（顶栏在视口顶部，底部那段用不到）。 */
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
  /* 悬浮投影的向下偏移 / 扩散收小：输入框贴着窗口底部，旧参数（28px 偏移 + 60px 模糊）会在
     窗口最底部压出一条可辨的深色长方条；阴影只保留"浮起"所需的最小量。 */
  box-shadow:
    0 16px 36px -24px rgba(0, 0, 0, 0.55),
    0 8px 20px -12px rgba(0, 0, 0, 0.38),
    0 2px 8px -4px rgba(0, 0, 0, 0.26),
    0 1px 2px rgba(0, 0, 0, 0.30),
    ${composerEdgeWash(0.08)};`
}

const OBJECT_FIT_LIGHT = viewportLight('0 0', '100% 100%')


export const SEAT_BAND_PX = 48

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
  return `/* ===== 对话区顶栏：浮层化 + 顶栏玻璃（材质见 surface 表 / barGlass） ===== */
${P} [data-phase='active'] { position: relative; }
${P} [data-phase='active'] [data-slot='conversation.header'] > header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: ${ABOVE_CONTENT_Z_INDEX};
}
/* 顶栏材质 = 54% 底色 + 冷调模糊 + 85% 强度的同相位金光；边缘光 / 悬浮阴影是输入框
   作为「浮起卡片」的专属细节，顶栏不加。 */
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

/* ===== 输入框：暗色磨砂玻璃（薄填充 + 背景模糊 + 边缘光 + 悬浮） =====
   材质放在 ::before（文字之下）：填充与模糊让背景透出来；边缘光只做低不透明度、
   中段最亮两端淡出的软光，避免读成描边；外侧多层软阴影制造悬浮。 */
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
/* 浅色轴：乳白遮罩 + 更淡的边缘光与阴影（暗色膜在浅色轴上会显脏）。 */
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



/* ===== 输入框：卡片玻璃 + 座位内地面重画补缝（上一版 0.2.1 的最终形态） =====
   座位透明（页面底光真实透出，正文从卡片玻璃下滚过），空白区用与地面层逐像素同源的
   「底色 + 打光 + 抖动」补缝：① 座位底部 48px 带（卡片下沿圆角 / 统计行）；② 停靠卡缝隙与
   卡底圆角。座位 will-change 被覆盖成 auto，补缝带用 background-attachment: fixed 让相位 = 视口，
   与地面层逐像素同源。
   两条补缝带的宽度都以输入框卡片为上限：正文列不宽于卡片，卡片两侧没有要盖的内容，
   写满座位 / 铺到比卡片更宽的停靠卡都会在卡片外多出一条会切掉浮层阴影的硬边。 */
/* 座位顶端往上 36px 的渐隐带：正文滚到输入框区域时淡入地面，而不是被硬切一刀；
   和官方座位的 36px 蒙层同高，对话页与轨迹页共用。 */
${P} [data-phase='active'] [data-composer-seat]::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -${OVERLAY_SEAT_FADE_PX}px;
  height: ${OVERLAY_SEAT_FADE_PX}px;
  z-index: -1;
  pointer-events: none;
${groundRepaint()}
  mask-image: linear-gradient(180deg, transparent 0, rgb(0 0 0 / 1) 100%);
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

/* 轨迹等 composer overlay 视图自己刷了一层不透明的「台账」底（视图根和表格容器各刷一次），
   地面在它后面透不出来。这里把这两层底让开（粘性工具条/表头各自的小底不动），
   整页露出和对话页同一套地面与打光；座位再整块铺地面，顶部按官方座位的 36px 渐隐软化边界。 */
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
${P} [data-phase='active'] [data-conversation-scroll]:has([data-conversation-composer-overlay]) [data-composer-seat]::after {
  top: 0;
  height: auto;
  width: auto;
  margin-inline: 0;
  mask-image: linear-gradient(180deg, transparent 0, rgb(0 0 0 / 1) ${OVERLAY_SEAT_FADE_PX}px);
}

/* ===== 右边栏：底色 + 打光（玻璃面不挂 pane 本体，避免采样到自己的子内容） ===== */
${P} ${RP} {
  background-color: var(--dsw-alias-bg-base);
${viewportLight('100% 0')}
}

/* dsh 0.2.2 起右栏官方布局已是「dockkit tab 条（38） + 标签自己的头行（38） + 正文」上下相邻排列，
   正文位置可以直接交给官方；但玻璃面要向上铺 38px 到 dockkit 条后面，需要「标签体」的裁剪盒从
   面板顶开始，否则 0.2.2 的 tab 体从 y=38 开始，::before 会被裁掉一段、视觉上裂成「两条」
   （dockkit 条一条实色 + 头行一条玻璃）。做法：dockkit 条负底距 38 把标签体上提，标签体再补
   38px 顶距 —— 净布局与官方一致（头行仍在 38..76、正文仍在 76 以下），只是把裁剪盒上沿挪到 0。
   注意正文滚区的 lift 在下方单独处理，且文件树选择器必须限定文件页根（0.2.2 预览里的常驻目录树
   aside 也带 [data-files-body]，误命中会把预览目录树盖住 / 下移）。 */
${P} ${RP} > *:first-child {
  margin-bottom: -${PANEL_BAND_PX}px;
}
${P} ${RP} > *:last-child > [data-sidebar-right-tab] {
  padding-top: ${PANEL_BAND_PX}px;
  box-sizing: border-box;
}

/* 每条带的玻璃面：挂在各标签自己的 38px 头行上，向上铺满 0..76（两个面盒子重合，y=38 不出缝）；
   top 用负 38px、bottom 用 0（止于内边距盒底）—— 写死 76px 会把官方头行的 1px 下边框一起洗掉。 */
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
/* 正文上提 76px 从两条带下滚过：滚动盒起点落到玻璃后面，内容用 76px 顶距留在带下（视觉位置不变），
   滚动条轨道从 78px 起（76 + 2），不会伸到玻璃后面。margin-top + padding-top 的组合在 flex 尺寸下
   box top = 带顶、box bottom = 面板底，滚动到底时最后一行仍能贴底。 */
${LIFTED_TRACKS} {
  margin-block-start: ${PANEL_BAND_PX * 2 + 2}px !important;
}
${LIFTED_SCROLLS} {
  margin-top: -${PANEL_BAND_PX * 2}px !important;
  padding-top: ${PANEL_BAND_PX * 2}px;
}
/* dockkit 条要压在头行的面上：否则条内标签 / 加号 / 关闭按钮被那层填充压暗。 */
${P} [${RIGHT_PANEL_ATTR}][data-sidebar-right-open] [data-dockkit-strip] {
  position: relative;
  z-index: 3;
}

/* ===== 设置弹窗：打光（按弹窗自身盒子缩放，窗口在视口中间，不按视口相位画） ===== */
${P} [data-shortcut-modal='settings'] {
${OBJECT_FIT_LIGHT}
}

`
}
