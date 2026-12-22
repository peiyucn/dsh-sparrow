export const SCHEDULE_PANELS_CSS = `/* Top row: Start (narrow) + Today + Upcoming, centred as one block.
   Three columns separate the three jobs, and stacking the create buttons keeps the row short. */
.dsh-desk-schedule-top {
  flex: none; display: grid; gap: 8px; height: 136px;
  width: 100%; max-width: min(1100px, 100%); margin: 0 auto;
  grid-template-columns: 0.36fr minmax(0, 1fr) minmax(0, 1fr);
}
.dsh-desk-schedule-start {
  box-sizing: border-box; height: 100%; min-width: 0; display: flex; flex-direction: column; gap: 6px;
  padding: 8px 10px 9px; background: var(--dsw-alias-bg-layer-1, #fff);
  border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); border-radius: var(--dsw-radius-lg, 16px);
  overflow: hidden;
}
.dsh-desk-schedule-start > header { flex: none; }
.dsh-desk-schedule-start > header h3 {
  margin: 0; font-size: 12px; font-weight: 600; line-height: 16px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-desk-start-actions { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 5px; }
/* Same white primary button as the notes/tasks toolbar, scaled to a narrow stacked column. */
.dsh-desk-start-actions .dsh-desk-action {
  flex: 1; min-height: 0; width: 100%; height: auto; padding: 0 6px; gap: 3px;
  font-size: 11px; border-radius: 10px;
}
.dsh-desk-start-actions .dsh-desk-action-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-schedule-upcoming {
  height: 100%; overflow: hidden;
}
.dsh-desk-schedule-today {
  box-sizing: border-box; height: 100%; min-width: 0; display: flex; flex-direction: column; gap: 5px;
  padding: 8px 12px 9px; background: var(--dsw-alias-bg-layer-1, #fff);
  border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); border-radius: var(--dsw-radius-lg, 16px);
  overflow: hidden;
}
/* Today header: title and date share one line to keep the row short. */
.dsh-desk-schedule-today-head { flex: none; display: flex; align-items: baseline; gap: 6px; }
.dsh-desk-schedule-today-head h3 { margin: 0; font-size: 12px; font-weight: 600; line-height: 16px; color: var(--dsw-alias-label-secondary, #6b7280); }
.dsh-desk-schedule-today-head span { font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary, #8a919f); white-space: nowrap; }
/* Left = today's events, right = clickable counts, divided by a hairline. */
.dsh-desk-today-split { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.9fr); gap: 10px; }
.dsh-desk-today-events { min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dsh-desk-today-events ul { list-style: none; margin: 0; padding: 0; overflow: auto; }
.dsh-desk-today-event {
  display: flex; align-items: center; gap: 5px; width: 100%; min-width: 0; border: 0; background: transparent;
  color: inherit; font: inherit; font-size: 12px; padding: 3px 4px; border-radius: 6px; cursor: pointer; text-align: left;
}
.dsh-desk-today-event:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
.dsh-desk-today-event-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-today-stats {
  min-width: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 4px;
  padding-top: 2px; padding-left: 10px; border-left: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-desk-today-stat {
  border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit; font-size: 11px; line-height: 16px; text-align: left; padding: 1px 4px;
  border-radius: 5px; cursor: pointer; white-space: nowrap;
}
.dsh-desk-today-stat b { font-size: 13px; font-weight: 650; font-variant-numeric: tabular-nums; }
.dsh-desk-today-stat:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
/** Compact switch shared by the management page. */
.dsh-desk-switch {
  flex: none; width: 26px; height: 15px; padding: 0; border: 0; border-radius: 999px; position: relative; cursor: pointer;
  background: var(--dsw-alias-border-l2, #cfd4dc); transition: background .15s ease;
}
.dsh-desk-switch::after {
  content: ''; position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.22); transition: left .15s ease;
}
.dsh-desk-switch[data-on='true'] { background: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); }
.dsh-desk-switch[data-on='true']::after { left: 13px; }
.dsh-desk-schedule-upcoming {
  height: 100%; min-height: 0; box-sizing: border-box; padding: 7px 10px 8px;
  display: flex; flex-direction: column; gap: 3px; overflow: hidden;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
  border-radius: var(--dsw-radius-lg, 16px);
}
.dsh-desk-schedule-upcoming header {
  display: flex; align-items: center; justify-content: space-between; flex: none;
  font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary, #6b7280);
}
/* Range slider: the selected span is tinted so the fill matches what the card actually shows.
   The percentage arrives as --dsh-desk-range-fill from the component (value / max). */
.dsh-desk-upcoming-range { flex: none; display: flex; align-items: center; gap: 8px; }
.dsh-desk-upcoming-range input[type='range'] {
  flex: 1; min-width: 0; height: 4px; appearance: none; -webkit-appearance: none;
  border-radius: 2px; cursor: pointer;
  background: linear-gradient(
    to right,
    var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6) 0 var(--dsh-desk-range-fill, 0%),
    var(--dsw-alias-border-l2, #cfd4dc) var(--dsh-desk-range-fill, 0%) 100%
  );
}
.dsh-desk-upcoming-range input[type='range']::-webkit-slider-thumb {
  appearance: none; -webkit-appearance: none; width: 16px; height: 8px; border-radius: 3px;
  background: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); border: none; cursor: pointer;
}
.dsh-desk-upcoming-range input[type='range']::-moz-range-thumb {
  width: 16px; height: 8px; border-radius: 3px;
  background: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); border: none; cursor: pointer;
}
.dsh-desk-upcoming-range-label {
  flex: none; font-size: 11px; font-weight: 400; line-height: 16px;
  color: var(--dsw-alias-label-tertiary, #8a919f); white-space: nowrap;
}
.dsh-desk-schedule-upcoming ul { flex: 1; min-height: 0; list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1px; overflow: auto; }
.dsh-desk-schedule-upcoming-item {
  display: flex; align-items: center; gap: 7px; width: 100%; min-width: 0;
  border: 0; background: transparent; color: inherit; font: inherit; font-size: 12px;
  padding: 3px 4px; border-radius: 6px; cursor: pointer; text-align: left;
}
.dsh-desk-schedule-upcoming-item:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
.dsh-desk-schedule-upcoming-day { flex: none; color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-upcoming-time { flex: none; color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-schedule-upcoming-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-desk-schedule-colorbar { display: inline-block; width: 3px; min-width: 3px; height: 13px; border-radius: 2px; }

`
