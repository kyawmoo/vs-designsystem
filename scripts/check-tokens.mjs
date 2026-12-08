// Static checks for tokens/tokens.css. No dependencies. Run: npm run check:tokens
//  1. docs/assets/tokens.css is an exact copy of tokens/tokens.css; docs/assets/blade-components.css of
//     blade/components.css, which holds no raw colour literal (tokens only)
//  2. tokens.json parses
//  3. no raw colour literal outside tokens/raw-colour-allowlist.txt (and no stale allowlist entry)
//  4. the brand green is defined once: no other token may hold the same literal
//  5. contrast: primary-button text >= 4.5:1 on default/hover/pressed, focus ring >= 3:1 on the
//     light surfaces and on the dark brand surface (white ring), item card badge text >= 4.5:1 on its fill
//  6. motion tokens: durations in ms, easings are cubic-bezier(), rise distance in px, and tokens.json holds the same values
//  8. the Rewind Reveal CSS block (vs-rewind:start ... vs-rewind:end) is identical in both files, reads only existing tokens, is switched off
//     under reduced motion; docs/assets/rewind-reveal.js is an exact copy of blade/rewind-reveal.js
//  9. the Live dot CSS block (vs-live-dot:start ... vs-live-dot:end) is identical in both files, reads only existing tokens and stops
//     the ripple under reduced motion
// 10. the Cascade CSS block (vs-cascade:start ... vs-cascade:end) is identical in both files, reads only existing tokens, is switched
//     off under reduced motion; docs/assets/cascade.js is an exact copy of blade/cascade.js
//  7. the Reveal CSS block (vs-reveal:start ... vs-reveal:end) is identical in react/src/styles.css and blade/components.css,
//     and every --vs-* token it reads exists
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const errors = [];
const fail = (m) => errors.push(m);

const css = read('tokens/tokens.css');
if (css !== read('docs/assets/tokens.css')) fail('docs/assets/tokens.css differs from tokens/tokens.css (copy it)');
const bladeCss = read('blade/components.css');
if (bladeCss !== read('docs/assets/blade-components.css')) fail('docs/assets/blade-components.css differs from blade/components.css (copy it)');
for (const m of bladeCss.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g)) fail(`blade/components.css has a raw colour (${m[0]}); use a --vs-* token`);
try { JSON.parse(read('tokens/tokens.json')); } catch (e) { fail('tokens/tokens.json is not valid JSON: ' + e.message); }

const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = new Map();
for (const m of body.matchAll(/(--vs-[a-z0-9-]+)\s*:\s*([^;]+);/g)) tokens.set(m[1], m[2].trim());

const RAW = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
const rawNames = [...tokens].filter(([, v]) => RAW.test(v)).map(([k]) => k);
const allow = new Set(read('tokens/raw-colour-allowlist.txt').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')));
for (const n of rawNames) if (!allow.has(n)) fail(`${n} is a raw colour (${tokens.get(n)}). Use an existing token via var(), or add it to tokens/raw-colour-allowlist.txt on purpose`);
for (const n of allow) if (!rawNames.includes(n)) fail(`allowlist entry ${n} is no longer a raw colour (remove it from tokens/raw-colour-allowlist.txt)`);

// Body type tokens must agree with the body weight token (a weight change must not leave one behind).
const weightOf = (name) => (tokens.get(name) || '').match(/^(\d{3})\s/)?.[1];
const bodyWeight = tokens.get('--vs-font-weight-body');
for (const n of ['--vs-type-paragraph', '--vs-type-body-01']) if (weightOf(n) !== bodyWeight) fail(`${n} weight ${weightOf(n)} differs from --vs-font-weight-body ${bodyWeight}`);
for (const n of ['--vs-letter-spacing-body', '--vs-letter-spacing-heading']) if (!tokens.has(n)) fail(`${n} is missing`);

const norm = (v) => v.replace(/\s+/g, '').toLowerCase();
const green = norm(tokens.get('--vs-color-brand-primary') || '');
for (const [k, v] of tokens) if (k !== '--vs-color-brand-primary' && green && norm(v) === green) fail(`${k} repeats the brand green literal; use var(--vs-color-brand-primary)`);

function resolve(name, seen = new Set()) {
  let v = tokens.get(name);
  if (v === undefined || seen.has(name)) return undefined;
  seen.add(name);
  const m = v.match(/^var\((--vs-[a-z0-9-]+)\)$/);
  return m ? resolve(m[1], seen) : v;
}
const mixBlack = (hex, pct) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(hex.slice(1 + i, 3 + i), 16) * pct / 100).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, pct) => '#' + [0, 2, 4].map((i) => Math.round((parseInt(a.slice(1 + i, 3 + i), 16) * pct + parseInt(b.slice(1 + i, 3 + i), 16) * (100 - pct)) / 100).toString(16).padStart(2, '0')).join('');
function colourOf(name) { // resolve var() chains and color-mix(in srgb, X N%, black | Y) to a 6-digit hex (23 Nov 2026: a second colour, not only black)
  const v = resolve(name);
  const m = (v || '').match(/^color-mix\(in srgb,\s*(var\(--vs-[a-z0-9-]+\)|#[0-9a-fA-F]{6})\s+(\d+)%,\s*(black|var\(--vs-[a-z0-9-]+\)|#[0-9a-fA-F]{6})\)$/);
  if (!m) return v;
  const part = (x) => (x === 'black' ? '#000000' : x.startsWith('var(') ? colourOf(x.slice(4, -1)) : x);
  const base = part(m[1]);
  const other = part(m[3]);
  if (!/^#[0-9a-fA-F]{6}$/.test(base || '') || !/^#[0-9a-fA-F]{6}$/.test(other || '')) return undefined;
  return m[3] === 'black' ? mixBlack(base, Number(m[2])) : mixHex(base, other, Number(m[2]));
}
const lum = (hex) => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const need = (label, fg, bg, min) => {
  const f = colourOf(fg), b = colourOf(bg);
  if (!/^#[0-9a-fA-F]{6}$/.test(f || '') || !/^#[0-9a-fA-F]{6}$/.test(b || '')) { fail(`${label}: cannot resolve ${fg} / ${bg} to a 6-digit hex`); return; }
  const r = ratio(f, b);
  if (r < min) fail(`${label}: contrast ${r.toFixed(2)}:1 is below ${min}:1 (${fg} ${f} on ${bg} ${b})`);
};
need('text on the brand green', '--vs-color-text-on-primary', '--vs-color-brand-primary', 4.5);
for (const s of ['', '-hover', '-pressed']) need(`primary button text on ${s || 'default'}`, '--vs-button-primary-text', `--vs-button-primary${s}`, 4.5);
need('brand green as text on surface', '--vs-color-brand-primary-text', '--vs-color-surface', 4.5);
need('brand green as text on background', '--vs-color-brand-primary-text', '--vs-color-background', 4.5);
for (const t of ['success', 'warning', 'danger', 'info']) for (const txt of ['text-body', 'text-heading']) need(`alert ${txt} on ${t} fill`, `--vs-color-${txt}`, `--vs-color-${t}-bg`, 4.5);
for (const t of ['success', 'error', 'warning', 'info']) need(`toast text on ${t}`, '--vs-toast-text', `--vs-toast-${t}`, 4.5);
// Premium: white on dark gold is the owner's choice (6 Oct 2026), 2.8:1. Accepted exception, gated so it cannot get lighter.
const BADGE_MIN = { premium: 2.5, sale: 4.5, free: 4.5, trending: 4.5 };
for (const b of Object.keys(BADGE_MIN)) need(`item card ${b} badge text`, `--vs-card-badge-${b}-text`, `--vs-color-badge-${b}`, BADGE_MIN[b]);
need('focus ring on surface', '--vs-focus-ring-color', '--vs-color-surface', 3);
need('focus ring on background', '--vs-focus-ring-color', '--vs-color-background', 3);
need('focus ring on dark surface', '--vs-focus-ring-color-on-dark', '--vs-color-brand-secondary', 3);
// Dashboard direction (23 Nov 2026): dark text on the lime action colour, and the new chart colours as graphics (WCAG 1.4.11: 3:1) on white.
need('dark text on the lime action colour', '--vs-color-brand-secondary', '--vs-color-brand-accent', 4.5);
for (const t of ['--vs-chart-line-primary', '--vs-chart-series-downloads', '--vs-chart-today-marker']) need(`${t} on surface`, t, '--vs-color-surface', 3);
// Additive tokens must exist and keep pointing at the intended primitives (the old values stay as they are).
const expectTokens = { '--vs-card-radius-lg': 'var(--vs-radius-xl)', '--vs-chart-series-downloads': 'var(--vs-color-badge-free)', '--vs-chart-today-marker': 'var(--vs-color-brand-secondary)' };
for (const [n, v] of Object.entries(expectTokens)) if (tokens.get(n) !== v) fail(`${n} should be ${v}, found ${tokens.get(n)}`);
for (const n of ['--vs-color-lavender-surface', '--vs-color-lavender-surface-strong', '--vs-gradient-header-lavender', '--vs-chart-line-primary']) if (!tokens.has(n)) fail(`${n} is missing`);

// Accent button and dark SegmentedControl (Task 2, 23 Nov 2026): opt-in, additive. Dark text must stay readable on every lime state,
// the dark selected option needs white text, and the inactive text of the dark variant must pass AA on white.
const expectAccent = { '--vs-button-accent': 'var(--vs-color-brand-accent)', '--vs-button-accent-text': 'var(--vs-color-brand-secondary)', '--vs-button-accent-font-weight': '700' };
for (const [n, v] of Object.entries(expectAccent)) if (tokens.get(n) !== v) fail(`${n} should be ${v}, found ${tokens.get(n)}`);
for (const s of ['', '-hover', '-pressed']) need(`accent button text on ${s || 'default'}`, '--vs-button-accent-text', `--vs-button-accent${s}`, 4.5);
need('dark segmented control: white on the dark selected option', '--vs-color-surface', '--vs-color-brand-secondary', 4.5);
need('dark segmented control: inactive text on white', '--vs-color-text-body', '--vs-color-surface', 4.5);
// The component stylesheet must hold the rules the new variants rely on (hover/pressed shades; dark pill, selected and inactive colours).
const styles = read('react/src/styles.css').replace(/\/\*[\s\S]*?\*\//g, '');
const ruleBody = (sel) => { const i = styles.indexOf(sel + ' {'); return i < 0 ? null : styles.slice(i, styles.indexOf('}', i)); };
const needRule = (sel, part) => { const b = ruleBody(sel); if (b === null) fail(`react/src/styles.css has no rule "${sel}"`); else if (!b.includes(part)) fail(`react/src/styles.css "${sel}" must contain "${part}"`); };
needRule('.vs-btn--accent:hover:not(:disabled)', 'var(--vs-button-accent-hover)');
needRule('.vs-btn--accent:active:not(:disabled)', 'var(--vs-button-accent-pressed)');
needRule('.vs-segment-control--dark', 'border-radius: var(--vs-radius-full)');
needRule('.vs-segment-control--dark .vs-segment-button', 'color: var(--vs-color-text-body)');
needRule('.vs-segment-control--dark .vs-segment-button.is-active', 'background-color: var(--vs-color-brand-secondary)');
needRule('.vs-segment-control--dark .vs-segment-button.is-active', 'color: var(--vs-color-surface)');

// SummaryCard dark tone and metric variant (Task 3, 23 Nov 2026): every text/background pair the new styles use must pass WCAG AA (4.5:1).
need('summary change chip: danger text on the danger fill', '--vs-color-danger-text', '--vs-color-danger-bg', 4.5);
need('summary change chip: brand green text on the success fill', '--vs-color-brand-primary-text', '--vs-color-success-bg', 4.5);
need('summary change chip / icon: body text on the disabled fill', '--vs-color-text-body', '--vs-color-disabled-bg', 4.5);
need('summary icon: heading colour on the disabled fill', '--vs-color-text-heading', '--vs-color-disabled-bg', 4.5);
need('summary dark: lime value on the dark surface', '--vs-color-brand-accent', '--vs-color-brand-secondary', 4.5);
need('summary dark: muted unit and description on the dark surface', '--vs-color-text-muted', '--vs-color-brand-secondary', 4.5);
need('summary dark: white label on the dark surface', '--vs-color-surface', '--vs-color-brand-secondary', 4.5);
for (const [n, v] of Object.entries({ '--vs-summary-value-letter-spacing': '-0.05em', '--vs-color-danger-text': 'color-mix(in srgb, var(--vs-color-danger-border) 85%, black)' })) if (tokens.get(n) !== v) fail(`${n} should be ${v}, found ${tokens.get(n)}`);
needRule('.vs-summary-card--metric', 'border-radius: var(--vs-card-radius-lg)');
needRule('.vs-summary-card--metric .vs-summary-figure-value', 'letter-spacing: var(--vs-summary-value-letter-spacing)');
needRule('.vs-summary-card--dark', 'background: var(--vs-color-brand-secondary)');
needRule('.vs-summary-card--dark', '--vs-chart-series-1: var(--vs-color-brand-accent)');
needRule('.vs-summary-card--dark .vs-summary-figure-value', 'color: var(--vs-color-brand-accent)');
needRule('.vs-summary-change--up', 'color: var(--vs-color-brand-primary-text)');
needRule('.vs-summary-change--down', 'color: var(--vs-color-danger-text)');
needRule('.vs-summary-change--flat', 'color: var(--vs-color-text-body)');
needRule('.vs-summary-icon', 'border-radius: var(--vs-radius-lg)');

// Meter and BreakdownList (Task 4, 23 Nov 2026, issue #25): every fill must be at least 3:1 on the track (WCAG 1.4.11; the plain warning
// yellow is 1.19:1 and the plain success green 2.27:1 there), the tokens point at their primitives, and the stylesheet draws them from the tokens.
for (const f of ['', '-success', '-warning', '-danger', '-neutral']) need(`meter fill${f || ' (default)'} on the track`, `--vs-meter-fill${f}`, '--vs-meter-track', 3);
const expectMeter = {
  '--vs-meter-height': '6px',
  '--vs-meter-track': 'var(--vs-color-disabled-bg)',
  '--vs-meter-fill': 'var(--vs-color-brand-primary-text)',
  '--vs-meter-fill-danger': 'var(--vs-color-danger-border)',
};
for (const [n, v] of Object.entries(expectMeter)) if (tokens.get(n) !== v) fail(`${n} should be ${v}, found ${tokens.get(n)}`);
for (const n of ['--vs-meter-fill-success', '--vs-meter-fill-warning', '--vs-meter-fill-neutral']) if (!/^color-mix\(in srgb, var\(--vs-color-[a-z-]+\) \d+%, black\)$/.test(tokens.get(n) || '')) fail(`${n} must be a status colour mixed with black, found ${tokens.get(n)}`);
needRule('.vs-meter', 'height: var(--vs-meter-height)');
needRule('.vs-meter', 'background: var(--vs-meter-track)');
needRule('.vs-meter', '--vs-meter-current: var(--vs-meter-fill)');
needRule('.vs-meter__fill', 'background: var(--vs-meter-current)');
for (const t of ['success', 'warning', 'danger', 'neutral']) {
  needRule(`.vs-meter--${t}`, `--vs-meter-current: var(--vs-meter-fill-${t})`);
  needRule(`.vs-meter__tick--${t}`, `background: var(--vs-meter-fill-${t})`);
}
needRule('.vs-breakdown__share', 'color: var(--vs-color-text-body)');
need('breakdown: share text on white', '--vs-color-text-body', '--vs-color-surface', 4.5);
need('breakdown: name and count on white', '--vs-color-text-heading', '--vs-color-surface', 4.5);

// DonutChart (Task 5, 23 Nov 2026, issue #72): the six segment colours are at least 3:1 on white (WCAG 1.4.11), they point at their primitives,
// the ring track is the meter track, the draw-in animation exists and is switched off under reduced motion.
for (let i = 1; i <= 6; i++) need(`donut segment ${i} on white`, `--vs-chart-donut-${i}`, '--vs-color-surface', 3);
const expectDonut = {
  '--vs-chart-donut-1': 'var(--vs-color-brand-secondary)',
  '--vs-chart-donut-2': 'var(--vs-color-brand-primary-text)',
  '--vs-chart-donut-3': 'var(--vs-color-badge-free)',
  '--vs-chart-donut-4': 'var(--vs-color-badge-trending)',
  '--vs-chart-donut-5': 'color-mix(in srgb, var(--vs-color-text-muted) 70%, black)',
  '--vs-chart-donut-6': 'color-mix(in srgb, var(--vs-color-badge-free) 70%, var(--vs-color-surface))',
};
for (const [n, v] of Object.entries(expectDonut)) if (tokens.get(n) !== v) fail(`${n} should be ${v}, found ${tokens.get(n)}`);
const needPattern = (re, what) => { if (!re.test(styles)) fail(`react/src/styles.css: ${what}`); };
needPattern(/\.vs-donut__seg\s*\{\s*animation:\s*vs-donut-draw[^;]*;/, 'the .vs-donut__seg draw-in animation is missing');
needPattern(/@keyframes vs-donut-draw\s*\{\s*from\s*\{\s*stroke-dasharray:\s*0 var\(--vs-donut-total\);/, '@keyframes vs-donut-draw must start from an empty dash');
needPattern(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.vs-donut__seg\s*\{\s*animation:\s*none;/, 'the donut draw-in must be switched off under prefers-reduced-motion');
needRule('.vs-donut__center-value', 'color: var(--vs-color-text-heading)');
needRule('.vs-donut__center-caption', 'color: var(--vs-color-text-body)');
needRule('.vs-donut__legend-label', 'color: var(--vs-color-text-body)');
needRule('.vs-donut__legend-pct', 'color: var(--vs-color-text-heading)');

// GaugeChart (7 Dec 2026, issue #178): the arc draws in and stops under reduced motion; the texts use the heading and body colours.
needPattern(/\.vs-gauge__arc\s*\{\s*animation:\s*vs-gauge-draw[^;]*;/, 'the .vs-gauge__arc draw-in animation is missing');
needPattern(/@keyframes vs-gauge-draw\s*\{\s*from\s*\{\s*stroke-dasharray:\s*0 100;/, '@keyframes vs-gauge-draw must start from an empty dash');
needPattern(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.vs-gauge__arc\s*\{\s*animation:\s*none;/, 'the gauge draw-in must be switched off under prefers-reduced-motion');
needRule('.vs-gauge__value', 'color: var(--vs-color-text-heading)');
needRule('.vs-gauge__caption', 'color: var(--vs-color-text-body)');
needRule('.vs-gauge__legend-label', 'color: var(--vs-color-text-body)');
needRule('.vs-gauge__legend-value', 'color: var(--vs-color-text-heading)');

// WaffleChart (7 Dec 2026, issue #181): the texts use the heading and body colours.
needRule('.vs-waffle__empty', 'color: var(--vs-color-text-body)');
needRule('.vs-waffle__legend-label', 'color: var(--vs-color-text-body)');
needRule('.vs-waffle__legend-value', 'color: var(--vs-color-text-heading)');
needRule('.vs-waffle__legend-pct', 'color: var(--vs-color-text-body)');

// ChevronSteps (7 Dec 2026, issue #177): soft steps use the heading colour, strong steps a dark fill with white text.
needRule('.vs-chevrons__step', 'color: var(--vs-color-text-heading)');
needRule('.vs-chevrons__step--strong', 'background: var(--vs-color-brand-secondary)');
needRule('.vs-chevrons__step--strong', 'color: var(--vs-color-surface)');
needRule('.vs-chevrons__label', 'color: var(--vs-color-text-body)');
needRule('.vs-chevrons__note', 'color: var(--vs-color-text-body)');

// LollipopChart (7 Dec 2026, issue #179): the running week is a hollow dot; the texts use the heading, body and axis colours.
needRule('.vs-lollipop__dot--running', 'background: var(--vs-color-surface)');
needRule('.vs-lollipop__label', 'color: var(--vs-color-text-body)');
needRule('.vs-lollipop__value', 'color: var(--vs-color-text-heading)');
needRule('.vs-lollipop__axis span', 'color: var(--vs-chart-axis-text)');
needRule('.vs-lollipop__note', 'color: var(--vs-color-text-body)');

// CategoryAreaChart (7 Dec 2026, issue #180): the area is a light tint of the line colour; the texts use the heading and axis colours.
needRule('.vs-area-chart__area', 'fill: color-mix(in srgb, var(--vs-area-chart-color) 14%, transparent)');
needRule('.vs-area-chart__line', 'stroke: var(--vs-area-chart-color)');
needRule('.vs-area-chart__value', 'color: var(--vs-color-text-heading)');
needRule('.vs-area-chart__tick', 'color: var(--vs-chart-axis-text)');
needRule('.vs-area-chart__empty', 'color: var(--vs-color-text-body)');

// RingsChart (7 Dec 2026, issue #182): rings run over the meter track; the texts use the heading and body colours.
needRule('.vs-rings__track', 'stroke: var(--vs-meter-track)');
needRule('.vs-rings__value', 'color: var(--vs-color-text-heading)');
needRule('.vs-rings__legend-label', 'color: var(--vs-color-text-body)');
needRule('.vs-rings__legend-value', 'color: var(--vs-color-text-heading)');
needRule('.vs-rings__empty', 'color: var(--vs-color-text-body)');

// WeeklyLineChart (7 Dec 2026, issue #183): the running week is dashed with a hollow dot.
needRule('.vs-weekly-line__line--running', 'stroke-dasharray: 4 4');
needRule('.vs-weekly-line__dot--running', 'background: var(--vs-color-surface)');
needRule('.vs-weekly-line__empty', 'color: var(--vs-color-text-body)');

// StackedBarRows (7 Dec 2026, issue #184): the texts use the heading and body colours.
needRule('.vs-stacked-rows__label', 'color: var(--vs-color-text-body)');
needRule('.vs-stacked-rows__total', 'color: var(--vs-color-text-heading)');
needRule('.vs-stacked-rows__legend-label', 'color: var(--vs-color-text-body)');
needRule('.vs-stacked-rows__empty', 'color: var(--vs-color-text-body)');

// CategoryColumnChart (7 Dec 2026, issue #176): the texts use the heading, axis and body colours.
needRule('.vs-category-columns__value', 'color: var(--vs-color-text-heading)');
needRule('.vs-category-columns__axis span', 'color: var(--vs-chart-axis-text)');
needRule('.vs-category-columns__empty', 'color: var(--vs-color-text-body)');
// Room for the value over the tallest column; the WeeklyColumnChart plot keeps its own 1.25rem (fixed 8 Dec 2026: the
// CategoryColumnChart change had moved the WeeklyColumnChart margin by mistake).
needRule('.vs-category-columns__plot', 'margin-top: 1.5rem');
needRule('.vs-weekly-chart__plot', 'margin-top: 1.25rem');

// RankPill (Task 6, 23 Nov 2026): lime / dark / light pills from existing tokens only, every text on its fill at 4.5:1 or more,
// round corners, and the spoken text kept out of sight.
need('rank pill: dark text on the lime pill', '--vs-color-brand-secondary', '--vs-color-brand-accent', 4.5);
need('rank pill: white text on the dark pill', '--vs-color-surface', '--vs-color-brand-secondary', 4.5);
need('rank pill: dark text on the light pill', '--vs-color-brand-secondary', '--vs-color-surface', 4.5);
needRule('.vs-rank', 'border-radius: var(--vs-radius-full)');
needRule('.vs-rank--lime', 'background: var(--vs-color-brand-accent)');
needRule('.vs-rank--lime', 'color: var(--vs-color-brand-secondary)');
needRule('.vs-rank--dark', 'background: var(--vs-color-brand-secondary)');
needRule('.vs-rank--dark', 'color: var(--vs-color-surface)');
needRule('.vs-rank--light', 'color: var(--vs-color-brand-secondary)');
needRule('.vs-rank__sr', 'clip: rect(0, 0, 0, 0)');
// BarChart legendPosition="bottom" (Task 7): centred under the chart, not right-aligned above it.
needRule('.vs-line-chart-legend--bottom', 'justify-content: center');
needRule('.vs-line-chart-legend--bottom', 'margin-top: 0.5rem');
// BarChart legendPosition="bottom-end" (25 Nov 2026): under the chart, right-aligned.
needRule('.vs-line-chart-legend--bottom.vs-line-chart-legend--end', 'justify-content: flex-end');

// Motion tokens (page-opening Reveal). Shape check, and tokens.json must say the same as tokens.css.
const MOTION = { 'duration-curtain': /^\d+ms$/, 'duration-enter': /^\d+ms$/, 'delay-body': /^\d+ms$/, 'ease-standard': /^cubic-bezier\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\)$/, 'ease-decelerate': /^cubic-bezier\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\)$/, 'rise-distance': /^\d+px$/, 'text-duration': /^\d+ms$/, 'text-stagger': /^\d+ms$/, 'rewind-duration': /^\d+ms$/, 'rewind-step': /^\d+ms$/, 'cascade-duration': /^\d+ms$/, 'cascade-first-gap': /^\d+ms$/, 'cascade-ratio': /^(0?\.\d+|1(\.0+)?)$/, 'cascade-min-gap': /^\d+ms$/, 'cascade-max-total': /^\d+ms$/ };
let tokensJson = {};
try { tokensJson = JSON.parse(read('tokens/tokens.json')); } catch { /* already reported above */ }
for (const [name, shape] of Object.entries(MOTION)) {
  const cssName = `--vs-motion-${name}`;
  const cssValue = tokens.get(cssName);
  if (cssValue === undefined) { fail(`${cssName} is missing from tokens.css`); continue; }
  if (!shape.test(cssValue)) fail(`${cssName} has an unexpected value (${cssValue})`);
  const jsonValue = tokensJson.motion?.[name]?.value;
  if (jsonValue === undefined) fail(`motion.${name} is missing from tokens.json`);
  else if (norm(jsonValue) !== norm(cssValue)) fail(`motion.${name} in tokens.json (${jsonValue}) differs from ${cssName} in tokens.css (${cssValue})`);
}

// Reveal CSS: one block, kept in two files (React and Blade), must not drift apart; every token it reads must exist.
const revealBlock = (src) => src.match(/\/\* vs-reveal:start[\s\S]*?\/\* vs-reveal:end \*\//)?.[0];
const reactReveal = revealBlock(read('react/src/styles.css'));
const bladeReveal = revealBlock(bladeCss);
if (!reactReveal) fail('react/src/styles.css has no vs-reveal block (vs-reveal:start ... vs-reveal:end)');
if (!bladeReveal) fail('blade/components.css has no vs-reveal block (vs-reveal:start ... vs-reveal:end)');
if (reactReveal && bladeReveal && reactReveal !== bladeReveal) fail('the vs-reveal block differs between react/src/styles.css and blade/components.css (copy one into the other)');
for (const m of (reactReveal || '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/var\((--vs-[a-z0-9-]+)\)/g)) if (!tokens.has(m[1]) && !m[1].startsWith('--vs-reveal-')) fail(`the vs-reveal block reads ${m[1]}, which tokens.css does not define`);

// Rewind Reveal CSS: one block in two files, same rule as the Reveal block; reduced motion switches it off.
const rewindBlock = (src) => src.match(/\/\* vs-rewind:start[\s\S]*?\/\* vs-rewind:end \*\//)?.[0];
const reactRewind = rewindBlock(read('react/src/styles.css'));
const bladeRewind = rewindBlock(bladeCss);
if (!reactRewind) fail('react/src/styles.css has no vs-rewind block (vs-rewind:start ... vs-rewind:end)');
if (!bladeRewind) fail('blade/components.css has no vs-rewind block (vs-rewind:start ... vs-rewind:end)');
if (reactRewind && bladeRewind && reactRewind !== bladeRewind) fail('the vs-rewind block differs between react/src/styles.css and blade/components.css (copy one into the other)');
for (const m of (reactRewind || '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/var\((--vs-[a-z0-9-]+)\)/g)) if (!tokens.has(m[1])) fail(`the vs-rewind block reads ${m[1]}, which tokens.css does not define`);
if (reactRewind && !/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\[data-vs-rewind\]\s*\{\s*animation:\s*none;/.test(reactRewind)) fail('the vs-rewind block must switch the animation off under prefers-reduced-motion');
if (read('blade/rewind-reveal.js') !== read('docs/assets/rewind-reveal.js')) fail('docs/assets/rewind-reveal.js differs from blade/rewind-reveal.js (copy it)');

// RevealText: the script rule (which texts may be split into letters) is written twice, in Reveal.tsx and in the Blade component.
// Both must give the expected answer on the shared fixtures. The PHP side runs only where `php` exists (GitHub's ubuntu runners have it).
{
  const fixtures = JSON.parse(read('react/src/fixtures-reveal-text-scripts.json'));
  const jsSrc = read('react/src/components/Reveal.tsx').match(/const SPLITTABLE = (\/.*\/u);/)?.[1];
  const phpSrc = read('blade/components/vs-reveal-text.blade.php').match(/\$splittable = preg_match\('(\/.*\/u)', \$plain\) === 1;/)?.[1];
  if (!jsSrc) fail('could not find the SPLITTABLE rule in react/src/components/Reveal.tsx');
  if (!phpSrc) fail('could not find the $splittable rule in blade/components/vs-reveal-text.blade.php');
  if (jsSrc && phpSrc) {
    const re = new Function(`return ${jsSrc};`)();
    for (const f of fixtures) if (re.test(f.text) !== f.split) fail(`RevealText script rule (React) gives ${!f.split} for ${JSON.stringify(f.text)}, expected ${f.split}`);
    const { spawnSync } = await import('node:child_process');
    const probe = spawnSync('php', ['-r', 'echo PHP_VERSION;'], { encoding: 'utf8' });
    if (probe.status !== 0) {
      console.log('check-tokens: php not found, the Blade script rule was not run against the fixtures');
    } else {
      const script = `$f = json_decode(file_get_contents('php://stdin'), true); $out = []; foreach ($f as $x) { $out[] = preg_match(${JSON.stringify(phpSrc).replace(/\$/g, '\\$')}, $x['text']) === 1; } echo json_encode($out);`;
      const run = spawnSync('php', ['-r', script], { input: JSON.stringify(fixtures), encoding: 'utf8' });
      if (run.status !== 0) fail(`php could not run the script rule: ${run.stderr}`);
      else JSON.parse(run.stdout).forEach((got, i) => { if (got !== fixtures[i].split) fail(`RevealText script rule (Blade) gives ${got} for ${JSON.stringify(fixtures[i].text)}, expected ${fixtures[i].split}`); });
    }
  }
}

// Live dot CSS: one block in two files (React charts / LiveDot and <x-vs-live-dot>), same rule as the Reveal block; reduced motion stops the ripple.
const liveDotBlock = (src) => src.match(/\/\* vs-live-dot:start[\s\S]*?\/\* vs-live-dot:end \*\//)?.[0];
const reactLiveDot = liveDotBlock(read('react/src/styles.css'));
const bladeLiveDot = liveDotBlock(bladeCss);
if (!reactLiveDot) fail('react/src/styles.css has no vs-live-dot block (vs-live-dot:start ... vs-live-dot:end)');
if (!bladeLiveDot) fail('blade/components.css has no vs-live-dot block (vs-live-dot:start ... vs-live-dot:end)');
if (reactLiveDot && bladeLiveDot && reactLiveDot !== bladeLiveDot) fail('the vs-live-dot block differs between react/src/styles.css and blade/components.css (copy one into the other)');
for (const m of (reactLiveDot || '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/var\((--vs-[a-z0-9-]+)[,)]/g)) if (!tokens.has(m[1]) && !m[1].startsWith('--vs-live-dot-')) fail(`the vs-live-dot block reads ${m[1]}, which tokens.css does not define`);
if (reactLiveDot && !/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.vs-live-dot::after\s*\{\s*animation:\s*none;/.test(reactLiveDot)) fail('the vs-live-dot block must stop the ripple under prefers-reduced-motion');

// Cascade CSS: one block in two files (React <Cascade> and blade/cascade.js), same rule as the Reveal block; reduced motion switches it off.
const cascadeBlock = (src) => src.match(/\/\* vs-cascade:start[\s\S]*?\/\* vs-cascade:end \*\//)?.[0];
const reactCascade = cascadeBlock(read('react/src/styles.css'));
const bladeCascade = cascadeBlock(bladeCss);
if (!reactCascade) fail('react/src/styles.css has no vs-cascade block (vs-cascade:start ... vs-cascade:end)');
if (!bladeCascade) fail('blade/components.css has no vs-cascade block (vs-cascade:start ... vs-cascade:end)');
if (reactCascade && bladeCascade && reactCascade !== bladeCascade) fail('the vs-cascade block differs between react/src/styles.css and blade/components.css (copy one into the other)');
for (const m of (reactCascade || '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/var\((--vs-[a-z0-9-]+)[,)]/g)) if (!tokens.has(m[1]) && m[1] !== '--vs-cascade-delay') fail(`the vs-cascade block reads ${m[1]}, which tokens.css does not define`);
if (reactCascade && !/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\[data-vs-cascade\]\[data-vs-cascade-state='waiting'\]:not\(\[data-vs-cascade-items\]\) > \*,[^{]*\[data-vs-cascade\]\[data-vs-cascade-state='playing'\] \[data-vs-cascade-item\]\s*\{\s*animation:\s*none;/.test(reactCascade)) fail('the vs-cascade block must switch the animation off under prefers-reduced-motion');
if (read('blade/cascade.js') !== read('docs/assets/cascade.js')) fail('docs/assets/cascade.js differs from blade/cascade.js (copy it)');

// The Blade count-up script has a copy for the docs site; they must be the same file.
if (read('blade/animated-number.js') !== read('docs/assets/animated-number.js')) fail('docs/assets/animated-number.js differs from blade/animated-number.js (copy it)');

if (errors.length) { console.error('check-tokens FAILED:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log(`check-tokens OK (${tokens.size} tokens, ${rawNames.length} approved raw colours)`);
