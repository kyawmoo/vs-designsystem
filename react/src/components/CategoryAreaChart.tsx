import React from 'react';

export interface CategoryPoint {
  key: string;
  /** Written on the x axis, e.g. "1" for position 1. */
  label: string;
  /** The amount. `null`, `undefined`, a negative or a non-finite number is missing data: the line has a gap, never a 0. */
  value: number | null | undefined;
}

export interface CategoryAreaChartProps {
  /** Ordered categories, left to right (position 1 to 12, ...). Not dates: for dates use LineChart. */
  points: CategoryPoint[];
  /** Describes the chart for screen readers; include the main numbers. */
  ariaLabel: string;
  /** Any CSS colour or `var(--token)`. Default `--vs-chart-line-primary` (dark green, 5.1:1 on white). */
  color?: string;
  /** `all` (default): every label on the x axis. `ends`: only the first and the last. */
  axisLabels?: 'all' | 'ends';
  /** Mark the first point with a dot and its value (default true). */
  markFirst?: boolean;
  /** Formats the value of the first point. Default: `toLocaleString('en-US')`. */
  formatValue?: (value: number) => string;
  /** Height of the plot in px. Default 160. */
  height?: number;
  /** Written when there is nothing to draw (no points, or none has a value). */
  empty?: string;
  className?: string;
}

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const defaultFormat = (n: number) => n.toLocaleString('en-US');
const round = (n: number) => Math.round(n * 100) / 100;

/** The value a point draws: a finite number of 0 or more, otherwise null (missing). */
export function categoryValue(value: unknown): number | null {
  return isNum(value) && value >= 0 ? value : null;
}

/** x of point `i` of `n` in percent: 0 to 100, a single point in the middle. */
export function categoryX(i: number, n: number): number {
  return n <= 1 ? 50 : round((i / (n - 1)) * 100);
}

/**
 * The runs of present points, split at every missing value. Each run is a list of [x, y] in a 0..100 box (y = 0 at the top, the
 * largest value at y = 0, a 0 value at y = 100).
 */
export function categorySegments(values: Array<number | null | undefined>): Array<Array<[number, number]>> {
  const v = values.map(categoryValue);
  const max = Math.max(0, ...v.filter((n): n is number => n !== null));
  const runs: Array<Array<[number, number]>> = [];
  let run: Array<[number, number]> = [];
  v.forEach((n, i) => {
    if (n === null) {
      if (run.length) runs.push(run);
      run = [];
      return;
    }
    run.push([categoryX(i, v.length), round(max > 0 ? 100 - (n / max) * 100 : 100)]);
  });
  if (run.length) runs.push(run);
  return runs;
}

const linePath = (run: Array<[number, number]>) => run.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
const areaPath = (run: Array<[number, number]>) => `${linePath(run)} L${run[run.length - 1][0]} 100 L${run[0][0]} 100 Z`;

/**
 * VectorSticker CategoryAreaChart (issue #180): one series over ordered categories (not dates), a line with the area under it
 * filled, the first point marked. A missing value breaks the line (a gap, never 0); a point with no neighbour is a dot. Plain SVG,
 * no chart library, no motion. The plot is `role="img"` with `ariaLabel`; the axis labels are real text.
 */
export function CategoryAreaChart({
  points,
  ariaLabel,
  color = 'var(--vs-chart-line-primary)',
  axisLabels = 'all',
  markFirst = true,
  formatValue = defaultFormat,
  height = 160,
  empty = 'No data',
  className,
}: CategoryAreaChartProps) {
  const classes = ['vs-area-chart', className].filter(Boolean).join(' ');
  const runs = categorySegments(points.map((p) => p.value));
  if (runs.length === 0) {
    return (
      <div className={`${classes} vs-area-chart--empty`}>
        <p className="vs-area-chart__empty">{empty}</p>
      </div>
    );
  }
  const n = points.length;
  const first = categoryValue(points[0].value);
  const firstY = runs[0][0][1];
  const shown = points.map((p, i) => ({ p, i })).filter(({ i }) => axisLabels === 'all' || i === 0 || i === n - 1);
  const style = { '--vs-area-chart-color': color } as React.CSSProperties;
  return (
    <div className={classes} style={style}>
      <div className="vs-area-chart__plot" style={{ height }} role="img" aria-label={ariaLabel}>
        <svg className="vs-area-chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {runs.map((run, r) => (
            <g key={r}>
              {run.length > 1 && <path className="vs-area-chart__area" d={areaPath(run)} />}
              {run.length > 1 && <path className="vs-area-chart__line" d={linePath(run)} vectorEffect="non-scaling-stroke" />}
            </g>
          ))}
        </svg>
        {runs
          .filter((run) => run.length === 1 && !(markFirst && first !== null && run[0][0] === categoryX(0, n)))
          .map((run, r) => (
            <span key={`lone-${r}`} className="vs-area-chart__dot vs-area-chart__dot--lone" style={{ left: `${run[0][0]}%`, top: `${run[0][1]}%` }} />
          ))}
        {markFirst && first !== null && (
          <span className="vs-area-chart__first" style={{ left: `${categoryX(0, n)}%`, top: `${firstY}%` }}>
            <span className="vs-area-chart__dot" />
            <span className="vs-area-chart__value">{formatValue(first)}</span>
          </span>
        )}
      </div>
      <div className="vs-area-chart__axis" aria-hidden="true">
        {shown.map(({ p, i }) => (
          <span
            key={p.key}
            className={i === 0 ? 'vs-area-chart__tick vs-area-chart__tick--start' : i === n - 1 ? 'vs-area-chart__tick vs-area-chart__tick--end' : 'vs-area-chart__tick'}
            style={{ left: `${categoryX(i, n)}%` }}
          >
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}
