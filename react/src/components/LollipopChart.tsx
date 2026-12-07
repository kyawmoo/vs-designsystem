import React from 'react';

export interface LollipopItem {
  key: string;
  /** A source name (horizontal) or a week, e.g. "9 Nov" (vertical). */
  label: string;
  /** The amount. `null`, `undefined`, a negative or a non-finite number is missing data: a gap, never a 0. */
  value: number | null | undefined;
  /** The week is still running: a hollow dot and a "*" after the label. */
  running?: boolean;
  /** Hover text of the item, e.g. "Week of 9 to 15 Nov: 120 returning". */
  title?: string;
}

export interface LollipopChartProps {
  /** In the order given (sort ranked rows yourself). */
  items: LollipopItem[];
  /** Describes the chart for screen readers; include the main numbers. */
  ariaLabel: string;
  /** `horizontal` (default): label, line, dot, value per row. `vertical`: one stick per week, labels below. */
  orientation?: 'horizontal' | 'vertical';
  /** Any CSS colour or `var(--token)`. Default `--vs-chart-line-primary` (dark green, 5.1:1 on white). */
  color?: string;
  /** Formats the values. Default: `toLocaleString('en-US')`. */
  formatValue?: (value: number) => string;
  /** Height of the vertical plot in px. Default 160. */
  height?: number;
  /** Written when there is nothing to draw (no items, or none has a value). */
  empty?: string;
  /** Text of the running-week note shown when an item is running. */
  runningNote?: string;
  className?: string;
}

/** Written in place of a missing value. */
export const LOLLIPOP_MISSING = '–';

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const defaultFormat = (n: number) => n.toLocaleString('en-US');

/** The value an item draws: a finite number of 0 or more, otherwise null (missing). */
export function lollipopValue(value: unknown): number | null {
  return isNum(value) && value >= 0 ? value : null;
}

/** Length of each item in percent of the largest value (null for a missing value). The largest is 100; all 0 gives 0. */
export function lollipopLengths(values: Array<number | null | undefined>): Array<number | null> {
  const v = values.map(lollipopValue);
  const max = Math.max(0, ...v.filter((n): n is number => n !== null));
  return v.map((n) => (n === null ? null : max > 0 ? Math.round((n / max) * 1000) / 10 : 0));
}

/**
 * VectorSticker LollipopChart (issue #179): a thin line ending in a dot. Horizontal for ranked rows (sources), vertical for weekly
 * numbers (a hollow dot and "*" for the running week). Missing data is a gap, never 0. Plain HTML, no chart library, no motion. The
 * plot is `role="img"` with `ariaLabel`; the running-week note is real text.
 */
export function LollipopChart({
  items,
  ariaLabel,
  orientation = 'horizontal',
  color = 'var(--vs-chart-line-primary)',
  formatValue = defaultFormat,
  height = 160,
  empty = 'No data',
  runningNote = 'Week still running',
  className,
}: LollipopChartProps) {
  const vertical = orientation === 'vertical';
  const classes = ['vs-lollipop', vertical ? 'vs-lollipop--vertical' : 'vs-lollipop--horizontal', className].filter(Boolean).join(' ');
  const lengths = lollipopLengths(items.map((i) => i.value));
  if (lengths.every((l) => l === null)) {
    return (
      <div className={classes}>
        <p className="vs-lollipop__empty">{empty}</p>
      </div>
    );
  }
  const label = (it: LollipopItem) => (it.running ? `${it.label}*` : it.label);
  const text = (it: LollipopItem) => {
    const v = lollipopValue(it.value);
    return v === null ? LOLLIPOP_MISSING : formatValue(v);
  };
  const dotCls = (it: LollipopItem) => (it.running ? 'vs-lollipop__dot vs-lollipop__dot--running' : 'vs-lollipop__dot');
  const style = { '--vs-lollipop-color': color } as React.CSSProperties;
  const note = items.some((it) => it.running) ? <p className="vs-lollipop__note">* {runningNote}</p> : null;

  if (!vertical) {
    return (
      <div className={classes} style={style}>
        <div className="vs-lollipop__plot" role="img" aria-label={ariaLabel}>
          {items.map((it, i) => {
            const len = lengths[i];
            return (
              <div key={it.key} className={len === null ? 'vs-lollipop__row vs-lollipop__row--gap' : 'vs-lollipop__row'} title={it.title}>
                <span className="vs-lollipop__label">{label(it)}</span>
                <span className="vs-lollipop__track">
                  {len !== null && (
                    <>
                      <span className="vs-lollipop__stick" style={{ width: `${len}%` }} />
                      <span className={dotCls(it)} style={{ left: `${len}%` }} />
                    </>
                  )}
                </span>
                <span className="vs-lollipop__value">{text(it)}</span>
              </div>
            );
          })}
        </div>
        {note}
      </div>
    );
  }

  const grid = { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` };
  return (
    <div className={classes} style={style}>
      <div className="vs-lollipop__plot" style={{ ...grid, height }} role="img" aria-label={ariaLabel}>
        {items.map((it, i) => {
          const len = lengths[i];
          return (
            <div key={it.key} className={len === null ? 'vs-lollipop__col vs-lollipop__col--gap' : 'vs-lollipop__col'} title={it.title}>
              {len !== null && (
                <span className="vs-lollipop__stem" style={{ height: `${len}%` }}>
                  <span className="vs-lollipop__value">{text(it)}</span>
                  <span className={dotCls(it)} />
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="vs-lollipop__axis" style={grid} aria-hidden="true">
        {items.map((it) => (
          <span key={it.key}>{label(it)}</span>
        ))}
      </div>
      {note}
    </div>
  );
}
