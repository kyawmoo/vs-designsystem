import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GaugeChart, gaugePercentText, gaugeShare } from './GaugeChart';

afterEach(cleanup);

const gauge = (part: number | null | undefined, whole: number | null | undefined, props: Partial<React.ComponentProps<typeof GaugeChart>> = {}) =>
  renderToStaticMarkup(<GaugeChart part={part} whole={whole} ariaLabel="Found nothing" partLabel="Found nothing" restLabel="Found something" {...props} />);
const dash = (html: string) => /class="vs-gauge__arc"[^>]*stroke-dasharray="([\d.]+) 100"/.exec(html)?.[1];
const legend = (html: string) => [...html.matchAll(/vs-gauge__legend-label">([^<]*)<\/span><span class="vs-gauge__legend-value">([^<]*)</g)].map((m) => [m[1], m[2]]);

describe('GaugeChart: shares', () => {
  it('part 85 of 100: the arc covers 85% and the middle says 85%', () => {
    const html = gauge(85, 100);
    expect(dash(html)).toBe('85');
    expect(html).toContain('pathLength="100"');
    expect(html).toContain('<strong class="vs-gauge__value">85%</strong>');
  });

  it('part 37 of 220: 16.8%, the legend names the part and the rest with their amounts', () => {
    const html = gauge(37, 220, { caption: 'of searches' });
    expect(Number(dash(html))).toBeCloseTo(16.818, 2);
    expect(html).toContain('>16.8%<');
    expect(html).toContain('of searches');
    expect(legend(html)).toEqual([['Found nothing', '37'], ['Found something', '183']]);
    expect(html).toContain('<title>Found nothing: 37 of 220 (16.8%)</title>');
  });

  it('percent text: whole numbers without a decimal, one decimal otherwise, a sliver is "<0.1%"', () => {
    expect(gaugePercentText(85)).toBe('85%');
    expect(gaugePercentText(15.34)).toBe('15.3%');
    expect(gaugePercentText(0.04)).toBe('<0.1%');
    expect(gaugePercentText(0)).toBe('0%');
    expect(gaugePercentText(100)).toBe('100%');
  });

  it('a real 0 of a real whole is drawn as 0% (a true zero), with no arc', () => {
    const html = gauge(0, 50);
    expect(html).toContain('>0%<');
    expect(html).not.toContain('vs-gauge__arc');
    expect(legend(html)).toEqual([['Found nothing', '0'], ['Found something', '50']]);
  });

  it('the whole is the part: 100%', () => {
    expect(dash(gauge(9, 9))).toBe('100');
  });
});

describe('GaugeChart: empty and bad data is never a 0', () => {
  for (const [name, part, whole] of [
    ['a whole of 0', 0, 0],
    ['a missing part', null, 10],
    ['a missing whole', 3, undefined],
    ['a negative part', -1, 10],
    ['a part above the whole', 12, 10],
    ['NaN', Number.NaN, 10],
    ['Infinity', 3, Number.POSITIVE_INFINITY],
  ] as const) {
    it(`${name}: the empty text, the track only, no legend, no NaN or %`, () => {
      expect(gaugeShare(part, whole)).toBeNull();
      const html = gauge(part, whole, { empty: 'No searches yet' });
      expect(html).toContain('No searches yet');
      expect(html).toContain('vs-gauge__track');
      expect(html).not.toContain('vs-gauge__arc');
      expect(html).not.toContain('vs-gauge__legend');
      expect(html).not.toMatch(/NaN|Infinity|>[^<]*\d%</); // no percentage text
    });
  }
});

describe('GaugeChart: colour, legend and accessibility', () => {
  it('colours are tokens only: the arc is --vs-chart-donut-1 by default, the track and the rest swatch --vs-meter-track; no hex', () => {
    const html = gauge(3, 10);
    expect(html).toContain('stroke="var(--vs-chart-donut-1)"');
    expect(html).toContain('stroke="var(--vs-meter-track)"');
    expect(html).toContain('background:var(--vs-meter-track)');
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(gauge(3, 10, { color: 'var(--vs-chart-series-2)' })).toContain('stroke="var(--vs-chart-series-2)"');
  });

  it('one-item legend without restLabel; no legend with legend={false}', () => {
    expect(legend(gauge(3, 10, { restLabel: undefined }))).toEqual([['Found nothing', '3']]);
    expect(gauge(3, 10, { legend: false })).not.toContain('vs-gauge__legend');
  });

  it('screen readers get role="img" with the label, and the percentage and legend as real text', () => {
    render(<GaugeChart part={37} whole={220} ariaLabel="Searches that found nothing: 37 of 220" partLabel="Found nothing" restLabel="Found something" caption="of searches" />);
    expect(screen.getByRole('img', { name: 'Searches that found nothing: 37 of 220' })).toBeTruthy();
    expect(screen.getByText('16.8%')).toBeTruthy();
    expect(screen.getByText('Found something')).toBeTruthy();
  });

  it('formatValue is used for the amounts', () => {
    expect(legend(gauge(1200, 4000, { formatValue: (v) => `${v / 1000}k` }))).toEqual([['Found nothing', '1.2k'], ['Found something', '2.8k']]);
  });
});
