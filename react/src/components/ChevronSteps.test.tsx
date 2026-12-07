import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChevronSteps, chevronValueText, CHEVRON_MISSING } from './ChevronSteps';
import type { ChevronStep } from './ChevronSteps';

afterEach(cleanup);

const step = (key: string, value: ChevronStep['value'], extra: Partial<ChevronStep> = {}): ChevronStep => ({ key, label: key, value, ...extra });
const journey: ChevronStep[] = [step('Visited', 1200), step('Saw an item', 640, { note: '53% of visitors' }), step('Downloaded', 85, { tone: 'strong' })];
const draw = (steps: ChevronStep[], props: Partial<React.ComponentProps<typeof ChevronSteps>> = {}) =>
  renderToStaticMarkup(<ChevronSteps steps={steps} ariaLabel="Visitor journey" {...props} />);
const values = (html: string) => [...html.matchAll(/class="vs-chevrons__value[^"]*">(.*?)<\/span>(?=<span class="vs-chevrons__note"|<\/li>)/g)].map((m) => m[1]);

describe('ChevronSteps: normal data', () => {
  it('3 steps: 3 list items in order, the first is flat on the left, the others are notched', () => {
    render(<ChevronSteps steps={journey} ariaLabel="Visitor journey" />);
    const list = screen.getByRole('list', { name: 'Visitor journey' });
    const items = screen.getAllByRole('listitem');
    expect(list.tagName).toBe('OL');
    expect(items).toHaveLength(3);
    expect(items.map((li) => li.querySelector('.vs-chevrons__label')?.textContent)).toEqual(['Visited', 'Saw an item', 'Downloaded']);
    expect(items[0].classList.contains('vs-chevrons__step--first')).toBe(true);
    expect(items[1].classList.contains('vs-chevrons__step--first')).toBe(false);
    expect(items[2].classList.contains('vs-chevrons__step--first')).toBe(false);
  });

  it('values are formatted text a screen reader reads; the note is written when given', () => {
    const html = draw(journey);
    expect(values(html)).toEqual(['1,200', '640', '85']);
    expect(html).toContain('<span class="vs-chevrons__note">53% of visitors</span>');
    expect((html.match(/vs-chevrons__note/g) ?? []).length).toBe(1);
  });

  it('tone strong adds the strong class, soft (default) does not', () => {
    render(<ChevronSteps steps={journey} ariaLabel="Visitor journey" />);
    const items = screen.getAllByRole('listitem');
    expect(items.map((li) => li.classList.contains('vs-chevrons__step--strong'))).toEqual([false, false, true]);
  });

  it('formatValue is used for every present value', () => {
    expect(values(draw(journey, { formatValue: (n) => `${n} x` }))).toEqual(['1200 x', '640 x', '85 x']);
  });

  it('the info slot is rendered after the label and stays focusable (no role="img" hides it)', () => {
    render(<ChevronSteps steps={[step('Visited', 5, { info: <button type="button">What counts?</button> }), step('Saw', 2)]} ariaLabel="J" />);
    const btn = screen.getByRole('button', { name: 'What counts?' });
    expect(btn.closest('.vs-chevrons__info')).not.toBeNull();
    expect(btn.closest('[role="img"]')).toBeNull();
  });
});

describe('ChevronSteps: partial data', () => {
  it('a missing value shows a dash and "No data" for screen readers, never 0', () => {
    for (const missing of [null, undefined, Number.NaN, Number.POSITIVE_INFINITY]) {
      render(<ChevronSteps steps={[step('Visited', 10), step('Downloaded', missing)]} ariaLabel="J" />);
      const value = screen.getAllByRole('listitem')[1].querySelector('.vs-chevrons__value')!;
      expect(value.classList.contains('vs-chevrons__value--missing')).toBe(true);
      expect(value.textContent).toBe(`${CHEVRON_MISSING}No data`);
      expect(value.textContent).not.toContain('0');
      cleanup();
    }
  });

  it('a real 0 is shown as 0, not as missing', () => {
    expect(values(draw([step('Visited', 0), step('Downloaded', 3)]))).toEqual(['0', '3']);
  });

  it('chevronValueText: number formatted, missing is the dash', () => {
    expect(chevronValueText(1234)).toBe('1,234');
    expect(chevronValueText(null)).toBe('–');
    expect(chevronValueText(undefined)).toBe('–');
    expect(chevronValueText(Number.NaN)).toBe('–');
  });
});

describe('ChevronSteps: empty', () => {
  it('no steps: only the empty text, no list', () => {
    const html = draw([], { empty: 'No visits yet' });
    expect(html).toContain('<p class="vs-chevrons__empty">No visits yet</p>');
    expect(html).not.toContain('<ol');
    expect(html).not.toMatch(/>0</);
  });

  it('default empty text is "No data"', () => {
    expect(draw([])).toContain('>No data</p>');
  });
});
