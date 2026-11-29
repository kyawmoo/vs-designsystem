/*
 * VectorSticker Cascade (plain JavaScript, no dependency): the blocks of a container appear one by one in reading order (top row
 * first, left to right), slowly at first and then faster and faster. Several cascades on one page can be put in order: each one can
 * wait until another one (or the page-opening Reveal curtain) has ended.
 * The animation is CSS (the vs-cascade block in blade/components.css, timed by the --vs-motion-cascade-* tokens); this script decides
 * when each cascade starts and gives each block its delay.
 *
 * Markup: the direct children of the container are the blocks.
 *   <div data-vs-cascade data-vs-cascade-name="widgets" data-vs-cascade-after="reveal" data-vs-cascade-offset="0"> ...blocks... </div>
 *   data-vs-cascade-name    optional; letters, digits, - and _ only. Other cascades use it in their "after".
 *   data-vs-cascade-after   "reveal" (default): start when the Reveal curtain has ended, at once if the page has none.
 *                           "none": start at once. Any other name: start when the cascade of that name has ended.
 *   data-vs-cascade-offset  optional whole ms added to that moment; negative starts earlier, so the two overlap.
 *   data-vs-cascade-items   optional CSS selector: the blocks are the elements inside the container that match it, instead of the
 *                           direct children, so several grids play as one flow (e.g. ".stats > *, .grid > *"). Not valid: children.
 * Then load this script in <head> (a normal blocking script) and call VsCascade.auto() right after it:
 *   <script src="/path/to/cascade.js"></script><script>VsCascade.auto();</script>
 * It hides each cascade as the page is parsed and starts them all at DOMContentLoaded. A script at the end of <body> is NOT enough:
 * the browser can paint the page while it waits for the script to download, so the blocks would flash (seen in Chromium).
 * VsCascade.play(container) plays one container (again: it replays) and VsCascade.playAll(root?) every container, for content drawn
 * later (call it in the same task that inserts the markup, so it is hidden before the next paint). Both return a function that stops
 * the cascade and shows every block at once.
 *
 * Safety: an "after" that names no cascade on the page, an invalid name, or a wait in a circle never keeps content hidden: the
 * cascade starts at once (missing or invalid name, with a console warning) or after at most MAX_WAIT_MS (a circle). Reduced motion:
 * nothing waits and nothing moves (every cascade is "done" at once).
 * On document, "vs-cascade:start" ({ name, endsIn }) and "vs-cascade:end" ({ name }) tell other code when a cascade starts and ends.
 * The same timing and order rules are written in react/src/components/cascadeTiming.ts; both are tested against
 * react/src/fixtures-cascade-delays.json, and the React <Cascade> follows the same protocol, so React and Blade cascades can wait for
 * each other.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VsCascade = api;
})(typeof window !== 'undefined' ? window : this, function () {
  var DEFAULTS = { firstGap: 180, ratio: 0.85, minGap: 30, maxTotal: 1500 };
  var DEFAULT_DURATION = 420;
  var DEFAULT_CURTAIN = 1050;
  var MAX_WAIT_MS = 5000;
  var NAME = /^[A-Za-z0-9_-]+$/;
  var running = typeof WeakMap === 'function' ? new WeakMap() : null;

  function num(v, fallback, ok) {
    return typeof v === 'number' && isFinite(v) && ok(v) ? v : fallback;
  }

  // The delay (ms) of each of `count` blocks. Gap k (between block k and k+1) is max(minGap, firstGap * ratio^k); no delay passes maxTotal.
  function cascadeDelays(count, opts) {
    var o = opts || {};
    var n = typeof count === 'number' && isFinite(count) && count > 0 ? Math.floor(count) : 0;
    var firstGap = num(o.firstGap, DEFAULTS.firstGap, function (v) { return v >= 0; });
    var ratio = num(o.ratio, DEFAULTS.ratio, function (v) { return v > 0 && v <= 1; });
    var minGap = num(o.minGap, DEFAULTS.minGap, function (v) { return v >= 0; });
    var maxTotal = num(o.maxTotal, DEFAULTS.maxTotal, function (v) { return v >= 0; });
    var out = [];
    var t = 0;
    var gap = firstGap;
    for (var i = 0; i < n; i++) {
      out.push(Math.round(Math.min(t, maxTotal)));
      t += Math.max(minGap, gap);
      gap = gap * ratio;
    }
    return out;
  }

  // Reading order of boxes ({ top, left, height }): rows from the top, each row left to right. A box is in the current row when its
  // top is above the middle of the row's first box, so blocks of different heights in one row stay together.
  function readingOrder(boxes) {
    var list = (boxes || []).map(function (b, i) { return { i: i, top: +b.top || 0, left: +b.left || 0, height: Math.max(0, +b.height || 0) }; });
    list.sort(function (a, b) { return a.top - b.top || a.left - b.left || a.i - b.i; });
    var rows = [];
    list.forEach(function (b) {
      var row = rows[rows.length - 1];
      if (row && b.top < row.top + Math.max(1, row.height / 2)) row.items.push(b);
      else rows.push({ top: b.top, height: b.height, items: [b] });
    });
    var order = [];
    rows.forEach(function (row) {
      row.items.sort(function (a, b) { return a.left - b.left || a.i - b.i; });
      row.items.forEach(function (b) { order.push(b.i); });
    });
    return order;
  }

  function reducedMotion() {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // A token in ms (or a plain number), read on the container so a page can change it for one cascade. The unit is read, not assumed.
  function token(el, name, fallback, plain) {
    var raw = '';
    try { raw = getComputedStyle(el).getPropertyValue(name).trim(); } catch (e) { raw = ''; }
    var n = parseFloat(raw);
    if (!isFinite(n)) return fallback;
    if (plain) return n;
    return /ms$/.test(raw) ? n : /s$/.test(raw) ? n * 1000 : n;
  }

  function now() {
    return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  }

  function emit(type, detail) {
    if (typeof document === 'undefined' || typeof CustomEvent !== 'function') return;
    document.dispatchEvent(new CustomEvent(type, { detail: detail }));
  }

  // Calls back once with how many ms remain until the Reveal curtain has ended (0 when there is none or it has ended).
  function whenRevealEnds(cb) {
    var curtain = document.querySelector('.vs-reveal-curtain');
    if (!curtain || reducedMotion()) return cb(0);
    var anims = typeof curtain.getAnimations === 'function' ? curtain.getAnimations() : null;
    if (anims && anims.length) {
      var a = anims[0];
      var end = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming().endTime : NaN;
      var at = typeof a.currentTime === 'number' ? a.currentTime : NaN;
      return cb(isFinite(end) && isFinite(at) ? Math.max(0, end - at) : 0);
    }
    if (anims) return cb(0); // the browser lists animations and the curtain has none: it is not running
    cb(token(document.documentElement, '--vs-motion-duration-curtain', DEFAULT_CURTAIN)); // cannot tell: wait its full time
  }

  // Calls back once with how many ms remain until the step `after` ends. Never waits longer than MAX_WAIT_MS.
  function whenEnds(after, self, cb) {
    var called = false;
    var listener = null;
    var timer = null;
    function done(ms) {
      if (called) return;
      called = true;
      if (listener) document.removeEventListener('vs-cascade:start', listener);
      if (timer) clearTimeout(timer);
      cb(Math.max(0, ms || 0));
    }
    function cancel() {
      called = true;
      if (listener) document.removeEventListener('vs-cascade:start', listener);
      if (timer) clearTimeout(timer);
    }
    if (after === 'none') { done(0); return cancel; }
    if (after === 'reveal') { whenRevealEnds(done); return cancel; }
    if (!NAME.test(after)) { warn('"' + after + '" is not a valid cascade name; starting at once'); done(0); return cancel; }
    var other = document.querySelector('[data-vs-cascade-name="' + after + '"]');
    if (!other || other === self) { warn('no cascade named "' + after + '" on the page; starting at once'); done(0); return cancel; }
    listener = function (e) { if (e.detail && e.detail.name === after) done(e.detail.endsIn); };
    document.addEventListener('vs-cascade:start', listener);
    timer = setTimeout(function () { done(0); }, MAX_WAIT_MS); // a wait in a circle, or a cascade that never starts
    // Read the other cascade's state now, and once more after this pass: playAll() and React start the cascades of a page one after
    // the other in the same pass, so the other one may simply not have been started yet.
    function check(last) {
      if (called) return;
      var state = other.getAttribute('data-vs-cascade-state');
      if (state === 'playing') done((other.__vsCascadeEndsAt || 0) - now());
      else if (state === 'done') done(0);
      else if (state !== 'waiting' && last) { warn('the cascade named "' + after + '" was never started; starting at once'); done(0); }
      else if (state !== 'waiting') setTimeout(function () { check(true); }, 0);
    }
    check(false);
    return cancel;
  }

  function warn(msg) {
    if (typeof console !== 'undefined' && console.warn) console.warn('VsCascade: ' + msg);
  }

  // The blocks: the direct children, or, with data-vs-cascade-items, the elements inside the container that match that selector (several
  // grids in one flow). A match inside another match is left out (no double fade). A selector that is not valid falls back to the children.
  function blocks(container) {
    var children = Array.prototype.slice.call(container.children);
    var sel = container.getAttribute('data-vs-cascade-items');
    if (!sel) return children;
    var all;
    try { all = Array.prototype.slice.call(container.querySelectorAll(sel)); } catch (e) { warn('"' + sel + '" is not a valid selector; using the direct children'); return children; }
    return all.filter(function (el) { return !all.some(function (o) { return o !== el && o.contains(el); }); });
  }

  // With data-vs-cascade-items the CSS animates only the elements marked data-vs-cascade-item, so the blocks are marked here.
  function mark(container) {
    if (!container.hasAttribute('data-vs-cascade-items')) return;
    var list = blocks(container);
    list.forEach(function (el) { el.setAttribute('data-vs-cascade-item', ''); });
    container.__vsCascadeMarked = (container.__vsCascadeMarked || []).concat(list);
  }

  function clean(container) {
    container.removeAttribute('data-vs-cascade-state');
    blocks(container).concat(container.__vsCascadeMarked || []).forEach(function (el) {
      el.style.removeProperty('--vs-cascade-delay');
      el.removeAttribute('data-vs-cascade-item');
    });
    container.__vsCascadeMarked = [];
  }

  function play(container) {
    if (!container || container.nodeType !== 1) return function () {};
    if (running && running.get(container)) running.get(container)(); // replay: stop the one that runs
    var name = container.getAttribute('data-vs-cascade-name') || '';
    if (name && !NAME.test(name)) { warn('"' + name + '" is not a valid cascade name; it cannot be waited for'); name = ''; }
    var after = (container.getAttribute('data-vs-cascade-after') || 'reveal').trim();
    var offset = parseInt(container.getAttribute('data-vs-cascade-offset') || '0', 10);
    if (!isFinite(offset)) offset = 0;
    var timers = [];
    var stopWait = null;
    var finished = false;

    function finish(announceStart) {
      if (finished) return;
      finished = true;
      if (stopWait) stopWait();
      timers.forEach(clearTimeout);
      clean(container);
      container.setAttribute('data-vs-cascade-state', 'done');
      if (running) running.delete(container);
      if (announceStart && name) emit('vs-cascade:start', { name: name, endsIn: 0 });
      if (name) emit('vs-cascade:end', { name: name });
    }

    function start() {
      var items = blocks(container);
      mark(container); // blocks added while it waited
      var order = readingOrder(items.map(function (el) { var r = el.getBoundingClientRect(); return { top: r.top, left: r.left, height: r.height }; }));
      var delays = cascadeDelays(order.length, {
        firstGap: token(container, '--vs-motion-cascade-first-gap', DEFAULTS.firstGap),
        ratio: token(container, '--vs-motion-cascade-ratio', DEFAULTS.ratio, true),
        minGap: token(container, '--vs-motion-cascade-min-gap', DEFAULTS.minGap),
        maxTotal: token(container, '--vs-motion-cascade-max-total', DEFAULTS.maxTotal),
      });
      order.forEach(function (idx, k) { items[idx].style.setProperty('--vs-cascade-delay', delays[k] + 'ms'); });
      var endsIn = (delays.length ? delays[delays.length - 1] : 0) + token(container, '--vs-motion-cascade-duration', DEFAULT_DURATION);
      container.__vsCascadeEndsAt = now() + endsIn;
      container.setAttribute('data-vs-cascade-state', 'playing');
      if (name) emit('vs-cascade:start', { name: name, endsIn: endsIn });
      timers.push(setTimeout(function () { finish(false); }, endsIn));
    }

    clean(container);
    if (reducedMotion() || !blocks(container).length) {
      finish(true);
      return function () {};
    }
    container.setAttribute('data-vs-cascade-state', 'waiting');
    mark(container);
    function stop() { finish(container.getAttribute('data-vs-cascade-state') === 'waiting'); }
    if (running) running.set(container, stop);
    stopWait = whenEnds(after, container, function (remaining) {
      var wait = Math.max(0, remaining + offset);
      if (wait === 0) start();
      else timers.push(setTimeout(start, wait));
    });
    return stop;
  }

  function playAll(rootEl) {
    var scope = rootEl || document;
    var stops = Array.prototype.slice.call(scope.querySelectorAll('[data-vs-cascade]')).map(play);
    return function () { stops.forEach(function (s) { s(); }); };
  }

  // For a script in <head>: while the page is still being parsed, each cascade is marked "waiting" the moment it is inserted (a
  // MutationObserver runs before the next paint, so the blocks never flash), and all of them start at DOMContentLoaded, when every
  // cascade they may wait for is on the page. Called after parsing, it simply plays them all.
  function auto() {
    if (typeof document === 'undefined') return;
    if (document.readyState !== 'loading' || typeof MutationObserver !== 'function' || reducedMotion()) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { playAll(); });
      else playAll();
      return;
    }
    var onAdded = function (el) {
      if (el.nodeType !== 1) return;
      var list = el.matches && el.matches('[data-vs-cascade]') ? [el] : [];
      if (el.querySelectorAll) list = list.concat(Array.prototype.slice.call(el.querySelectorAll('[data-vs-cascade]')));
      list.forEach(function (c) { if (!c.hasAttribute('data-vs-cascade-state')) c.setAttribute('data-vs-cascade-state', 'waiting'); });
      // A block of an items cascade is hidden only once it is marked: mark it as soon as it is parsed.
      var host = el.closest ? el.closest('[data-vs-cascade-items]') : null;
      if (host && host.getAttribute('data-vs-cascade-state') === 'waiting') mark(host);
      list.forEach(function (c) { if (c.hasAttribute('data-vs-cascade-items')) mark(c); });
    };
    var observer = new MutationObserver(function (records) {
      records.forEach(function (r) { Array.prototype.forEach.call(r.addedNodes, onAdded); });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    onAdded(document.documentElement);
    document.addEventListener('DOMContentLoaded', function () {
      observer.disconnect();
      playAll();
    });
  }

  return { play: play, playAll: playAll, auto: auto, cascadeDelays: cascadeDelays, readingOrder: readingOrder, MAX_WAIT_MS: MAX_WAIT_MS };
});
