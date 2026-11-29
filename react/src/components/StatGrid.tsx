import React from 'react';

export interface StatGridItem {
  label: string;
  value: React.ReactNode;
  /** One short line under the number (for example "+8% vs previous 7d"). Leave it out when there is nothing true to say. */
  chip?: string;
  chipTone?: 'up' | 'down' | 'note';
}

export interface StatGridProps {
  stats: StatGridItem[];
  /** 2 (default) or 1 card per row. */
  columns?: 1 | 2;
  className?: string;
}

/**
 * VectorSticker StatGrid: small stat cards in a grid (2 per row by default): a label, a big number and an optional
 * one-line pill (up = green, down = red, note = grey). Moved as it was from the reports site's approved phone stand-in
 * (Master KMO, 2026-11-08 canvas; 2026-11-29, decision 2a).
 */
export function StatGrid({ stats, columns = 2, className }: StatGridProps) {
  const classes = ['vs-stat-grid', columns === 1 ? 'vs-stat-grid--one' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      {stats.map((s) => (
        <div key={s.label} className="vs-stat">
          <p className="vs-stat-label">{s.label}</p>
          <p className="vs-stat-value">{s.value}</p>
          {s.chip ? <span className={`vs-stat-chip vs-stat-chip--${s.chipTone ?? 'note'}`}>{s.chip}</span> : null}
        </div>
      ))}
    </div>
  );
}
