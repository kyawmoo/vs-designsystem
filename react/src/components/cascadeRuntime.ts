import { CASCADE_DEFAULTS, CASCADE_MAX_WAIT_MS, CASCADE_NAME, cascadeDelays, cascadeReadingOrder } from './cascadeTiming';

/*
 * The Cascade runtime for React: the same protocol as blade/cascade.js (attributes, states, the vs-cascade:start / vs-cascade:end
 * events on document), so a React cascade and a Blade cascade on one page can wait for each other. See that file for the rules.
 */

const DEFAULT_DURATION = 420;
const DEFAULT_CURTAIN = 1050;

type CascadeElement = HTMLElement & { __vsCascadeEndsAt?: number };
const running = new WeakMap<Element, () => void>();

function reducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** A token in ms (or a plain number), read on the element so a page can change it for one cascade. The unit is read, not assumed. */
function token(el: Element, name: string, fallback: number, plain = false): number {
  let raw = '';
  try {
    raw = getComputedStyle(el).getPropertyValue(name).trim();
  } catch {
    raw = '';
  }
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  if (plain) return n;
  return /ms$/.test(raw) ? n : /s$/.test(raw) ? n * 1000 : n;
}

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const emit = (type: string, detail: unknown) => document.dispatchEvent(new CustomEvent(type, { detail }));
const warn = (msg: string) => console.warn('Cascade: ' + msg);

function whenRevealEnds(cb: (ms: number) => void) {
  const curtain = document.querySelector('.vs-reveal-curtain');
  if (!curtain || reducedMotion()) return cb(0);
  const anims = typeof curtain.getAnimations === 'function' ? curtain.getAnimations() : null;
  if (anims && anims.length) {
    const a = anims[0];
    const end = Number(a.effect?.getComputedTiming().endTime);
    const at = typeof a.currentTime === 'number' ? a.currentTime : NaN;
    return cb(Number.isFinite(end) && Number.isFinite(at) ? Math.max(0, end - at) : 0);
  }
  if (anims) return cb(0);
  cb(token(document.documentElement, '--vs-motion-duration-curtain', DEFAULT_CURTAIN));
}

function whenEnds(after: string, self: Element, cb: (ms: number) => void): () => void {
  let called = false;
  let listener: ((e: Event) => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const cancel = () => {
    called = true;
    if (listener) document.removeEventListener('vs-cascade:start', listener);
    if (timer) clearTimeout(timer);
  };
  const done = (ms: number) => {
    if (called) return;
    cancel();
    cb(Math.max(0, ms || 0));
  };
  if (after === 'none') return done(0), cancel;
  if (after === 'reveal') return whenRevealEnds(done), cancel;
  if (!CASCADE_NAME.test(after)) return warn(`"${after}" is not a valid cascade name; starting at once`), done(0), cancel;
  const other = document.querySelector(`[data-vs-cascade-name="${after}"]`) as CascadeElement | null;
  if (!other || other === self) return warn(`no cascade named "${after}" on the page; starting at once`), done(0), cancel;
  listener = (e: Event) => {
    const d = (e as CustomEvent<{ name?: string; endsIn?: number }>).detail;
    if (d && d.name === after) done(d.endsIn ?? 0);
  };
  document.addEventListener('vs-cascade:start', listener);
  timer = setTimeout(() => done(0), CASCADE_MAX_WAIT_MS);
  const check = (last: boolean) => {
    if (called) return;
    const state = other.getAttribute('data-vs-cascade-state');
    if (state === 'playing') done((other.__vsCascadeEndsAt || 0) - now());
    else if (state === 'done') done(0);
    else if (state !== 'waiting' && last) {
      warn(`the cascade named "${after}" was never started; starting at once`);
      done(0);
    } else if (state !== 'waiting') setTimeout(() => check(true), 0);
  };
  check(false);
  return cancel;
}

type Marked = Element & { __vsCascadeMarked?: HTMLElement[] };

/**
 * The blocks: the direct children, or, with data-vs-cascade-items, the elements inside the container that match that selector (several
 * grids in one flow). A match inside another match is left out (no double fade). A selector that is not valid falls back to the children.
 */
function blocks(c: Element): HTMLElement[] {
  const children = Array.from(c.children) as HTMLElement[];
  const sel = c.getAttribute('data-vs-cascade-items');
  if (!sel) return children;
  let all: HTMLElement[];
  try {
    all = Array.from(c.querySelectorAll(sel)) as HTMLElement[];
  } catch {
    warn(`"${sel}" is not a valid selector; using the direct children`);
    return children;
  }
  return all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
}

/** With data-vs-cascade-items the CSS animates only the elements marked data-vs-cascade-item, so the blocks are marked here. */
function mark(c: Marked) {
  if (!c.hasAttribute('data-vs-cascade-items')) return;
  const list = blocks(c);
  for (const el of list) el.setAttribute('data-vs-cascade-item', '');
  c.__vsCascadeMarked = (c.__vsCascadeMarked || []).concat(list);
}

function clean(c: Marked) {
  c.removeAttribute('data-vs-cascade-state');
  for (const el of blocks(c).concat(c.__vsCascadeMarked || [])) {
    el.style.removeProperty('--vs-cascade-delay');
    el.removeAttribute('data-vs-cascade-item');
  }
  c.__vsCascadeMarked = [];
}

/** Plays the cascade of one container (the attributes say its name, what it waits for and its offset). Returns a stop function. */
export function playCascade(container: HTMLElement): () => void {
  const c = container as CascadeElement;
  running.get(c)?.();
  let name = c.getAttribute('data-vs-cascade-name') || '';
  if (name && !CASCADE_NAME.test(name)) {
    warn(`"${name}" is not a valid cascade name; it cannot be waited for`);
    name = '';
  }
  const after = (c.getAttribute('data-vs-cascade-after') || 'reveal').trim();
  let offset = parseInt(c.getAttribute('data-vs-cascade-offset') || '0', 10);
  if (!Number.isFinite(offset)) offset = 0;
  const timers: ReturnType<typeof setTimeout>[] = [];
  let stopWait: (() => void) | null = null;
  let finished = false;

  const finish = (announceStart: boolean) => {
    if (finished) return;
    finished = true;
    stopWait?.();
    timers.forEach(clearTimeout);
    clean(c);
    c.setAttribute('data-vs-cascade-state', 'done');
    running.delete(c);
    if (announceStart && name) emit('vs-cascade:start', { name, endsIn: 0 });
    if (name) emit('vs-cascade:end', { name });
  };

  const start = () => {
    const items = blocks(c);
    mark(c); // blocks added while it waited
    const order = cascadeReadingOrder(items.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, height: r.height };
    }));
    const delays = cascadeDelays(order.length, {
      firstGap: token(c, '--vs-motion-cascade-first-gap', CASCADE_DEFAULTS.firstGap),
      ratio: token(c, '--vs-motion-cascade-ratio', CASCADE_DEFAULTS.ratio, true),
      minGap: token(c, '--vs-motion-cascade-min-gap', CASCADE_DEFAULTS.minGap),
      maxTotal: token(c, '--vs-motion-cascade-max-total', CASCADE_DEFAULTS.maxTotal),
    });
    order.forEach((idx, k) => items[idx].style.setProperty('--vs-cascade-delay', delays[k] + 'ms'));
    const endsIn = (delays.length ? delays[delays.length - 1] : 0) + token(c, '--vs-motion-cascade-duration', DEFAULT_DURATION);
    c.__vsCascadeEndsAt = now() + endsIn;
    c.setAttribute('data-vs-cascade-state', 'playing');
    if (name) emit('vs-cascade:start', { name, endsIn });
    timers.push(setTimeout(() => finish(false), endsIn));
  };

  clean(c);
  if (reducedMotion() || !blocks(c).length) {
    finish(true);
    return () => {};
  }
  c.setAttribute('data-vs-cascade-state', 'waiting');
  mark(c);
  const stop = () => finish(c.getAttribute('data-vs-cascade-state') === 'waiting');
  running.set(c, stop);
  stopWait = whenEnds(after, c, (remaining) => {
    const wait = Math.max(0, remaining + offset);
    if (wait === 0) start();
    else timers.push(setTimeout(start, wait));
  });
  return stop;
}
