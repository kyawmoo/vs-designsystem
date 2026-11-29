import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * One behaviour suite for both Cascade runtimes: blade/cascade.js (VsCascade.play) and the React runtime (playCascade). Both must pass
 * the same scenarios, so a React cascade and a Blade cascade behave the same and can wait for each other. Not a test file by itself:
 * blade/cascade.test.ts and cascadeRuntime.test.ts call it. jsdom has no layout, so every block is at 0,0 and the reading order is
 * the markup order here (the order itself is tested in cascadeTiming.test.ts and in a real browser).
 */

type Play = (el: HTMLElement) => () => void;

const box = (name: string | null, n: number, attrs: Record<string, string> = {}) => {
  const el = document.createElement('div');
  el.setAttribute('data-vs-cascade', '');
  if (name) el.setAttribute('data-vs-cascade-name', name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (let i = 0; i < n; i++) el.appendChild(document.createElement('div'));
  document.body.appendChild(el);
  return el;
};
const state = (el: Element) => el.getAttribute('data-vs-cascade-state');
const delays = (el: Element) => Array.from(el.children).map((c) => (c as HTMLElement).style.getPropertyValue('--vs-cascade-delay'));

// Default tokens: 3 blocks start at 0, 180, 333 ms; each takes 420 ms, so 3 blocks end at 753 ms.
const END3 = 333 + 420;

export function cascadeRuntimeSuite(label: string, getPlay: () => Play) {
  describe(`${label}: behaviour`, () => {
    let play: Play;
    let warn: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] });
      play = getPlay();
      warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    });
    afterEach(() => {
      vi.useRealTimers();
      warn.mockRestore();
      document.body.innerHTML = '';
      delete (window as { matchMedia?: unknown }).matchMedia;
    });

    it('after="none": plays at once with growing delays, then the blocks are plain', () => {
      const a = box('a', 3, { 'data-vs-cascade-after': 'none' });
      const ends: string[] = [];
      document.addEventListener('vs-cascade:end', (e) => ends.push((e as CustomEvent).detail.name), { once: true });
      play(a);
      expect(state(a)).toBe('playing');
      expect(delays(a)).toEqual(['0ms', '180ms', '333ms']);
      vi.advanceTimersByTime(END3 - 1);
      expect(state(a)).toBe('playing');
      vi.advanceTimersByTime(1);
      expect(state(a)).toBe('done');
      expect(delays(a)).toEqual(['', '', '']);
      expect(ends).toEqual(['a']);
    });

    it('default after (reveal) with no curtain on the page: plays at once', () => {
      const a = box(null, 2);
      play(a);
      expect(state(a)).toBe('playing');
    });

    it('waits for the Reveal curtain: hidden (waiting) until it ends', () => {
      const curtain = document.createElement('div');
      curtain.className = 'vs-reveal-curtain';
      document.body.appendChild(curtain);
      const a = box(null, 2);
      play(a);
      expect(state(a)).toBe('waiting');
      vi.advanceTimersByTime(1049); // jsdom cannot list animations: the curtain's full time from the token default
      expect(state(a)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(a)).toBe('playing');
    });

    it('a curtain that the browser reports as half done: waits only for what is left', () => {
      const curtain = document.createElement('div');
      curtain.className = 'vs-reveal-curtain';
      (curtain as unknown as { getAnimations: () => unknown[] }).getAnimations = () => [{ currentTime: 600, effect: { getComputedTiming: () => ({ endTime: 1050 }) } }];
      document.body.appendChild(curtain);
      const a = box(null, 2);
      play(a);
      vi.advanceTimersByTime(449);
      expect(state(a)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(a)).toBe('playing');
    });

    it('B after A: B waits until A has ended', () => {
      const a = box('a', 3, { 'data-vs-cascade-after': 'none' });
      const b = box('b', 2, { 'data-vs-cascade-after': 'a' });
      play(a);
      play(b);
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(END3 - 1);
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(b)).toBe('playing');
    });

    it('B after A also works when B is started first (markup order, React effect order)', () => {
      const b = box('b', 2, { 'data-vs-cascade-after': 'a' });
      const a = box('a', 3, { 'data-vs-cascade-after': 'none' });
      play(b);
      play(a);
      vi.advanceTimersByTime(0);
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(END3 - 1);
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(b)).toBe('playing');
    });

    it('B after A, where A is still waiting for its own step: a chain', () => {
      const a = box('a', 3, { 'data-vs-cascade-after': 'none', 'data-vs-cascade-offset': '500' });
      const b = box('b', 2, { 'data-vs-cascade-after': 'a' });
      play(a);
      play(b);
      vi.advanceTimersByTime(500);
      expect(state(a)).toBe('playing');
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(END3 - 1);
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(b)).toBe('playing');
    });

    it('a negative offset overlaps the end of the step it follows; a positive one waits longer', () => {
      const a = box('a', 3, { 'data-vs-cascade-after': 'none' });
      const b = box('b', 2, { 'data-vs-cascade-after': 'a', 'data-vs-cascade-offset': '-300' });
      const c = box('c', 2, { 'data-vs-cascade-after': 'a', 'data-vs-cascade-offset': '200' });
      play(a);
      play(b);
      play(c);
      vi.advanceTimersByTime(END3 - 300 - 1);
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(b)).toBe('playing');
      vi.advanceTimersByTime(300 + 200 - 1);
      expect(state(c)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(c)).toBe('playing');
    });

    it('after a name that is not on the page: never hidden, starts at once, with a warning', () => {
      const b = box('b', 2, { 'data-vs-cascade-after': 'missing' });
      play(b);
      expect(state(b)).toBe('playing');
      expect(warn).toHaveBeenCalled();
    });

    it('after an invalid name (quotes, spaces): starts at once, no selector error', () => {
      const b = box('b', 2, { 'data-vs-cascade-after': 'a"] , body [x="' });
      expect(() => play(b)).not.toThrow();
      expect(state(b)).toBe('playing');
    });

    it('after a cascade that is on the page but never started: starts on the next tick, with a warning', () => {
      box('a', 2); // never played
      const b = box('b', 2, { 'data-vs-cascade-after': 'a' });
      play(b);
      expect(state(b)).toBe('waiting');
      vi.advanceTimersByTime(0);
      expect(state(b)).toBe('playing');
      expect(warn).toHaveBeenCalled();
    });

    it('a wait in a circle (A after B, B after A) ends after the maximum wait, content is shown', () => {
      const a = box('a', 2, { 'data-vs-cascade-after': 'b' });
      const b = box('b', 2, { 'data-vs-cascade-after': 'a' });
      play(a);
      play(b);
      vi.advanceTimersByTime(4999);
      expect(state(a)).toBe('waiting');
      vi.advanceTimersByTime(1);
      expect(state(a)).toBe('playing');
      vi.advanceTimersByTime(1000);
      expect(state(b)).not.toBe('waiting');
    });

    it('stop while waiting shows the blocks at once and releases the cascades that wait for it', () => {
      const curtain = document.createElement('div');
      curtain.className = 'vs-reveal-curtain';
      document.body.appendChild(curtain);
      const a = box('a', 2);
      const b = box('b', 2, { 'data-vs-cascade-after': 'a' });
      const stop = play(a);
      play(b);
      stop();
      expect(state(a)).toBe('done');
      expect(state(b)).toBe('playing');
      vi.advanceTimersByTime(5000);
      expect(state(a)).toBe('done'); // no timer of the stopped run comes back
    });

    it('stop while playing ends it at once, and a stopped cascade never plays again by itself', () => {
      const a = box('a', 3, { 'data-vs-cascade-after': 'none' });
      const stop = play(a);
      vi.advanceTimersByTime(100);
      stop();
      expect(state(a)).toBe('done');
      expect(delays(a)).toEqual(['', '', '']);
      vi.advanceTimersByTime(5000);
      expect(state(a)).toBe('done');
    });

    it('playing again (replay) restarts it and leaves no timer of the first run behind', () => {
      const a = box('a', 3, { 'data-vs-cascade-after': 'none' });
      play(a);
      vi.advanceTimersByTime(700);
      play(a);
      vi.advanceTimersByTime(100); // the first run would have ended at 753
      expect(state(a)).toBe('playing');
      vi.advanceTimersByTime(END3 - 100);
      expect(state(a)).toBe('done');
    });

    it('reduced motion: nothing waits and nothing moves, the cascades that wait for it start at once', () => {
      (window as { matchMedia?: unknown }).matchMedia = (q: string) => ({ matches: q.includes('reduce'), media: q });
      const curtain = document.createElement('div');
      curtain.className = 'vs-reveal-curtain';
      document.body.appendChild(curtain);
      const a = box('a', 3);
      const b = box('b', 2, { 'data-vs-cascade-after': 'a' });
      play(a);
      play(b);
      expect(state(a)).toBe('done');
      expect(delays(a)).toEqual(['', '', '']);
      expect(state(b)).toBe('done');
    });

    it('a container with no blocks is done at once', () => {
      const a = box('a', 0, { 'data-vs-cascade-after': 'none' });
      play(a);
      expect(state(a)).toBe('done');
    });

    it('items: the blocks are the matches inside several grids, in one flow; the grids themselves are not animated', () => {
      const a = box('a', 0, { 'data-vs-cascade-after': 'none', 'data-vs-cascade-items': '.g > *' });
      a.innerHTML = '<div class="g"><p>1</p><p>2</p></div><div class="g"><p>3</p></div>';
      play(a);
      const grids = Array.from(a.children) as HTMLElement[];
      const cards = Array.from(a.querySelectorAll('p')) as HTMLElement[];
      expect(cards.map((c) => c.hasAttribute('data-vs-cascade-item'))).toEqual([true, true, true]);
      expect(grids.map((g) => g.hasAttribute('data-vs-cascade-item'))).toEqual([false, false]);
      expect(cards.map((c) => c.style.getPropertyValue('--vs-cascade-delay'))).toEqual(['0ms', '180ms', '333ms']); // one flow, not 0/180 + 0
      vi.advanceTimersByTime(END3);
      expect(state(a)).toBe('done');
      expect(cards.some((c) => c.hasAttribute('data-vs-cascade-item') || c.style.getPropertyValue('--vs-cascade-delay'))).toBe(false);
    });

    it('items: a match inside another match is left out (no double fade)', () => {
      const a = box('a', 0, { 'data-vs-cascade-after': 'none', 'data-vs-cascade-items': '.card' });
      a.innerHTML = '<div class="card" id="outer"><div class="card" id="inner"></div></div><div class="card" id="other"></div>';
      play(a);
      expect(['outer', 'inner', 'other'].map((id) => a.querySelector('#' + id)!.hasAttribute('data-vs-cascade-item'))).toEqual([true, false, true]);
    });

    it('items: a selector that is not valid falls back to the direct children, with a warning, no throw', () => {
      const a = box('a', 2, { 'data-vs-cascade-after': 'none', 'data-vs-cascade-items': '>>>' });
      expect(() => play(a)).not.toThrow();
      expect(Array.from(a.children).map((c) => c.hasAttribute('data-vs-cascade-item'))).toEqual([true, true]);
      expect(warn).toHaveBeenCalled();
    });

    it('items: a block added while it waits is marked when it starts', () => {
      const curtain = document.createElement('div');
      curtain.className = 'vs-reveal-curtain';
      document.body.appendChild(curtain);
      const a = box('a', 0, { 'data-vs-cascade-items': '.g > *' });
      a.innerHTML = '<div class="g"><p></p></div>';
      play(a);
      const late = document.createElement('p');
      a.querySelector('.g')!.appendChild(late);
      vi.advanceTimersByTime(1050);
      expect(state(a)).toBe('playing');
      expect(late.hasAttribute('data-vs-cascade-item')).toBe(true);
      expect(late.style.getPropertyValue('--vs-cascade-delay')).toBe('180ms');
    });

    it('items with no match: done at once, nothing hidden', () => {
      const a = box('a', 2, { 'data-vs-cascade-after': 'none', 'data-vs-cascade-items': '.none' });
      play(a);
      expect(state(a)).toBe('done');
    });

    it('vs-cascade:start tells when it starts and how long it runs', () => {
      const a = box('a', 3, { 'data-vs-cascade-after': 'none' });
      const seen: unknown[] = [];
      document.addEventListener('vs-cascade:start', (e) => seen.push((e as CustomEvent).detail), { once: true });
      play(a);
      expect(seen).toEqual([{ name: 'a', endsIn: END3 }]);
    });
  });
}
