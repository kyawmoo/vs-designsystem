import { afterEach, describe, expect, it } from 'vitest';
import SRC from '../../../blade/cascade.js?raw';
import fixtures from '../fixtures-cascade-delays.json';
import { cascadeRuntimeSuite } from '../components/cascade.testkit';

// Tests the plain script (blade/cascade.js) in jsdom: its timing gives the same answers as the React helper (shared fixtures), and its
// runtime passes the same behaviour suite as the React runtime.
type Api = {
  play: (el: HTMLElement) => () => void;
  playAll: (root?: ParentNode) => () => void;
  auto: () => void;
  cascadeDelays: (n: number, t?: object) => number[];
  readingOrder: (b: { top: number; left: number; height: number }[]) => number[];
};
function load(): Api {
  const mod: { exports: any } = { exports: {} };
  new Function('module', 'window', SRC)(mod, window);
  return mod.exports;
}

describe('VsCascade.cascadeDelays: the shared fixtures', () => {
  for (const f of fixtures as { name: string; count: number; timing: object; expected: number[] }[]) {
    it(f.name, () => expect(load().cascadeDelays(f.count, f.timing)).toEqual(f.expected));
  }
});

describe('VsCascade.readingOrder', () => {
  it('rows from the top, each row left to right', () => {
    expect(load().readingOrder([{ top: 0, left: 200, height: 90 }, { top: 0, left: 0, height: 90 }, { top: 100, left: 0, height: 90 }, { top: 5, left: 400, height: 40 }])).toEqual([1, 0, 3, 2]);
  });
});

describe('VsCascade.playAll', () => {
  it('plays every container in the scope and returns one stop for all', () => {
    document.body.innerHTML = '<div data-vs-cascade data-vs-cascade-after="none"><p></p></div><div data-vs-cascade data-vs-cascade-after="none"><p></p></div>';
    const stop = load().playAll();
    const els = Array.from(document.querySelectorAll('[data-vs-cascade]'));
    expect(els.map((e) => e.getAttribute('data-vs-cascade-state'))).toEqual(['playing', 'playing']);
    stop();
    expect(els.map((e) => e.getAttribute('data-vs-cascade-state'))).toEqual(['done', 'done']);
    document.body.innerHTML = '';
  });
  it('a container that is not an element is ignored', () => {
    expect(() => load().play(null as unknown as HTMLElement)()).not.toThrow();
  });
});

describe('VsCascade.auto', () => {
  const setLoading = (v: boolean) => Object.defineProperty(document, 'readyState', { configurable: true, get: () => (v ? 'loading' : 'complete') });
  afterEach(() => {
    delete (document as { readyState?: string }).readyState; // back to jsdom's own getter
    document.body.innerHTML = '';
  });
  it('while the page is parsed: each cascade is hidden (waiting) as it is inserted, and all start at DOMContentLoaded', async () => {
    setLoading(true);
    load().auto();
    document.body.innerHTML = '<div data-vs-cascade data-vs-cascade-name="b" data-vs-cascade-after="a"><p></p></div><div data-vs-cascade data-vs-cascade-name="a" data-vs-cascade-after="none"><p></p><p></p></div>';
    await Promise.resolve(); // the MutationObserver callback (a microtask, before the next paint)
    const [b, a] = Array.from(document.querySelectorAll('[data-vs-cascade]'));
    expect([b, a].map((e) => e.getAttribute('data-vs-cascade-state'))).toEqual(['waiting', 'waiting']);
    document.dispatchEvent(new Event('DOMContentLoaded'));
    expect(a.getAttribute('data-vs-cascade-state')).toBe('playing');
    expect(b.getAttribute('data-vs-cascade-state')).toBe('waiting'); // b waits for a, written before it
  });
  it('items: while the page is parsed, a block is marked (hidden) as soon as it is inserted', async () => {
    setLoading(true);
    load().auto();
    document.body.innerHTML = '<div data-vs-cascade data-vs-cascade-after="none" data-vs-cascade-items=".g > *"><div class="g"></div></div>';
    await Promise.resolve();
    const card = document.createElement('p');
    document.querySelector('.g')!.appendChild(card); // the parser adds the next card
    await Promise.resolve();
    expect(card.hasAttribute('data-vs-cascade-item')).toBe(true);
    document.dispatchEvent(new Event('DOMContentLoaded'));
    expect(document.querySelector('[data-vs-cascade]')!.getAttribute('data-vs-cascade-state')).toBe('playing');
  });
  it('after the page is parsed: plays them all at once', () => {
    setLoading(false);
    document.body.innerHTML = '<div data-vs-cascade data-vs-cascade-after="none"><p></p></div>';
    load().auto();
    expect(document.querySelector('[data-vs-cascade]')!.getAttribute('data-vs-cascade-state')).toBe('playing');
  });
});

cascadeRuntimeSuite('VsCascade.play (blade/cascade.js)', () => load().play);
