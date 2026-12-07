import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CategoryColumnChart, categoryColumnHeights, categoryColumnValue } from './CategoryColumnChart';
import type { CategoryColumn } from './CategoryColumnChart';

afterEach(cleanup);

const col = (label: string, value: CategoryColumn['value']): CategoryColumn => ({ key: label, label, value });
const thirteen = [...[1240, 960, 810, 690, 560, 470, 400, 330, 280, 230, 190, 160].map((v, i) => col(String(i + 1), v)), col('more', 620)];
const draw = (columns: CategoryColumn[], props: Partial<React.ComponentProps<typeof CategoryColumnChart>> = {}) =>
  renderToStaticMarkup(<CategoryColumnChart columns={columns} ariaLabel="Item clicks by position" {...props} />);
const bars = (html: string) => [...html.matchAll(/class="vs-category-columns__bar" style="height:([\d.]+)%/g)].map((m) => Number(m[1]));
const values = (html: string) => [...html.matchAll(/class="vs-category-columns__value">([^<]*)</g)].map((m) => m[1]);
const axis = (html: string) => html.match(/class="vs-category-columns__axis"[^>]*>(.*?)<\/div>/)![1];

describe('CategoryColumnChart: normal data', () => {
  it('12 categories plus "more": 13 columns and no empty slot', () => {
    const html = draw(thirteen);
    expect(html).toContain('grid-template-columns:repeat(13, minmax(0, 1fr))');
    expect((html.match(/class="vs-category-columns__col"/g) ?? []).length).toBe(13);
    expect((axis(html).match(/<span>/g) ?? []).length).toBe(13);
    expect(axis(html)).not.toContain('<span></span>');
    expect(axis(html).endsWith('<span>more</span>')).toBe(true);
    expect(html).not.toContain('Today');
  });

  it('heights in proportion to the largest column; values written above', () => {
    const html = draw([col('1', 200), col('2', 100), col('3', 50)]);
    expect(bars(html)).toEqual([100, 50, 25]);
    expect(values(html)).toEqual(['200', '100', '50']);
  });

  it('the plot is role="img" with the aria-label; labels are real text', () => {
    render(<CategoryColumnChart columns={thirteen} ariaLabel="Item clicks by position: 1 gets 1,240" />);
    expect(screen.getByRole('img', { name: 'Item clicks by position: 1 gets 1,240' })).toBeTruthy();
    expect(screen.getByText('more')).toBeTruthy();
  });

  it('colour from the chart tokens by default; color, showValues and formatValue props', () => {
    expect(draw(thirteen)).toContain('background:var(--vs-chart-line-primary)');
    expect(draw(thirteen, { color: 'var(--vs-chart-series-1)' })).toContain('background:var(--vs-chart-series-1)');
    expect(draw(thirteen, { showValues: false })).not.toContain('vs-category-columns__value');
    expect(values(draw([col('1', 1240)], { formatValue: (n) => `${n} clicks` }))).toEqual(['1240 clicks']);
  });
});

describe('CategoryColumnChart: partial data', () => {
  it('a missing value is a gap (no bar, no value), never 0; the others keep their scale', () => {
    const html = draw([col('1', 100), col('2', null), col('3', 50)]);
    expect(bars(html)).toEqual([100, 50]);
    expect(values(html)).toEqual(['100', '50']);
    expect(html).toContain('<div class="vs-category-columns__col vs-category-columns__col--gap"></div>');
  });

  it('a real 0 is drawn as 0 (a flat bar with "0")', () => {
    expect(values(draw([col('1', 10), col('2', 0)]))).toEqual(['10', '0']);
  });

  it('categoryColumnValue / categoryColumnHeights', () => {
    for (const v of [-1, Number.NaN, Number.POSITIVE_INFINITY, null, undefined]) expect(categoryColumnValue(v)).toBeNull();
    expect(categoryColumnHeights([4, null, 2, 0])).toEqual([100, null, 50, 0]);
    expect(categoryColumnHeights([0, 0])).toEqual([0, 0]);
  });
});

describe('CategoryColumnChart: empty', () => {
  it('no columns: only the empty text', () => {
    const html = draw([], { empty: 'No clicks yet' });
    expect(html).toContain('<p class="vs-category-columns__empty">No clicks yet</p>');
    expect(html).not.toContain('role="img"');
  });

  it('every value missing: the empty text, not columns of 0', () => {
    const html = draw([col('1', null), col('2', undefined)]);
    expect(html).toContain('>No data</p>');
    expect(html).not.toMatch(/>0</);
  });
});
