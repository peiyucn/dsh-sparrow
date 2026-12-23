

import { BACKDROP_CLASS } from '../constants.js'


export const ROW_CLASS = Object.freeze({
  group: `${BACKDROP_CLASS}-group`,
  title: `${BACKDROP_CLASS}-title`,
  cubeRow: `${BACKDROP_CLASS}-cube-row`,
  cube: `${BACKDROP_CLASS}-cube`,
  selected: `${BACKDROP_CLASS}-cube-selected`,
})


export function buildRowCss(): string {
  const { group, title, cubeRow, cube, selected } = ROW_CLASS
  return `
.${group} {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}
.${title} {
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}
.${cubeRow} {
  display: flex;
  
  flex-wrap: nowrap;
  align-items: stretch;
  gap: 8px;
}
.${cube} {
  box-sizing: border-box;
  display: flex;
  
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  
  min-height: 83px;
  padding: 20px 12px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: 20px;
  
  position: relative;
  overflow: hidden;
  isolation: isolate;
  
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  cursor: pointer;
}

.${cube}:hover:not(.${selected}) {
  border-color: var(--dsw-alias-label-secondary);
}

.${selected} {
  border-color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 1.5px var(--dsw-alias-label-primary);
}
`
}
