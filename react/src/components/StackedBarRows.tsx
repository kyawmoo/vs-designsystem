import React from 'react';

export interface StackedBarRowsPart {
  key: string;
  /** A short name, e.g. "File on our site". Written in the shared legend. */
  label: string;
  /** Any CSS colour or `var(--token)`. Default: dark, dark green, blue, grey (`--vs-chart-donut-1`, `-2`, `-4`, `-5`), then repeated. */
  color?: string;
}

export interface StackedBarRowsRow {
  key: string;
  /** Written at the left of the bar, e.g. "Week of 30 Nov". */
  label: string;
  /** One value per part, in the order of `parts`. `null` / not finite / negative = no segment. A row with no value is a gap. */
  values: Array<number | null | undefined>;
  /** Hover text of the row. */
  title?: string;
}

export interface StackedBarRowsProps {
  /** The stacked parts, left to right; also the shared legend. */
  parts: StackedBarRowsPart[];
  /** One bar per row (a week, a month, ...), all on one scale: the row with the largest total is the full track. */
  rows: StackedBarRowsRow[];
  /** Describes the chart for screen readers; include the totals. */
  ariaLabel: string;
  /** Formats the total at the right of each row. Default: `toLocaleString('en-US')`. */
  formatValue?: (value: number) => string;
  /** Written when there is nothing to draw (no rows, or no row with a value). */
  empty?: string;
  /** `bottom` (default) or `none` (the shared legend). */
  legend?: 'bottom' | 'none';
  className?: string;
}

/** Written in place of the total of a row with no value. */
export const STACKED_ROWS_MISSING = '–';
const PALETTE = ['var(--vs-chart-donut-1)', 'var(--vs-chart-donut-2)', 'var(--vs-chart-donut-4)', 'var(--vs-chart-donut-5)'];
const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const amount = (v: unknown): number | null => (isNum(v) && v >= 0 ? v : null);
const round = (n: number) => Math.round(n * 10) / 10;
const defaultFormat = (n: number) => n.toLocaleString('en-US');

/** The colour of part `i`: its own colour, otherwise the palette in order. */
export function stackedRowsColor(parts: StackedBarRowsPart[], i: number): string {
  return parts[i]?.color ?? PALETTE[i % PALETTE.length];
}

/** The total of a row: the sum of its present values, or null when it has none (a gap, never 0). */
export function stackedRowTotal(values: Array<number | null | undefined>): number | null {
  const present = values.map(amount).filter((v): v is number => v !== null);
  return present.length ? present.reduce((a, b) => a + b, 0) : null;
}

/** Width of each row in percent of the track: the largest total is 100. Null for a row with no value. */
export function stackedRowWidths(rows: Array<Array<number | null | undefined>>): Array<number | null> {
  const totals = rows.map(stackedRowTotal);
  const max = Math.max(0, ...totals.filter((t): t is number => t !== null));
  return totals.map((t) => (t === null ? null : max > 0 ? round((t / max) * 100) : 0));
}

/**
 * VectorSticker StackedBarRows (issue #184): one stacked bar per row, every row on the same scale, so the length shows the volume
 * (StackedBar always fills its track). Row label on the left, total on the right, one shared legend below. A row with no value is a
 * gap with a dash, never 0. Plain HTML, no motion. The rows are `role="img"` with `ariaLabel`; the legend is real text.
 */
export function StackedBarRows({ parts, rows, ariaLabel, formatValue = defaultFormat, empty = 'No data', legend = 'bottom', className }: StackedBarRowsProps) {
  const classes = ['vs-stacked-rows', className].filter(Boolean).join(' ');
  const widths = stackedRowWidths(rows.map((r) => r.values));
  if (widths.every((w) => w === null)) {
    return (
      <div className={classes}>
        <p className="vs-stacked-rows__empty">{empty}</p>
      </div>
    );
  }
  return (
    <div className={classes}>
      <div className="vs-stacked-rows__plot" role="img" aria-label={ariaLabel}>
        {rows.map((row, r) => {
          const width = widths[r];
          const total = stackedRowTotal(row.values);
          return (
            <div key={row.key} className={width === null ? 'vs-stacked-rows__row vs-stacked-rows__row--gap' : 'vs-stacked-rows__row'} title={row.title}>
              <span className="vs-stacked-rows__label">{row.label}</span>
              <span className="vs-stacked-rows__track">
                {width !== null && total !== null && total > 0 && (
                  <span className="vs-stacked-rows__bar" style={{ width: `${width}%` }}>
                    {row.values.map((v, i) => {
                      const a = amount(v);
                      if (a === null || a === 0) return null;
                      return (
                        <span
                          key={parts[i]?.key ?? i}
                          className="vs-stacked-rows__part"
                          style={{ width: `${round((a / total) * 100)}%`, background: stackedRowsColor(parts, i) }}
                        />
                      );
                    })}
                  </span>
                )}
              </span>
              <span className="vs-stacked-rows__total">{total === null ? STACKED_ROWS_MISSING : formatValue(total)}</span>
            </div>
          );
        })}
      </div>
      {legend !== 'none' && parts.length > 0 && (
        <ul className="vs-stacked-rows__legend">
          {parts.map((p, i) => (
            <li key={p.key} className="vs-stacked-rows__legend-item">
              <span className="vs-stacked-rows__swatch" style={{ background: stackedRowsColor(parts, i) }} aria-hidden="true" />
              <span className="vs-stacked-rows__legend-label">{p.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
