import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WaffleChart, waffleAmount, waffleSquares } from './WaffleChart';
import type { WafflePart } from './WaffleChart';

afterEach(cleanup);

const part = (key: string, value: number, extra: Partial<WafflePart> = {}): WafflePart => ({ key, label: key[0].toUpperCase() + key.slice(1), value, ...extra });
const waffle = (parts: WafflePart[], props: Partial<React.ComponentProps<typeof WaffleChart>> = {}) =>
  renderToStaticMarkup(<WaffleChart parts={parts} ariaLabel="Who clicked Download" {...props} />);
const cellsOf = (html: string, color: string) => (html.match(new RegExp(`class="vs-waffle__cell" style="background:${color.replace(/[()]/g, '\\$&')}"`, 'g')) ?? []).length;
const legend = (html: string) =>
  [...html.matchAll(/vs-waffle__legend-label">([^<]*)<\/span><span class="vs-waffle__legend-value">([^<]*)<\/span><span class="vs-waffle__legend-pct">([^<]*)</g)].map((m) => [m[1], m[2], m[3]]);

describe('WaffleChart: squares', () => {
  it('60 and 40: 60 squares and 40 squares, 100 in all, shares 60% and 40%', () => {
    const html = waffle([part('member', 60), part('guest', 40)]);
    expect(cellsOf(html, 'var(--vs-chart-donut-1)')).toBe(60);
    expect(cellsOf(html, 'var(--vs-chart-donut-2)')).toBe(40);
    expect((html.match(/vs-waffle__cell/g) ?? []).length).toBe(100);
    expect(legend(html)).toEqual([['Member', '60', '60%'], ['Guest', '40', '40%']]);
  });

  it('three parts that round badly (1, 1, 1) still make 100 squares: 34, 33, 33 (ties go to the earlier part)', () => {
    expect(waffleSquares([1, 1, 1])).toEqual([34, 33, 33]);
    expect(waffleSquares([100, 60, 40]).reduce((a, b) => a + b, 0)).toBe(100);
    expect(waffleSquares([2, 2, 2, 1])).toEqual([29, 29, 28, 14]);
  });

  it('the shares come from the total, whatever its size (200 members, 120 guests, 80 subscribers = 50 / 30 / 20)', () => {
    expect(waffleSquares([200, 120, 80])).toEqual([50, 30, 20]);
  });

  it('a part too small for a square keeps its legend row as "<1%"; a 0 part gets no square and "0%"', () => {
    const html = waffle([part('big', 999), part('tiny', 1), part('none', 0)]);
    expect(legend(html)).toEqual([['Big', '999', '100%'], ['Tiny', '1', '&lt;1%'], ['None', '0', '0%']]);
    expect(cellsOf(html, 'var(--vs-chart-donut-2)')).toBe(0);
  });

  it('squares are filled part after part, in order', () => {
    const html = waffle([part('a', 3), part('b', 97)]);
    const order = [...html.matchAll(/vs-waffle__cell" style="background:var\(--vs-chart-donut-(\d)\)/g)].map((m) => m[1]);
    expect(order.slice(0, 3)).toEqual(['1', '1', '1']);
    expect(order[3]).toBe('2');
  });
});

describe('WaffleChart: empty and bad data is never a 0', () => {
  for (const [name, parts] of [
    ['no parts', []],
    ['every value 0', [part('a', 0), part('b', 0)]],
    ['negative and NaN', [part('a', -5), part('b', Number.NaN)]],
  ] as const) {
    it(`${name}: the empty text, no grid, no legend, no NaN`, () => {
      const html = waffle([...parts], { empty: 'No download button clicks yet' });
      expect(html).toContain('No download button clicks yet');
      expect(html).not.toContain('vs-waffle__grid');
      expect(html).not.toContain('vs-waffle__legend');
      expect(html).not.toMatch(/NaN|Infinity/);
    });
  }

  it('a negative or non-finite value counts as 0', () => {
    expect([waffleAmount(-1), waffleAmount(Number.NaN), waffleAmount(Number.POSITIVE_INFINITY), waffleAmount(4)]).toEqual([0, 0, 0, 4]);
    expect(waffleSquares([5, -3, Number.NaN])).toEqual([100, 0, 0]);
  });
});

describe('WaffleChart: colour, legend and accessibility', () => {
  it('colours are tokens only: --vs-chart-donut-1.. by default, a part can bring its own token; no hex', () => {
    const html = waffle([part('a', 1), part('b', 1, { color: 'var(--vs-chart-series-2)' })]);
    expect(html).toContain('background:var(--vs-chart-donut-1)');
    expect(html).toContain('background:var(--vs-chart-series-2)');
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });

  it('every square has a hover text with name, amount and share', () => {
    expect(waffle([part('member', 60), part('guest', 40)])).toContain('title="Guest: 40 (40%)"');
  });

  it('legend={false} hides the legend; formatValue formats the amounts', () => {
    expect(waffle([part('a', 1)], { legend: false })).not.toContain('vs-waffle__legend');
    expect(legend(waffle([part('a', 1500), part('b', 500)], { formatValue: (v) => `${v / 1000}k` }))).toEqual([['A', '1.5k', '75%'], ['B', '0.5k', '25%']]);
  });

  it('screen readers get role="img" with the label, and the legend as real text', () => {
    render(<WaffleChart parts={[part('member', 100), part('guest', 60)]} ariaLabel="Who clicked Download: 100 members, 60 guests" />);
    expect(screen.getByRole('img', { name: 'Who clicked Download: 100 members, 60 guests' })).toBeTruthy();
    expect(screen.getByText('Member')).toBeTruthy();
    expect(screen.getByText('63%')).toBeTruthy();
  });
});
