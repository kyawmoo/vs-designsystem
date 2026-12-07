import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LollipopChart, lollipopLengths, lollipopValue, LOLLIPOP_MISSING } from './LollipopChart';
import type { LollipopItem } from './LollipopChart';

afterEach(cleanup);

const item = (key: string, value: LollipopItem['value'], extra: Partial<LollipopItem> = {}): LollipopItem => ({ key, label: key, value, ...extra });
const sources = [item('Google', 420), item('Direct', 180), item('Pinterest', 95), item('Facebook', 40)];
const weeks = [item('16 Nov', 30), item('23 Nov', 42), item('30 Nov', null), item('7 Dec', 12, { running: true })];
const draw = (items: LollipopItem[], props: Partial<React.ComponentProps<typeof LollipopChart>> = {}) =>
  renderToStaticMarkup(<LollipopChart items={items} ariaLabel="Downloads by source" {...props} />);
const widths = (html: string) => [...html.matchAll(/vs-lollipop__stick" style="width:([\d.]+)%"/g)].map((m) => Number(m[1]));
const heights = (html: string) => [...html.matchAll(/vs-lollipop__stem" style="height:([\d.]+)%"/g)].map((m) => Number(m[1]));
const valuesOf = (html: string) => [...html.matchAll(/class="vs-lollipop__value">([^<]*)</g)].map((m) => m[1]);

describe('LollipopChart: horizontal (ranked rows)', () => {
  it('4 ranked rows: the longest line is the largest value (100%), the others in proportion', () => {
    const html = draw(sources);
    expect(widths(html)).toEqual([100, 42.9, 22.6, 9.5]);
    expect(Math.max(...widths(html))).toBe(widths(html)[0]);
    expect(valuesOf(html)).toEqual(['420', '180', '95', '40']);
  });

  it('the plot is role="img" with the aria-label; labels are in order', () => {
    render(<LollipopChart items={sources} ariaLabel="Downloads by source: Google 420" />);
    const plot = screen.getByRole('img', { name: 'Downloads by source: Google 420' });
    expect([...plot.querySelectorAll('.vs-lollipop__label')].map((e) => e.textContent)).toEqual(['Google', 'Direct', 'Pinterest', 'Facebook']);
  });

  it('default colour is the dark green line token; a colour prop replaces it', () => {
    expect(draw(sources)).toContain('--vs-lollipop-color:var(--vs-chart-line-primary)');
    expect(draw(sources, { color: 'var(--vs-chart-series-2)' })).toContain('--vs-lollipop-color:var(--vs-chart-series-2)');
  });

  it('formatValue is used', () => {
    expect(valuesOf(draw(sources.slice(0, 2), { formatValue: (n) => `${n} dl` }))).toEqual(['420 dl', '180 dl']);
  });
});

describe('LollipopChart: vertical (weeks)', () => {
  it('a running week: hollow dot and "*" after its label, plus the note as real text', () => {
    const html = draw(weeks, { orientation: 'vertical' });
    expect((html.match(/vs-lollipop__dot vs-lollipop__dot--running/g) ?? []).length).toBe(1);
    expect((html.match(/class="vs-lollipop__dot"/g) ?? []).length).toBe(2);
    expect(html).toContain('<span>7 Dec*</span>');
    expect(html).toContain('<span>16 Nov</span>');
    expect(html).toContain('<p class="vs-lollipop__note">* Week still running</p>');
  });

  it('heights in proportion to the largest week', () => {
    expect(heights(draw(weeks, { orientation: 'vertical' }))).toEqual([71.4, 100, 28.6]);
  });

  it('no running week: no note', () => {
    expect(draw(weeks.slice(0, 2), { orientation: 'vertical' })).not.toContain('vs-lollipop__note');
  });
});

describe('LollipopChart: partial data', () => {
  it('a missing week is a gap (no stem, no dot), never 0; the others still draw', () => {
    const html = draw(weeks, { orientation: 'vertical' });
    expect(html).toContain('<div class="vs-lollipop__col vs-lollipop__col--gap"></div>');
    expect(heights(html)).toHaveLength(3);
    expect(valuesOf(html)).toEqual(['30', '42', '12']);
  });

  it('a missing row shows a dash and no line; a real 0 draws a 0-length line with its dot', () => {
    const html = draw([item('Google', 10), item('Bing', null), item('Yahoo', 0)]);
    expect(valuesOf(html)).toEqual(['10', LOLLIPOP_MISSING, '0']);
    expect(widths(html)).toEqual([100, 0]);
    expect(html).toContain('vs-lollipop__row vs-lollipop__row--gap');
  });

  it('lollipopValue / lollipopLengths: negative, NaN, Infinity, null and undefined are missing', () => {
    for (const v of [-1, Number.NaN, Number.POSITIVE_INFINITY, null, undefined]) expect(lollipopValue(v)).toBeNull();
    expect(lollipopLengths([5, null, 10, -2])).toEqual([50, null, 100, null]);
    expect(lollipopLengths([0, 0])).toEqual([0, 0]);
  });
});

describe('LollipopChart: empty', () => {
  it('no items: only the empty text, no plot', () => {
    const html = draw([], { empty: 'No downloads yet' });
    expect(html).toContain('<p class="vs-lollipop__empty">No downloads yet</p>');
    expect(html).not.toContain('role="img"');
  });

  it('every value missing: the empty text, not a row of zeros', () => {
    const html = draw([item('A', null), item('B', undefined)], { orientation: 'vertical' });
    expect(html).toContain('>No data</p>');
    expect(html).not.toContain('role="img"');
    expect(html).not.toMatch(/>0</);
  });
});
