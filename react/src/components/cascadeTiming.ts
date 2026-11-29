/**
 * Cascade timing and order (docs: Cascade). The same rules are written in blade/cascade.js; both are tested against
 * src/fixtures-cascade-delays.json, so the React and Blade cascades give the same delays.
 */

export interface CascadeTiming {
  /** Gap between the first and the second block, in ms (default 180). */
  firstGap?: number;
  /** Each gap is this much of the one before it, more than 0 and at most 1 (default 0.85). */
  ratio?: number;
  /** A gap never gets shorter than this, in ms (default 30). */
  minGap?: number;
  /** No block starts later than this after the first one, in ms (default 1500). */
  maxTotal?: number;
}

export const CASCADE_DEFAULTS: Required<CascadeTiming> = { firstGap: 180, ratio: 0.85, minGap: 30, maxTotal: 1500 };

/** The longest a cascade waits for the step it follows (a wait in a circle, a step that never starts). */
export const CASCADE_MAX_WAIT_MS = 5000;

/** A cascade name: letters, digits, - and _ only, so it can be looked up safely. */
export const CASCADE_NAME = /^[A-Za-z0-9_-]+$/;

const pick = (v: unknown, fallback: number, ok: (n: number) => boolean) => (typeof v === 'number' && Number.isFinite(v) && ok(v) ? v : fallback);

/**
 * The delay (ms) of each of `count` blocks, in reading order. Gap k (between block k and k + 1) is max(minGap, firstGap * ratio^k),
 * so the blocks come slowly at first and then faster and faster; no delay passes maxTotal. A value that is out of range falls back to
 * its default.
 */
export function cascadeDelays(count: number, timing: CascadeTiming = {}): number[] {
  const n = typeof count === 'number' && Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  const firstGap = pick(timing.firstGap, CASCADE_DEFAULTS.firstGap, (v) => v >= 0);
  const ratio = pick(timing.ratio, CASCADE_DEFAULTS.ratio, (v) => v > 0 && v <= 1);
  const minGap = pick(timing.minGap, CASCADE_DEFAULTS.minGap, (v) => v >= 0);
  const maxTotal = pick(timing.maxTotal, CASCADE_DEFAULTS.maxTotal, (v) => v >= 0);
  const out: number[] = [];
  let t = 0;
  let gap = firstGap;
  for (let i = 0; i < n; i++) {
    out.push(Math.round(Math.min(t, maxTotal)));
    t += Math.max(minGap, gap);
    gap = gap * ratio;
  }
  return out;
}

export interface CascadeBox {
  top: number;
  left: number;
  height: number;
}

/**
 * Reading order of boxes: rows from the top, each row left to right. Returns the indexes of `boxes` in that order. A box is in the
 * current row when its top is above the middle of the row's first box, so blocks of different heights in one row stay together.
 */
export function cascadeReadingOrder(boxes: CascadeBox[]): number[] {
  const list = (boxes || []).map((b, i) => ({ i, top: +b.top || 0, left: +b.left || 0, height: Math.max(0, +b.height || 0) }));
  list.sort((a, b) => a.top - b.top || a.left - b.left || a.i - b.i);
  const rows: { top: number; height: number; items: typeof list }[] = [];
  for (const b of list) {
    const row = rows[rows.length - 1];
    if (row && b.top < row.top + Math.max(1, row.height / 2)) row.items.push(b);
    else rows.push({ top: b.top, height: b.height, items: [b] });
  }
  const order: number[] = [];
  for (const row of rows) {
    row.items.sort((a, b) => a.left - b.left || a.i - b.i);
    for (const b of row.items) order.push(b.i);
  }
  return order;
}
