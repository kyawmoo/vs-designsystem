import React from 'react';

export interface CategoryColumn {
  key: string;
  /** Written under the column, e.g. "1" for position 1, or "more". */
  label: string;
  /** The amount. `null`, `undefined`, a negative or a non-finite number is missing data: a gap, never a 0. */
  value: number | null | undefined;
  /** Hover text of the column, e.g. "Position 3: 810 clicks". */
  title?: string;
}

export interface CategoryColumnChartProps {
  /** One column per category, left to right. No empty future slot and no Today line (for weeks use WeeklyColumnChart). */
  columns: CategoryColumn[];
  /** Describes the chart for screen readers; include the main numbers. */
  ariaLabel: string;
  /** Any CSS colour or `var(--token)`. Default `--vs-chart-line-primary` (dark green, 5.1:1 on white). */
  color?: string;
  /** Write each value above its column (default true). */
  showValues?: boolean;
  /** Formats the values above the columns. Default: `toLocaleString('en-US')`. */
  formatValue?: (value: number) => string;
  /** Height of the plot in px. Default 160. */
  height?: number;
  /** Written when there is nothing to draw (no columns, or none has a value). */
  empty?: string;
  className?: string;
}

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const defaultFormat = (n: number) => n.toLocaleString('en-US');

/** The value a column draws: a finite number of 0 or more, otherwise null (missing). */
export function categoryColumnValue(value: unknown): number | null {
  return isNum(value) && value >= 0 ? value : null;
}

/** Height of each column in percent of the plot: the largest is 100, a missing value is null, all 0 gives 0. */
export function categoryColumnHeights(values: Array<number | null | undefined>): Array<number | null> {
  const v = values.map(categoryColumnValue);
  const max = Math.max(0, ...v.filter((n): n is number => n !== null));
  return v.map((n) => (n === null ? null : max > 0 ? Math.round((n / max) * 1000) / 10 : 0));
}

/**
 * VectorSticker CategoryColumnChart (issue #176): one vertical column per category (position 1 to 12, then "more"), exactly one slot
 * per column: no empty future slot and no Today line, unlike WeeklyColumnChart. A missing value is a gap, never 0. Plain HTML, no
 * chart library, no motion. The plot is `role="img"` with `ariaLabel`; the labels are real text.
 */
export function CategoryColumnChart({
  columns,
  ariaLabel,
  color = 'var(--vs-chart-line-primary)',
  showValues = true,
  formatValue = defaultFormat,
  height = 160,
  empty = 'No data',
  className,
}: CategoryColumnChartProps) {
  const classes = ['vs-category-columns', className].filter(Boolean).join(' ');
  const heights = categoryColumnHeights(columns.map((c) => c.value));
  if (heights.every((h) => h === null)) {
    return (
      <div className={classes}>
        <p className="vs-category-columns__empty">{empty}</p>
      </div>
    );
  }
  const grid = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` };
  return (
    <div className={classes}>
      <div className="vs-category-columns__plot" style={{ ...grid, height }} role="img" aria-label={ariaLabel}>
        {columns.map((c, i) => {
          const h = heights[i];
          const v = categoryColumnValue(c.value);
          return (
            <div key={c.key} className={h === null ? 'vs-category-columns__col vs-category-columns__col--gap' : 'vs-category-columns__col'} title={c.title}>
              {h !== null && v !== null && (
                <span className="vs-category-columns__bar" style={{ height: `${h}%`, background: color }}>
                  {showValues && <span className="vs-category-columns__value">{formatValue(v)}</span>}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="vs-category-columns__axis" style={grid} aria-hidden="true">
        {columns.map((c) => (
          <span key={c.key}>{c.label}</span>
        ))}
      </div>
    </div>
  );
}
