export const SCHEDULE_CALENDAR_CSS = `/* calendar surface */
.dsh-desk-schedule-main {
  flex: 1; min-height: 0; display: flex;
  width: 100%; max-width: min(1100px, 100%); margin: 0 auto;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
  border-radius: var(--dsw-radius-lg, 16px);
  overflow: hidden;
}

/* month: fills, never scrolls; wheel switches month */
.dsh-desk-schedule-month { flex: 1; min-height: 0; display: flex; flex-direction: column; font-size: 11px; }
.dsh-desk-schedule-month-head { flex: none; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
.dsh-desk-schedule-month-head span { padding: 6px 8px; color: var(--dsw-alias-label-tertiary, #8a919f); font-weight: 600; }
.dsh-desk-schedule-month-head span[data-weekend='true'] { color: #c2410c; }
.dsh-desk-schedule-month-body { flex: 1; min-height: 0; display: grid; }
.dsh-desk-schedule-month-row {
  position: relative; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
  min-height: 0; border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
}
/* Multi-day bars float over the row top, so the cells keep their full-height separators. */
.dsh-desk-schedule-month-spans {
  position: absolute; top: 1px; left: 0; right: 0; z-index: 1;
  display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
  pointer-events: none;
}
.dsh-desk-schedule-month-row[data-spans='true'] .dsh-desk-schedule-month-cell { padding-top: 21px; }
.dsh-desk-schedule-month-span {
  pointer-events: auto;
  display: flex; align-items: center; gap: 4px; min-width: 0; height: 17px; margin: 0 1px;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 55%, transparent);
  border-radius: 5px; padding: 0 5px; cursor: pointer; text-align: left;
  /* Solid enough to separate from the cell background on both light and dark themes. */
  background: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 30%, var(--dsw-alias-bg-layer-1, #fff));
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit; font-size: 10px; line-height: 16px; font-weight: 500;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .12);
}
.dsh-desk-schedule-month-span:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 42%, var(--dsw-alias-bg-layer-1, #fff)); }
.dsh-desk-schedule-month-span > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* Clipped at a row edge: square that side so the bar reads as "continues". */
.dsh-desk-schedule-month-span[data-open-start='true'] { border-top-left-radius: 0; border-bottom-left-radius: 0; }
.dsh-desk-schedule-month-span[data-open-end='true'] { border-top-right-radius: 0; border-bottom-right-radius: 0; }
.dsh-desk-schedule-month-cell { min-height: 0; overflow: hidden; padding: 3px 5px; border-right: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); display: flex; flex-direction: column; gap: 1px; }
.dsh-desk-schedule-month-cell[data-weekend='true'] { background: color-mix(in srgb, #f59e0b 4%, transparent); }
.dsh-desk-schedule-month-cell[data-outside='true'] { opacity: .45; }
.dsh-desk-schedule-month-cell[data-today='true'] { background: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 8%, transparent); }
.dsh-desk-schedule-month-day {
  align-self: flex-start; flex: none; border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit; font-size: 11px; width: 18px; height: 16px; border-radius: 50%; cursor: pointer; padding: 0;
}
.dsh-desk-schedule-month-day:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.08)); }
.dsh-desk-schedule-month-cell[data-weekend='true'] .dsh-desk-schedule-month-day { color: #c2410c; }
.dsh-desk-schedule-month-cell[data-today='true'] .dsh-desk-schedule-month-day { background: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); color: #fff; }
.dsh-desk-schedule-month-events { min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 1px; }
.dsh-desk-schedule-month-chip {
  display: flex; align-items: center; gap: 4px; min-width: 0; border: 0; background: transparent; color: inherit;
  font: inherit; font-size: 10px; text-align: left; padding: 1px 2px; border-radius: 4px; cursor: pointer;
}
.dsh-desk-schedule-month-chip:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
.dsh-desk-schedule-month-chip > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-schedule-month-time { flex: none; color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-more-count {
  align-self: flex-start; border: 0; background: transparent; color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6);
  font: inherit; font-size: 10px; padding: 0 2px; cursor: pointer; border-radius: 4px;
}
.dsh-desk-schedule-more-count:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.06)); }

/* week: 8h per screen, inner canvas = 24h (300% of the viewport) */
.dsh-desk-schedule-week {
  --dsh-desk-week-gutter: 30px;
  flex: 1; min-height: 0; display: flex; flex-direction: column; font-size: 11px;
}
.dsh-desk-schedule-week-head { flex: none; display: grid; grid-template-columns: var(--dsh-desk-week-gutter) repeat(7, minmax(0, 1fr)); }
/* Empty first cell keeps the day columns aligned with the hour ruler below. */
.dsh-desk-schedule-week-gutter { display: block; }
/* The corner above the hour ruler carries the week number, e.g. "W46". */
.dsh-desk-schedule-week-weekno {
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 600; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-schedule-week-day { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 4px 0; color: var(--dsw-alias-label-secondary, #6b7280); }
.dsh-desk-schedule-week-day[data-weekend='true'] { color: #c2410c; }
.dsh-desk-schedule-week-day[data-today='true'] { color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); }
.dsh-desk-schedule-week-allday {
  flex: none; display: grid; grid-template-columns: var(--dsh-desk-week-gutter) minmax(0, 1fr);
  max-height: 56px; overflow: hidden; padding: 2px 0;
  border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); border-bottom: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
}
.dsh-desk-schedule-week-allday-grid { display: flex; flex-direction: column; min-width: 0; gap: 1px; }
.dsh-desk-schedule-week-spans { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
.dsh-desk-schedule-week-allday-cells { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
.dsh-desk-schedule-week-span {
  display: flex; align-items: center; gap: 4px; min-width: 0; height: 16px; margin: 0 1px 0;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 55%, transparent);
  border-radius: 4px; padding: 0 5px; cursor: pointer; text-align: left;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 30%, var(--dsw-alias-bg-layer-1, #fff));
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit; font-size: 10px; line-height: 15px; font-weight: 500;
}
.dsh-desk-schedule-week-span:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 42%, var(--dsw-alias-bg-layer-1, #fff)); }
.dsh-desk-schedule-week-span > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-schedule-week-span[data-open-start='true'] { border-top-left-radius: 0; border-bottom-left-radius: 0; }
.dsh-desk-schedule-week-span[data-open-end='true'] { border-top-right-radius: 0; border-bottom-right-radius: 0; }
.dsh-desk-schedule-week-allday-cell { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 0 2px; overflow: hidden; }
.dsh-desk-schedule-week-allday-chip { display: flex; align-items: center; gap: 4px; min-width: 0; border: 0; border-radius: 4px; background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); color: inherit; font: inherit; font-size: 10px; padding: 2px 4px; cursor: pointer; overflow: hidden; }
.dsh-desk-schedule-week-allday-chip > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-schedule-week-scroll { flex: 1; min-height: 0; overflow-y: auto; }
/* Ruler and grid share one 300%-tall body so the hour labels scroll with the lines. */
.dsh-desk-schedule-week-body { display: grid; grid-template-columns: var(--dsh-desk-week-gutter) minmax(0, 1fr); height: 300%; }
.dsh-desk-schedule-week-hours { position: relative; min-width: 0; }
.dsh-desk-schedule-week-hourlabel {
  position: absolute; left: 0; right: 0; padding-right: 5px; text-align: right;
  font-size: 9px; line-height: 1; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary, #8a919f); transform: translateY(-50%);
}
/* The 0 and 24 labels sit on the outer edges, so they must not overflow the ruler. */
.dsh-desk-schedule-week-hourlabel[data-edge='start'] { transform: translateY(0); }
.dsh-desk-schedule-week-hourlabel[data-edge='end'] { transform: translateY(-100%); }
.dsh-desk-schedule-week-inner { position: relative; height: 100%; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
.dsh-desk-schedule-week-col { position: relative; min-width: 0; border-left: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); }
.dsh-desk-schedule-week-col[data-weekend='true'] { background: color-mix(in srgb, #f59e0b 4%, transparent); }
.dsh-desk-schedule-week-hour { position: absolute; left: 0; right: 0; border-top: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); }
.dsh-desk-schedule-week-now { position: absolute; left: 0; right: 0; height: 0; border-top: 1.5px solid #e5484d; z-index: 3; }
.dsh-desk-schedule-week-now::before { content: ''; position: absolute; left: -3px; top: -4px; width: 6px; height: 6px; border-radius: 50%; background: #e5484d; }
.dsh-desk-schedule-week-block {
  position: absolute; display: flex; flex-direction: column; gap: 1px; overflow: hidden;
  border: 0; border-left: 2px solid; border-radius: 4px; padding: 1px 3px; cursor: pointer;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 70%, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 8%);
  color: inherit; font: inherit; text-align: left; font-size: 9px; line-height: 12px;
}
.dsh-desk-schedule-week-block strong { font-weight: 600; }

/* list: scrolls inside the surface */
.dsh-desk-schedule-list { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 12px; }
.dsh-desk-schedule-list-day { padding: 2px 4px 6px; border-radius: 10px; }
.dsh-desk-schedule-list-day[data-today='true'] { background: color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 6%, transparent); }
.dsh-desk-schedule-list-day h4 {
  margin: 8px 0 4px; padding-bottom: 4px; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary, #6b7280);
  border-bottom: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
}
.dsh-desk-schedule-list-day[data-today='true'] h4 { color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); }
.dsh-desk-schedule-list-day h4[data-weekend='true'] { color: #c2410c; }
.dsh-desk-schedule-row {
  display: flex; align-items: center; gap: 8px; width: 100%; text-align: left;
  border: 0; background: transparent; color: inherit; font: inherit; padding: 4px 2px; border-radius: 6px; cursor: pointer;
}
.dsh-desk-schedule-row:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
.dsh-desk-schedule-row-time { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8a919f); min-width: 40px; }
.dsh-desk-schedule-row-title { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-schedule-row-cal { margin-left: auto; font-size: 10px; color: var(--dsw-alias-label-tertiary, #8a919f); max-width: 30%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-schedule-conflict { width: 14px; height: 14px; border-radius: 50%; background: #f59e0b; color: #fff; font-size: 10px; line-height: 14px; text-align: center; }
.dsh-desk-schedule-more { margin: 8px auto; display: block; border: 0; background: transparent; color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); font: inherit; font-size: 12px; cursor: pointer; }

`
