import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WeeklyLineChart, weeklyLineRuns, weeklyLineX } from './WeeklyLineChart';
import type { WeeklyColumn } from './WeeklyColumnChart';

afterEach(cleanup);

const week = (label: string, v: number | null, partial = false): WeeklyColumn => ({ key: label, label, values: [v], partial });
const five = [week('9 Nov', 40), week('16 Nov', 60), week('23 Nov', 50), week('30 Nov', 80), week('7 Dec', 20, true)];
const series = [{ label: 'Links to our site' }];
const draw = (columns: WeeklyColumn[], props: Partial<React.ComponentProps<typeof WeeklyLineChart>> = {}) =>
  renderToStaticMarkup(<WeeklyLineChart columns={columns} series={series} ariaLabel="Links per week" {...props} />);
const solid = (html: string) => [...html.matchAll(/class="vs-weekly-line__line" d="([^"]*)"/g)].map((m) => m[1]);
const dashed = (html: string) => [...html.matchAll(/class="vs-weekly-line__line vs-weekly-line__line--running" d="([^"]*)"/g)].map((m) => m[1]);
const dots = (html: string) => [...html.matchAll(/class="(vs-weekly-line__dot[^"]*)"/g)].map((m) => m[1]);

describe('WeeklyLineChart: normal data', () => {
  it('4 whole weeks and a running week: the last segment is dashed, its dot hollow', () => {
    const html = draw(five);
    expect(solid(html)).toEqual(['M8.33 50 L25 25 L41.67 37.5 L58.33 0']);
    expect(dashed(html)).toEqual(['M58.33 0 L75 75']);
    expect(dots(html)).toEqual([...Array(4).fill('vs-weekly-line__dot'), 'vs-weekly-line__dot vs-weekly-line__dot--running']);
  });

  it('exactly one empty future week slot follows the data, and a Today mark shows', () => {
    const html = draw(five, { todayAt: 4.6 });
    expect(html).toContain('grid-template-columns:repeat(6, minmax(0, 1fr))');
    const axis = html.match(/class="vs-weekly-chart__axis vs-weekly-line__axis"[^>]*>(.*?)<\/div>/)![1];
    expect(axis).toBe('<span>9 Nov</span><span>16 Nov</span><span>23 Nov</span><span>30 Nov</span><span>7 Dec</span><span></span>');
    expect(html).toContain('<span>Today</span>');
    expect(html).toContain('class="vs-weekly-chart__today" style="left:76.7%"');
    expect(weeklyLineX(4, 6)).toBe(75);
  });

  it('the plot is role="img" with the aria-label; the legend is real text', () => {
    render(<WeeklyLineChart columns={five} series={series} ariaLabel="Links per week: 80 at most" />);
    expect(screen.getByRole('img', { name: 'Links per week: 80 at most' })).toBeTruthy();
    expect(screen.getByText('Links to our site').closest('li')).not.toBeNull();
  });

  it('colours come from the series tokens by default, a series colour replaces it', () => {
    expect(draw(five)).toContain('stroke:var(--vs-chart-series-1)');
    expect(draw(five, { series: [{ label: 'L', color: 'var(--vs-chart-line-primary)' }] })).toContain('stroke:var(--vs-chart-line-primary)');
  });

  it('two series are two lines (not stacked); area={false} draws no area', () => {
    const cols = [{ key: 'a', label: 'a', values: [10, 5] }, { key: 'b', label: 'b', values: [20, 10] }];
    const html = draw(cols, { series: [{ label: 'One' }, { label: 'Two' }] });
    expect(solid(html)).toEqual(['M16.67 50 L50 0', 'M16.67 75 L50 50']);
    expect((html.match(/vs-weekly-line__area/g) ?? []).length).toBe(2);
    expect(draw(cols, { series: [{ label: 'One' }, { label: 'Two' }], area: false })).not.toContain('vs-weekly-line__area');
  });

  it('markers are placed and listed', () => {
    const html = draw(five, { markers: [{ id: 1, label: 'New download page', at: 2.5 }] });
    expect(html).toContain('class="vs-weekly-chart__marker" style="left:41.7%"');
    expect(html).toContain('New download page');
  });
});

describe('WeeklyLineChart: partial data', () => {
  it('a missing week breaks the line (a gap, never a drop to 0)', () => {
    const html = draw([week('a', 10), week('b', 20), week('c', null), week('d', 10), week('e', 5)]);
    expect(solid(html)).toEqual(['M8.33 50 L25 0', 'M58.33 50 L75 75']);
    expect(dots(html)).toHaveLength(4);
    expect(html).not.toMatch(/L41\.67 100/);
  });

  it('a running week after a missing week is a hollow dot alone (no dashed segment)', () => {
    const html = draw([week('a', 10), week('b', null), week('c', 4, true)]);
    expect(dashed(html)).toEqual([]);
    expect(dots(html)[1]).toBe('vs-weekly-line__dot vs-weekly-line__dot--running');
  });

  it('weeklyLineRuns: negative and NaN count as missing; a real 0 is on the baseline', () => {
    const runs = weeklyLineRuns([week('a', 4), week('b', -1), week('c', Number.NaN), week('d', 0)], 0, 4);
    expect(runs.map((r) => r.map((p) => [p.i, p.y]))).toEqual([[[0, 0]], [[3, 100]]]);
  });
});

describe('WeeklyLineChart: empty', () => {
  it('no weeks: only the empty text', () => {
    const html = draw([], { empty: 'No links yet' });
    expect(html).toContain('<p class="vs-weekly-line__empty">No links yet</p>');
    expect(html).not.toContain('role="img"');
  });

  it('every week missing: the empty text, not a flat line at 0', () => {
    const html = draw([week('a', null), week('b', null)]);
    expect(html).toContain('>No data</p>');
    expect(html).not.toContain('<path');
  });
});
