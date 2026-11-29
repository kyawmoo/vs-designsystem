import React from 'react';

export interface ChoiceChip {
  id: string;
  label: string;
}

export interface ChoiceChipsProps {
  chips: readonly ChoiceChip[];
  activeId: string;
  onChange: (id: string) => void;
  /** Name of the group for screen readers, e.g. "Period". */
  label: string;
  className?: string;
}

/**
 * VectorSticker ChoiceChips: a row of round buttons, the chosen one dark; the row scrolls sideways when it is too wide.
 * Use where a full-width SegmentedControl bar would be too wide (phone filters). `aria-pressed` tells screen readers which
 * one is chosen. Moved as it was from the reports site's approved phone stand-in (Master KMO, 2026-11-29, decision 2a).
 */
export function ChoiceChips({ chips, activeId, onChange, label, className }: ChoiceChipsProps) {
  return (
    <div className={['vs-choice-chips', className ?? ''].filter(Boolean).join(' ')} role="group" aria-label={label}>
      {chips.map((c) => (
        <button
          key={c.id}
          type="button"
          className={c.id === activeId ? 'vs-choice-chip vs-choice-chip--on' : 'vs-choice-chip'}
          aria-pressed={c.id === activeId}
          onClick={() => onChange(c.id)}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
