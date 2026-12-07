import React from 'react';
import { weeklyAxisPercent, weeklyMarkerRows, weeklySeriesColor } from './WeeklyColumnChart';
import type { WeeklyColumn, WeeklyMarker, WeeklySeries } from './WeeklyColumnChart';

export interface WeeklyLineChartProps {
  /** One entry per week; `values[i]` is series i (one line each, not stacked). `partial` = the week is still running. */
  columns: WeeklyColumn[];
  /** One entry per line; also the legend. */
  series: WeeklySeries[];
  /** Describes the chart for screen readers; include the main numbers. */
  ariaLabel: string;
  /** Where today is, in weeks from the start of the first week (see `WeeklyMarker.at`). `null` / outside the axis: no Today line. */
  todayAt?: number | null;
  markers?: WeeklyMarker[];
  /** Fill a light area under each line (default true). */
  area?: boolean;
  /** Written instead of the chart when there are no weeks, or no week has a value. */
  empty?: string;
  /** `bottom` (default) or `none` (the series legend). */
  legend?: 'bottom' | 'none';
  className?: string;
}

type Pt = { i: number; x: number; y: number; partial: boolean };

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const value = (v: unknown): number | null => (isNum(v) && v >= 0 ? v : null);
const round = (n: number) => Math.round(n * 100) / 100;

/** x of week `i` (its middle) in percent of the plot, with `slots` = weeks + 1 empty future week. */
export function weeklyLineX(i: number, slots: number): number {
  return round(((i + 0.5) / slots) * 100);
}

/**
 * The points of one series, split into runs at every missing week. y is 0 (top, the largest value of the chart) to 100 (0 value).
 */
export function weeklyLineRuns(columns: WeeklyColumn[], s: number, max: number): Pt[][] {
  const slots = columns.length + 1;
  const runs: Pt[][] = [];
  let run: Pt[] = [];
  columns.forEach((c, i) => {
    const v = value(c.values[s]);
    if (v === null) {
      if (run.length) runs.push(run);
      run = [];
      return;
    }
    run.push({ i, x: weeklyLineX(i, slots), y: round(max > 0 ? 100 - (v / max) * 100 : 100), partial: !!c.partial });
  });
  if (run.length) runs.push(run);
  return runs;
}

const path = (pts: Pt[]) => pts.map((p, k) => `${k ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
const areaPath = (pts: Pt[]) => `${path(pts)} L${pts[pts.length - 1].x} 100 L${pts[0].x} 100 Z`;

/**
 * VectorSticker WeeklyLineChart (issue #183): the line form of WeeklyColumnChart, same props. One line per series over weeks, one
 * empty future week after the last (Chart Rule), a dotted Today line and numbered change markers. A running week (`partial`) is
 * joined by a dashed segment and has a hollow dot. A missing week breaks the line (a gap, never 0). Plain SVG and HTML, no chart
 * library, no motion. The plot is `role="img"` with `ariaLabel`; the legends are real text.
 */
export function WeeklyLineChart({
  columns,
  series,
  ariaLabel,
  todayAt = null,
  markers = [],
  area = true,
  empty = 'No data',
  legend = 'bottom',
  className,
}: WeeklyLineChartProps) {
  const classes = ['vs-weekly-line', className].filter(Boolean).join(' ');
  const all = columns.flatMap((c) => c.values.map(value)).filter((v): v is number => v !== null);
  if (columns.length === 0 || all.length === 0) {
    return (
      <div className={classes}>
        <p className="vs-weekly-line__empty">{empty}</p>
      </div>
    );
  }
  const slots = columns.length + 1;
  const max = Math.max(0, ...all);
  const count = Math.max(series.length, ...columns.map((c) => c.values.length));
  const grid = { gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))` };
  const today = weeklyAxisPercent(todayAt, slots);
  const placed = markers
    .map((m) => ({ m, left: weeklyAxisPercent(m.at, slots) }))
    .filter((x): x is { m: WeeklyMarker; left: number } => x.left !== null)
    .sort((a, b) => a.left - b.left);
  const rows = weeklyMarkerRows(placed.map((p) => p.left));
  const dotClass = (m: WeeklyMarker) => (m.variant === 'unconfirmed' ? 'vs-weekly-chart__dot vs-weekly-chart__dot--unconfirmed' : 'vs-weekly-chart__dot');
  const lines = Array.from({ length: count }, (_, s) => ({ s, color: weeklySeriesColor(series, s), runs: weeklyLineRuns(columns, s, max) }));

  return (
    <div className={classes}>
      <div className="vs-weekly-line__plot" role="img" aria-label={ariaLabel}>
        <svg className="vs-weekly-line__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {lines.map(({ s, color, runs }) =>
            runs.map((run, r) => {
              // The segment into a running week is dashed: split it off the solid line.
              const solid = run[run.length - 1].partial ? run.slice(0, -1) : run;
              const dashed = run.length > 1 && run[run.length - 1].partial ? run.slice(-2) : null;
              return (
                <g key={`${s}-${r}`}>
                  {area && run.length > 1 && <path className="vs-weekly-line__area" d={areaPath(run)} style={{ fill: color }} />}
                  {solid.length > 1 && <path className="vs-weekly-line__line" d={path(solid)} style={{ stroke: color }} vectorEffect="non-scaling-stroke" />}
                  {dashed && (
                    <path className="vs-weekly-line__line vs-weekly-line__line--running" d={path(dashed)} style={{ stroke: color }} vectorEffect="non-scaling-stroke" />
                  )}
                </g>
              );
            }),
          )}
        </svg>
        {lines.map(({ s, color, runs }) =>
          runs.flat().map((p) => (
            <span
              key={`${s}-${p.i}`}
              className={p.partial ? 'vs-weekly-line__dot vs-weekly-line__dot--running' : 'vs-weekly-line__dot'}
              style={{ left: `${p.x}%`, top: `${p.y}%`, borderColor: color, ...(p.partial ? {} : { background: color }) }}
              title={columns[p.i].title}
            />
          )),
        )}
        {today !== null && (
          <div className="vs-weekly-chart__today" style={{ left: `${today}%` }} aria-hidden="true">
            <span>Today</span>
          </div>
        )}
        {placed.map((p, i) => (
          <div key={`${p.m.id}-${i}`} className="vs-weekly-chart__marker" style={{ left: `${p.left}%` }} aria-hidden="true">
            <b className={dotClass(p.m)} style={{ top: `${rows[i] * 1.375}rem` }}>
              {p.m.id}
            </b>
          </div>
        ))}
      </div>
      <div className="vs-weekly-chart__axis vs-weekly-line__axis" style={grid} aria-hidden="true">
        {columns.map((c) => (
          <span key={c.key}>{c.label}</span>
        ))}
        <span />
      </div>
      {legend !== 'none' && series.length > 0 && (
        <ul className="vs-weekly-chart__legend">
          {series.map((s, i) => (
            <li key={`${s.label}-${i}`} className="vs-weekly-chart__legend-item">
              <span className="vs-weekly-chart__swatch" style={{ background: weeklySeriesColor(series, i) }} aria-hidden="true" />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      {markers.length > 0 && (
        <ul className="vs-weekly-chart__markers">
          {markers.map((m, i) => (
            <li key={`${m.id}-${i}`}>
              <b className={dotClass(m)} aria-hidden="true">
                {m.id}
              </b>
              <span className="vs-weekly-chart__sr">{`${m.id}: `}</span>
              {m.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
