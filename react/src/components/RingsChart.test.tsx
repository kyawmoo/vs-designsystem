import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RingsChart, ringHole, ringShare, ringRadius, RINGS_MISSING } from './RingsChart';
import type { Ring } from './RingsChart';

afterEach(cleanup);

const ring = (key: string, share: Ring['share'], extra: Partial<Ring> = {}): Ring => ({ key, label: key, share, ...extra });
const pair = [ring('Share of downloads', 52.6), ring('Share of visitors', 1)];
const draw = (rings: Ring[], props: Partial<React.ComponentProps<typeof RingsChart>> = {}) =>
  renderToStaticMarkup(<RingsChart rings={rings} ariaLabel="Downloads against visitors" {...props} />);
const arcs = (html: string) => [...html.matchAll(/class="vs-rings__arc"[^>]*r="([\d.]+)"[^>]*stroke-dasharray="([\d.]+) 100"/g)].map((m) => [Number(m[1]), Number(m[2])]);
const legend = (html: string) => [...html.matchAll(/vs-rings__legend-label">([^<]*)<\/span><span class="vs-rings__legend-value">([^<]*)</g)].map((m) => [m[1], m[2]]);

describe('RingsChart: normal data', () => {
  it('52.6 and 1: the outer ring covers 52.6%, the inner ring 1%', () => {
    const html = draw(pair);
    expect(arcs(html)).toEqual([[ringRadius(0), 52.6], [ringRadius(1), 1]]);
    expect(ringRadius(0)).toBeGreaterThan(ringRadius(1));
  });

  it('the first ring is written big in the middle; the legend is real text with every share', () => {
    const html = draw(pair, { caption: 'of downloads' });
    expect(html).toContain('<strong class="vs-rings__value">52.6%</strong>');
    expect(html).toContain('<span class="vs-rings__caption">of downloads</span>');
    expect(legend(html)).toEqual([['Share of downloads', '52.6%'], ['Share of visitors', '1%']]);
  });

  it('the rings are role="img" with the aria-label', () => {
    render(<RingsChart rings={pair} ariaLabel="Downloads 52.6%, visitors 1%" />);
    expect(screen.getByRole('img', { name: 'Downloads 52.6%, visitors 1%' }).tagName.toLowerCase()).toBe('svg');
  });

  it('colours: dark, dark green, blue by default (no purple); a colour prop replaces one', () => {
    const html = draw([...pair, ring('Third', 20)]);
    expect(html).toContain('stroke="var(--vs-chart-donut-1)"');
    expect(html).toContain('stroke="var(--vs-chart-donut-2)"');
    expect(html).toContain('stroke="var(--vs-chart-donut-4)"');
    expect(html).not.toContain('donut-3');
    expect(draw([ring('A', 10, { color: 'var(--vs-chart-series-1)' }), ring('B', 5)])).toContain('stroke="var(--vs-chart-series-1)"');
  });

  it('at most 3 rings are drawn', () => {
    expect((draw([ring('A', 1), ring('B', 2), ring('C', 3), ring('D', 4)]).match(/vs-rings__track"/g) ?? []).length).toBe(3);
  });
});

describe('RingsChart: partial data', () => {
  it('a share of 0 draws the track only (no arc) and reads 0%', () => {
    const html = draw([ring('A', 30), ring('B', 0)]);
    expect(arcs(html)).toEqual([[ringRadius(0), 30]]);
    expect((html.match(/class="vs-rings__track"/g) ?? []).length).toBe(2);
    expect(legend(html)[1]).toEqual(['B', '0%']);
  });

  it('a missing share is a dashed track and a dash, never 0', () => {
    for (const missing of [null, undefined, Number.NaN, -1, 120]) {
      const html = draw([ring('A', 30), ring('B', missing)]);
      expect(html).toContain('vs-rings__track vs-rings__track--missing');
      expect(legend(html)[1]).toEqual(['B', RINGS_MISSING]);
      expect(arcs(html)).toHaveLength(1);
    }
  });

  it('first ring missing: the middle shows the dash, the second ring still draws', () => {
    const html = draw([ring('A', null), ring('B', 12)]);
    expect(html).toContain(`<strong class="vs-rings__value">${RINGS_MISSING}</strong>`);
    expect(arcs(html)).toEqual([[ringRadius(1), 12]]);
  });

  it('ringShare', () => {
    expect(ringShare(0)).toBe(0);
    expect(ringShare(100)).toBe(100);
    for (const v of [-0.1, 100.1, Number.NaN, null, undefined, '5']) expect(ringShare(v)).toBeNull();
  });
});

describe('RingsChart: empty', () => {
  it('no rings: only the empty text', () => {
    const html = draw([], { empty: 'No downloads yet' });
    expect(html).toContain('<p class="vs-rings__empty">No downloads yet</p>');
    expect(html).not.toContain('<svg');
  });

  it('every share missing: the empty text, not rings of 0%', () => {
    const html = draw([ring('A', null), ring('B', undefined)]);
    expect(html).toContain('>No data</p>');
    expect(html).not.toContain('0%');
  });
});

describe('RingsChart: middle', () => {
  it('ringHole: the middle is wider with 2 rings than with 3', () => {
    expect(ringHole(2)).toBe(56);
    expect(ringHole(3)).toBe(32);
    expect(draw(pair)).toContain('class="vs-rings__hole" style="width:56%"');
  });
});
