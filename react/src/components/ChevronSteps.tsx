import React from 'react';

export type ChevronStepTone = 'soft' | 'strong';

export interface ChevronStep {
  key: string;
  /** A short name, e.g. "Saw an item". */
  label: string;
  /** The big number. `null`, `undefined` or a non-finite number is missing data and shows a dash, never 0. */
  value: number | null | undefined;
  /** Optional small line under the number, e.g. "38% of visitors". */
  note?: React.ReactNode;
  /** Optional slot after the label, e.g. an info button wrapped in a Tooltip. */
  info?: React.ReactNode;
  /** Fill: `soft` (light green tint, dark text; default) or `strong` (dark fill, white text). */
  tone?: ChevronStepTone;
}

export interface ChevronStepsProps {
  /** 2 to 5 steps, drawn left to right; they wrap onto the next row in a narrow box. */
  steps: ChevronStep[];
  /** Names the journey for screen readers, e.g. "Visitor journey, last 7 days". */
  ariaLabel: string;
  /** Formats a value. Default: `toLocaleString('en-US')`. */
  formatValue?: (value: number) => string;
  /** Written when there are no steps. */
  empty?: string;
  className?: string;
}

/** Written in place of a missing value. */
export const CHEVRON_MISSING = '–';

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const defaultFormat = (n: number) => n.toLocaleString('en-US');

/** The text a step's value shows: the formatted number, or a dash when it is missing. */
export function chevronValueText(value: ChevronStep['value'], formatValue: (n: number) => string = defaultFormat): string {
  return isNum(value) ? formatValue(value) : CHEVRON_MISSING;
}

/**
 * A row of arrow-shaped steps (a visitor journey): label, big number, optional note. The first step is flat on the left, every
 * later step has a notch that the step before points into. Real text throughout, so screen readers read every value.
 */
export function ChevronSteps({ steps, ariaLabel, formatValue = defaultFormat, empty = 'No data', className }: ChevronStepsProps) {
  const cls = ['vs-chevrons', className].filter(Boolean).join(' ');
  if (steps.length === 0) {
    return (
      <div className={cls}>
        <p className="vs-chevrons__empty">{empty}</p>
      </div>
    );
  }
  return (
    <div className={cls}>
      <ol className="vs-chevrons__list" aria-label={ariaLabel}>
        {steps.map((step, i) => {
          const missing = !isNum(step.value);
          const stepCls = [
            'vs-chevrons__step',
            i === 0 ? 'vs-chevrons__step--first' : '',
            step.tone === 'strong' ? 'vs-chevrons__step--strong' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <li key={step.key} className={stepCls}>
              <span className="vs-chevrons__label">
                {step.label}
                {step.info ? <span className="vs-chevrons__info">{step.info}</span> : null}
              </span>
              <span className={missing ? 'vs-chevrons__value vs-chevrons__value--missing' : 'vs-chevrons__value'}>
                {missing ? (
                  <>
                    <span aria-hidden="true">{CHEVRON_MISSING}</span>
                    <span className="vs-chevrons__sr">No data</span>
                  </>
                ) : (
                  formatValue(step.value as number)
                )}
              </span>
              {step.note != null && step.note !== '' ? <span className="vs-chevrons__note">{step.note}</span> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
