


const MENU_GROUP_HEADING = '[data-menu-group-heading]'


const DOCK_TODO = "[data-composer-seat] [data-testid='todo-panel']"
const DOCK_CHILD_GLASS = "[data-composer-seat] :is([data-goal-bar], [data-queue-dock]) > *::before"
const DOCK_TIMELINE_GLASS = '[data-composer-seat] .timeline-dock-bar::before'
const DOCK_QUEUE_TO_TIMELINE = '[data-composer-seat] [data-slot-item]:has([data-queue-dock]) + [data-slot-item]:has(.timeline-dock) .timeline-dock-bar'

const TRIGGER_MENU = '[data-trigger-menu]'
const TRIGGER_MENU_VIEWPORT = '[role="listbox"]'
const TRIGGER_MENU_FADE = `${TRIGGER_MENU}::after`
const fadeEdges = (top: string, bottom: string): string => {
  const mask = `linear-gradient(to bottom, ${top}, #000 26px, #000 calc(100% - 26px), ${bottom})`
  return `  -webkit-mask-image: ${mask};
  mask-image: ${mask};`
}

export function buildSurfaceCss(): string {
  return `
${DOCK_TODO} {
  background: var(--dsw-alias-bg-layer-1) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
${DOCK_CHILD_GLASS} {
  background: var(--dsw-alias-bg-layer-1) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
${DOCK_TIMELINE_GLASS} {
  background: var(--dsw-alias-bg-layer-1) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
${DOCK_QUEUE_TO_TIMELINE} {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}


${MENU_GROUP_HEADING} {
  background-color: var(--dsw-alias-bg-base) !important;
  background-image: linear-gradient(var(--dsw-specific-menu), var(--dsw-specific-menu)) !important;
}




${TRIGGER_MENU_FADE} {
  content: none !important;
}
${TRIGGER_MENU}[data-overflow-below] ${TRIGGER_MENU_VIEWPORT} {
${fadeEdges('black', 'transparent')}
}
${TRIGGER_MENU}[data-overflow-above] ${TRIGGER_MENU_VIEWPORT} {
${fadeEdges('transparent', 'black')}
}
${TRIGGER_MENU}[data-overflow-below][data-overflow-above] ${TRIGGER_MENU_VIEWPORT} {
${fadeEdges('transparent', 'transparent')}
}
`
}
