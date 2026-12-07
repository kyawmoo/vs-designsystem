import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StackedBarRows, stackedRowTotal, stackedRowWidths, STACKED_ROWS_MISSING } from './StackedBarRows';
import type { StackedBarRowsRow } from './StackedBarRows';

afterEach(cleanup);

const parts = [{ key: 'file', label: 'File on our site' }, { key: 'link', label: 'Link elsewhere' }];
const row = (label: string, values: StackedBarRowsRow['values']): StackedBarRowsRow => ({ key: label, label, values });
const draw = (rows: StackedBarRowsRow[], props: Partial<React.ComponentProps<typeof StackedBarRows>> = {}) =>
  renderToStaticMarkup(<StackedBarRows parts={parts} rows={rows} ariaLabel="Downloads per week" {...props} />);
const bars = (html: string) => [...html.matchAll(/class="vs-stacked-rows__bar" style="width:([\d.]+)%"/g)].map((m) => Number(m[1]));
const totals = (html: string) => [...html.matchAll(/class="vs-stacked-rows__total">([^<]*)</g)].map((m) => m[1]);
const segs = (html: string) => [...html.matchAll(/class="vs-stacked-rows__part" style="width:([\d.]+)%;background:([^"]*)"/g)].map((m) => [Number(m[1]), m[2]]);

describe('StackedBarRows: normal data', () => {
  it('totals 16 and 8: the second bar is half as long as the first', () => {
    const html = draw([row('Week 1', [12, 4]), row('Week 2', [6, 2])]);
    expect(bars(html)).toEqual([100, 50]);
    expect(totals(html)).toEqual(['16', '8']);
  });

  it('parts split each bar by their share of that row', () => {
    expect(segs(draw([row('Week 1', [12, 4])]))).toEqual([[75, 'var(--vs-chart-donut-1)'], [25, 'var(--vs-chart-donut-2)']]);
  });

  it('one shared legend under all rows, real text', () => {
    render(<StackedBarRows parts={parts} rows={[row('A', [1, 2]), row('B', [3, 4])]} ariaLabel="Downloads per week: 3 and 7" />);
    expect(screen.getByRole('img', { name: 'Downloads per week: 3 and 7' })).toBeTruthy();
    expect(screen.getAllByRole('list')).toHaveLength(1);
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['File on our site', 'Link elsewhere']);
  });

  it('default colours skip purple; a part colour replaces one; legend="none" hides the legend', () => {
    const html = draw([row('A', [1, 1])], { parts: [...parts, { key: 'c', label: 'C' }, { key: 'd', label: 'D' }] });
    expect(html).not.toContain('donut-3');
    expect(html).not.toContain('donut-6');
    expect(draw([row('A', [1, 1])], { parts: [{ key: 'x', label: 'X', color: 'var(--vs-chart-series-1)' }, parts[1]] })).toContain('background:var(--vs-chart-series-1)');
    expect(draw([row('A', [1, 1])], { legend: 'none' })).not.toContain('vs-stacked-rows__legend');
  });

  it('formatValue is used for the totals', () => {
    expect(totals(draw([row('A', [1000, 200])], { formatValue: (n) => `${n} dl` }))).toEqual(['1200 dl']);
  });
});

describe('StackedBarRows: partial data', () => {
  it('a row with no value is a gap with a dash, never 0; the others keep their scale', () => {
    const html = draw([row('Week 1', [10, 6]), row('Week 2', [null, undefined]), row('Week 3', [4, 4])]);
    expect(bars(html)).toEqual([100, 50]);
    expect(totals(html)).toEqual(['16', STACKED_ROWS_MISSING, '8']);
    expect(html).toContain('vs-stacked-rows__row vs-stacked-rows__row--gap');
  });

  it('a missing part leaves that segment out; the total counts only present parts', () => {
    const html = draw([row('A', [6, null]), row('B', [2, 4])]);
    expect(totals(html)).toEqual(['6', '6']);
    expect(segs(html)[0]).toEqual([100, 'var(--vs-chart-donut-1)']);
  });

  it('stackedRowTotal / stackedRowWidths: negatives and NaN are missing; a real 0 total is 0 wide', () => {
    expect(stackedRowTotal([-1, Number.NaN, null])).toBeNull();
    expect(stackedRowTotal([0, 0])).toBe(0);
    expect(stackedRowWidths([[16], [8], [null], [0]])).toEqual([100, 50, null, 0]);
  });
});

describe('StackedBarRows: empty', () => {
  it('no rows: only the empty text', () => {
    const html = draw([], { empty: 'No downloads yet' });
    expect(html).toContain('<p class="vs-stacked-rows__empty">No downloads yet</p>');
    expect(html).not.toContain('role="img"');
  });

  it('every row missing: the empty text, not rows of 0', () => {
    const html = draw([row('A', [null, null]), row('B', [])]);
    expect(html).toContain('>No data</p>');
    expect(html).not.toMatch(/>0</);
  });
});
