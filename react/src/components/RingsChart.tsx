import React from 'react';
import { gaugePercentText } from './GaugeChart';

export interface Ring {
  key: string;
  /** Written in the legend, e.g. "Share of downloads". */
  label: string;
  /** Percent of the whole, 0 to 100. `null`, `undefined`, not finite or outside 0..100 is missing data: no arc, a dash. */
  share: number | null | undefined;
  /** Any CSS colour or `var(--token)`. Default: dark, dark green, then blue (`--vs-chart-donut-1`, `-2`, `-4`). */
  color?: string;
}

export interface RingsChartProps {
  /** 2 or 3 rings, outside in. The first ring's share is written big in the middle. */
  rings: Ring[];
  /** Describes the chart for screen readers; include the shares. */
  ariaLabel: string;
  /** Width and height in px; shrinks to fit a narrower box. Default 200. */
  size?: number;
  /** Small text under the big value, e.g. "of downloads". */
  caption?: string;
  /** Written when no ring has a share. */
  empty?: string;
  /** Show the legend (default true). */
  legend?: boolean;
  className?: string;
}

/** Written in place of a missing share. */
export const RINGS_MISSING = '–';
const PALETTE = ['var(--vs-chart-donut-1)', 'var(--vs-chart-donut-2)', 'var(--vs-chart-donut-4)'];
const STROKE = 8;
const GAP = 4;
const MAX_RINGS = 3;

/** The share a ring draws, 0 to 100, or null when it is missing or out of range. */
export function ringShare(share: unknown): number | null {
  return typeof share === 'number' && Number.isFinite(share) && share >= 0 && share <= 100 ? share : null;
}

/** Radius of ring `i` (0 = outer) in a 100 by 100 box. */
export function ringRadius(i: number): number {
  return 50 - STROKE / 2 - i * (STROKE + GAP);
}

/** Width of the free middle inside `count` rings, in percent of the chart (a little narrower than the hole). */
export function ringHole(count: number): number {
  return (ringRadius(Math.max(1, Math.min(MAX_RINGS, count)) - 1) - STROKE / 2) * 2 - 4;
}

/** The colour of ring `i`: its own colour, otherwise the palette in order. */
export function ringColor(rings: Ring[], i: number): string {
  return rings[i]?.color ?? PALETTE[i % PALETTE.length];
}

/**
 * VectorSticker RingsChart (issue #182): 2 or 3 concentric rings, each one share of the same whole (share of downloads against
 * share of visitors). Every ring starts at the top and runs clockwise over its grey track; a share of 0 is the track only; a missing
 * share is a dashed track and a dash in the legend, never 0. The first ring's share is written big in the middle. Plain SVG, no
 * motion. The rings are `role="img"` with `ariaLabel`; the legend is real text.
 */
export function RingsChart({ rings, ariaLabel, size = 200, caption, empty = 'No data', legend = true, className }: RingsChartProps) {
  const cls = ['vs-rings', className].filter(Boolean).join(' ');
  const shown = rings.slice(0, MAX_RINGS);
  const shares = shown.map((r) => ringShare(r.share));
  if (shares.every((s) => s === null)) {
    return (
      <div className={cls}>
        <p className="vs-rings__empty">{empty}</p>
      </div>
    );
  }
  const text = (s: number | null) => (s === null ? RINGS_MISSING : gaugePercentText(s));
  const first = shares[0];
  return (
    <div className={cls}>
      <div className="vs-rings__dial" style={{ width: size }}>
        <svg viewBox="0 0 100 100" role="img" aria-label={ariaLabel}>
          {shown.map((r, i) => {
            const s = shares[i];
            const radius = ringRadius(i);
            return (
              <g key={r.key}>
                <circle
                  className={s === null ? 'vs-rings__track vs-rings__track--missing' : 'vs-rings__track'}
                  cx={50}
                  cy={50}
                  r={radius}
                  fill="none"
                  strokeWidth={STROKE}
                />
                {s !== null && s > 0 && (
                  <circle
                    className="vs-rings__arc"
                    cx={50}
                    cy={50}
                    r={radius}
                    fill="none"
                    stroke={ringColor(shown, i)}
                    strokeWidth={STROKE}
                    pathLength={100}
                    strokeDasharray={`${s} 100`}
                    transform="rotate(-90 50 50)"
                  />
                )}
              </g>
            );
          })}
        </svg>
        <div className="vs-rings__center" aria-hidden="true">
          <div className="vs-rings__hole" style={{ width: `${ringHole(shown.length)}%` }}>
            <strong className="vs-rings__value">{text(first)}</strong>
            {caption ? <span className="vs-rings__caption">{caption}</span> : null}
          </div>
        </div>
      </div>
      {legend && (
        <ul className="vs-rings__legend">
          {shown.map((r, i) => (
            <li key={r.key} className="vs-rings__legend-item">
              <span className="vs-rings__swatch" style={{ background: ringColor(shown, i) }} aria-hidden="true" />
              <span className="vs-rings__legend-label">{r.label}</span>
              <span className="vs-rings__legend-value">{text(shares[i])}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
