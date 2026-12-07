import React from 'react';

export interface GaugeChartProps {
  /** The part, e.g. searches that found nothing. Null, negative, non-finite or above `whole` draws the empty gauge, never a 0. */
  part: number | null | undefined;
  /** The whole, e.g. all searches. 0, negative or non-finite draws the empty gauge. */
  whole: number | null | undefined;
  /** Describes the chart for screen readers, e.g. "Searches that found nothing: 37 of 220". */
  ariaLabel: string;
  /** The name of the part in the legend, e.g. "Found nothing". */
  partLabel: string;
  /** The name of the rest in the legend, e.g. "Found something". Leave it out for a one-item legend. */
  restLabel?: string;
  /** The small caption under the percentage, e.g. "of searches". */
  caption?: string;
  /** Any CSS colour or `var(--token)` for the arc. Default `--vs-chart-donut-1`. */
  color?: string;
  /** Width of the gauge in px (the height is a little over half). Default 200. */
  size?: number;
  /** Formats an amount in the legend and the hover text. Default: `toLocaleString('en-US')`. */
  formatValue?: (value: number) => string;
  /** Written in the middle when there is nothing to draw. */
  empty?: string;
  /** Show the legend (default true). */
  legend?: boolean;
  className?: string;
}

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/**
 * The share of the whole the part is, in percent (0 to 100), or null when it cannot be drawn honestly: a missing, negative or
 * non-finite number, a whole of 0 or less, or a part above the whole.
 */
export function gaugeShare(part: number | null | undefined, whole: number | null | undefined): number | null {
  if (!isNum(part) || !isNum(whole) || whole <= 0 || part < 0 || part > whole) return null;
  return (part / whole) * 100;
}

/** "85%", "15.3%" (one decimal when not whole), "<0.1%" for a sliver above 0, "0%" for none. */
export function gaugePercentText(share: number): string {
  if (!isNum(share) || share <= 0) return '0%';
  if (share < 0.1) return '<0.1%';
  const r = Math.round(share * 10) / 10;
  return `${Number.isInteger(r) ? r : r.toFixed(1)}%`;
}

const RADIUS = 44;
const STROKE = 12;
const CX = 60;
const CY = 58;
/** Left end to right end over the top: a half circle. `pathLength` 100 makes the dash a percentage. */
const ARC = `M ${CX - RADIUS} ${CY} A ${RADIUS} ${RADIUS} 0 0 1 ${CX + RADIUS} ${CY}`;

/**
 * VectorSticker GaugeChart (issue #178): one share of a whole as a half circle, the percentage inside the arc, an optional caption under
 * it, and a legend of the part and the rest with their amounts. Plain SVG, no chart library. The arc draws in once; under `prefers-reduced-motion` it does not move.
 */
export function GaugeChart({
  part,
  whole,
  ariaLabel,
  partLabel,
  restLabel,
  caption,
  color = 'var(--vs-chart-donut-1)',
  size = 200,
  formatValue = (v) => v.toLocaleString('en-US'),
  empty = 'No data',
  legend = true,
  className,
}: GaugeChartProps) {
  const share = gaugeShare(part, whole);
  const has = share !== null;
  const pct = has ? gaugePercentText(share) : '';
  const classes = ['vs-gauge', className ?? ''].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      <div className="vs-gauge__dial" style={{ width: size }}>
        <svg viewBox={`0 0 120 ${CY + STROKE / 2 + 2}`} width="100%" role="img" aria-label={ariaLabel} focusable="false">
          <path className="vs-gauge__track" d={ARC} fill="none" stroke="var(--vs-meter-track)" strokeWidth={STROKE} strokeLinecap="round" />
          {has && share > 0 ? (
            <path
              className="vs-gauge__arc"
              d={ARC}
              fill="none"
              stroke={color}
              strokeWidth={STROKE}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${share} 100`}
            >
              <title>{`${partLabel}: ${formatValue(part as number)} of ${formatValue(whole as number)} (${pct})`}</title>
            </path>
          ) : null}
        </svg>
        <div className="vs-gauge__center">
          {has ? <strong className="vs-gauge__value">{pct}</strong> : <span className="vs-gauge__caption">{empty}</span>}
        </div>
      </div>
      {has && caption ? <span className="vs-gauge__caption">{caption}</span> : null}
      {legend && has ? (
        <ul className="vs-gauge__legend">
          <li className="vs-gauge__legend-item">
            <span className="vs-gauge__swatch" style={{ background: color }} aria-hidden="true" />
            <span className="vs-gauge__legend-label">{partLabel}</span>
            <span className="vs-gauge__legend-value">{formatValue(part as number)}</span>
          </li>
          {restLabel ? (
            <li className="vs-gauge__legend-item">
              <span className="vs-gauge__swatch" style={{ background: 'var(--vs-meter-track)' }} aria-hidden="true" />
              <span className="vs-gauge__legend-label">{restLabel}</span>
              <span className="vs-gauge__legend-value">{formatValue((whole as number) - (part as number))}</span>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
