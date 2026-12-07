import React from 'react';

export interface WafflePart {
  key: string;
  /** A short name, e.g. "Member". It is written in the legend and in the hover text of its squares. */
  label: string;
  /** The amount. A negative or non-finite value counts as 0 and gets no square. */
  value: number;
  /** Any CSS colour or `var(--token)`. Default: `--vs-chart-donut-1` to `-6` in order, then repeated. */
  color?: string;
}

export interface WaffleChartProps {
  parts: WafflePart[];
  /** Describes the chart for screen readers, e.g. "Who clicked Download: 100 members, 60 guests". */
  ariaLabel: string;
  /** Width (and height) of the 10 by 10 grid in px; it shrinks to fit a narrower box. Default 200. */
  size?: number;
  /** Formats an amount in the legend and the hover text. Default: `toLocaleString('en-US')`. */
  formatValue?: (value: number) => string;
  /** Written when there is nothing to draw (no parts, or every value 0). */
  empty?: string;
  /** Show the legend (default true). */
  legend?: boolean;
  className?: string;
}

const SQUARES = 100;
const PALETTE = 6;
const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** The amount a part counts: a finite number above 0, otherwise 0. */
export function waffleAmount(value: number): number {
  return isNum(value) && value > 0 ? value : 0;
}

/**
 * How many of the 100 squares each part gets, by largest remainder, so the squares always total 100 (or all 0 when there is nothing
 * to count). Ties in the remainder go to the earlier part.
 */
export function waffleSquares(values: readonly number[]): number[] {
  const amounts = values.map(waffleAmount);
  const total = amounts.reduce((a, b) => a + b, 0);
  if (total <= 0) return amounts.map(() => 0);
  const exact = amounts.map((a) => (a / total) * SQUARES);
  const out = exact.map(Math.floor);
  let left = SQUARES - out.reduce((a, b) => a + b, 0);
  const order = exact.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    if (amounts[i] > 0) {
      out[i] += 1;
      left -= 1;
    }
  }
  return out;
}

/**
 * VectorSticker WaffleChart (issue #181): 100 squares in a 10 by 10 grid, each square 1 percent, filled part after part from the top
 * left, row by row; a legend of swatch, name, amount and share. The shares are the square counts, so they always add up to 100. A part
 * too small for one square keeps its legend row, written "<1%". Plain markup, no chart library, no motion.
 */
export function WaffleChart({
  parts,
  ariaLabel,
  size = 200,
  formatValue = (v) => v.toLocaleString('en-US'),
  empty = 'No data',
  legend = true,
  className,
}: WaffleChartProps) {
  const squares = waffleSquares(parts.map((p) => p.value));
  const has = squares.some((n) => n > 0);
  const colorOf = (p: WafflePart, i: number) => p.color ?? `var(--vs-chart-donut-${(i % PALETTE) + 1})`;
  const classes = ['vs-waffle', className ?? ''].filter(Boolean).join(' ');
  if (!has) {
    return (
      <div className={classes}>
        <p className="vs-waffle__empty">{empty}</p>
      </div>
    );
  }
  const cells: React.ReactNode[] = [];
  parts.forEach((p, i) => {
    const title = `${p.label}: ${formatValue(waffleAmount(p.value))} (${squares[i]}%)`;
    for (let n = 0; n < squares[i]; n++) {
      cells.push(<span key={`${p.key}-${n}`} className="vs-waffle__cell" style={{ background: colorOf(p, i) }} title={title} />);
    }
  });
  return (
    <div className={classes}>
      <div className="vs-waffle__grid" role="img" aria-label={ariaLabel} style={{ width: size }}>
        {cells}
      </div>
      {legend ? (
        <ul className="vs-waffle__legend">
          {parts.map((p, i) => (
            <li key={p.key} className="vs-waffle__legend-item">
              <span className="vs-waffle__swatch" style={{ background: colorOf(p, i) }} aria-hidden="true" />
              <span className="vs-waffle__legend-label">{p.label}</span>
              <span className="vs-waffle__legend-value">{formatValue(waffleAmount(p.value))}</span>
              <span className="vs-waffle__legend-pct">{squares[i] === 0 && waffleAmount(p.value) > 0 ? '<1%' : `${squares[i]}%`}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
