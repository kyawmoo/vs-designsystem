import { describe, expect, it } from 'vitest';
import fixtures from '../fixtures-cascade-delays.json';
import { CASCADE_DEFAULTS, cascadeDelays, cascadeReadingOrder } from './cascadeTiming';

describe('cascadeDelays: the shared fixtures (the Blade script is tested against the same file)', () => {
  for (const f of fixtures as { name: string; count: number; timing: object; expected: number[] }[]) {
    it(f.name, () => expect(cascadeDelays(f.count, f.timing)).toEqual(f.expected));
  }
});

describe('cascadeDelays: the requirement (slow at first, then faster and faster)', () => {
  const gaps = (d: number[]) => d.slice(1).map((x, i) => x - d[i]);
  it('the first gaps by hand: 180, then 180 x 0.85 = 153, then 130, 111 (rounded)', () => {
    expect(gaps(cascadeDelays(5))).toEqual([180, 153, 130, 111]);
  });
  it('every gap is shorter than or equal to the one before it, and never under the minimum (until the cap)', () => {
    const g = gaps(cascadeDelays(14));
    for (let i = 1; i < g.length; i++) expect(g[i]).toBeLessThanOrEqual(g[i - 1]);
    for (const x of g) expect(x).toBeGreaterThanOrEqual(CASCADE_DEFAULTS.minGap - 1); // -1: rounding of each delay
  });
  it('no block starts later than the cap, so a long list does not make the viewer wait', () => {
    const d = cascadeDelays(200);
    expect(Math.max(...d)).toBe(CASCADE_DEFAULTS.maxTotal);
    expect(d).toHaveLength(200);
  });
  it('the first block starts at once', () => {
    expect(cascadeDelays(3)[0]).toBe(0);
  });
});

describe('cascadeReadingOrder', () => {
  it('rows from the top, each row left to right, whatever the markup order', () => {
    const boxes = [
      { top: 100, left: 0, height: 90 },
      { top: 0, left: 340, height: 90 },
      { top: 0, left: 0, height: 90 },
      { top: 100, left: 170, height: 90 },
      { top: 0, left: 170, height: 90 },
    ];
    expect(cascadeReadingOrder(boxes)).toEqual([2, 4, 1, 0, 3]);
  });
  it('blocks of different heights in one row stay in that row (a top a few px lower)', () => {
    expect(cascadeReadingOrder([{ top: 6, left: 0, height: 40 }, { top: 0, left: 200, height: 120 }, { top: 130, left: 0, height: 90 }])).toEqual([0, 1, 2]);
  });
  it('one column (a phone): top to bottom', () => {
    expect(cascadeReadingOrder([{ top: 200, left: 16, height: 90 }, { top: 0, left: 16, height: 90 }, { top: 100, left: 16, height: 90 }])).toEqual([1, 2, 0]);
  });
  it('the same place keeps the markup order; empty input gives an empty order', () => {
    expect(cascadeReadingOrder([{ top: 0, left: 0, height: 0 }, { top: 0, left: 0, height: 0 }])).toEqual([0, 1]);
    expect(cascadeReadingOrder([])).toEqual([]);
  });
});
