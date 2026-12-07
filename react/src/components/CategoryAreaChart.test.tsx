import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CategoryAreaChart, categorySegments, categoryValue, categoryX } from './CategoryAreaChart';
import type { CategoryPoint } from './CategoryAreaChart';

afterEach(cleanup);

const pts = (values: Array<number | null | undefined>): CategoryPoint[] => values.map((value, i) => ({ key: String(i + 1), label: String(i + 1), value }));
const twelve = [120, 96, 80, 70, 55, 48, 40, 36, 30, 26, 22, 20];
const draw = (points: CategoryPoint[], props: Partial<React.ComponentProps<typeof CategoryAreaChart>> = {}) =>
  renderToStaticMarkup(<CategoryAreaChart points={points} ariaLabel="Clicks by position" {...props} />);
const lines = (html: string) => [...html.matchAll(/class="vs-area-chart__line" d="([^"]*)"/g)].map((m) => m[1]);
const areas = (html: string) => (html.match(/class="vs-area-chart__area"/g) ?? []).length;
const ticks = (html: string) => [...html.matchAll(/class="vs-area-chart__tick[^"]*"[^>]*>([^<]*)</g)].map((m) => m[1]);

describe('CategoryAreaChart: normal data', () => {
  it('12 values: 12 points joined by one line, the area filled', () => {
    const html = draw(pts(twelve));
    expect(lines(html)).toHaveLength(1);
    expect((lines(html)[0].match(/[ML]/g) ?? []).length).toBe(12);
    expect(areas(html)).toBe(1);
    expect(lines(html)[0].startsWith('M0 0 L9.09 20')).toBe(true);
    expect(lines(html)[0].endsWith('L100 83.33')).toBe(true);
  });

  it('the plot is role="img" with the aria-label; all 12 labels on the axis', () => {
    render(<CategoryAreaChart points={pts(twelve)} ariaLabel="Clicks by position: 1 gets 120" />);
    expect(screen.getByRole('img', { name: 'Clicks by position: 1 gets 120' })).toBeTruthy();
    expect(ticks(draw(pts(twelve)))).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']);
  });

  it('axisLabels="ends": only the first and the last label', () => {
    expect(ticks(draw(pts(twelve), { axisLabels: 'ends' }))).toEqual(['1', '12']);
  });

  it('the first point is marked with a dot and its formatted value; markFirst={false} removes it', () => {
    const html = draw(pts([1200, 800, 400]));
    expect(html).toContain('<span class="vs-area-chart__value">1,200</span>');
    expect(html).toContain('class="vs-area-chart__first" style="left:0%;top:0%"');
    expect(draw(pts([1200, 800]), { markFirst: false })).not.toContain('vs-area-chart__first');
  });

  it('default colour is the dark green line token; a colour prop replaces it', () => {
    expect(draw(pts(twelve))).toContain('--vs-area-chart-color:var(--vs-chart-line-primary)');
    expect(draw(pts(twelve), { color: 'var(--vs-chart-series-2)' })).toContain('--vs-area-chart-color:var(--vs-chart-series-2)');
  });
});

describe('CategoryAreaChart: partial data', () => {
  it('a missing value breaks the line into two runs (a gap, not a drop to 0)', () => {
    const html = draw(pts([10, 8, null, 6, 4]));
    const l = lines(html);
    expect(l).toHaveLength(2);
    expect(l[0]).toBe('M0 0 L25 20');
    expect(l[1]).toBe('M75 40 L100 60');
    expect(html).not.toContain('L50 100');
  });

  it('a point with no neighbour is drawn as a dot (not lost)', () => {
    const html = draw(pts([10, null, 6, null, 4]), { markFirst: false });
    expect(lines(html)).toHaveLength(0);
    expect((html.match(/vs-area-chart__dot--lone/g) ?? []).length).toBe(3);
  });

  it('a real 0 sits on the baseline', () => {
    expect(categorySegments([5, 0])).toEqual([[[0, 0], [100, 100]]]);
  });

  it('categoryValue / categoryX', () => {
    for (const v of [-1, Number.NaN, Number.POSITIVE_INFINITY, null, undefined]) expect(categoryValue(v)).toBeNull();
    expect(categoryX(0, 1)).toBe(50);
    expect(categoryX(2, 3)).toBe(100);
  });
});

describe('CategoryAreaChart: empty', () => {
  it('no points: only the empty text, no plot', () => {
    const html = draw([], { empty: 'No clicks yet' });
    expect(html).toContain('<p class="vs-area-chart__empty">No clicks yet</p>');
    expect(html).not.toContain('role="img"');
  });

  it('every value missing: the empty text, not a flat line at 0', () => {
    const html = draw(pts([null, undefined, -3]));
    expect(html).toContain('>No data</p>');
    expect(html).not.toContain('<path');
  });
});
