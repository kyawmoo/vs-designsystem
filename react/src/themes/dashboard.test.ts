import { describe, expect, it } from 'vitest';

// Read with node:fs (vitest gives a CSS file as an empty string); the module name is a variable so tsc does not look it up.
const fsName = 'node:fs';
const fs: { readFileSync: (p: string, e: string) => string } = await import(/* @vite-ignore */ fsName);
const cwd: string = (globalThis as unknown as { process: { cwd: () => string } }).process.cwd();
const css = fs.readFileSync(`${cwd}/src/themes/dashboard.css`, 'utf8');
const index = fs.readFileSync(`${cwd}/src/index.ts`, 'utf8');
const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
const rulesOnly = noComments.replace(/:root\s*\{[^}]*\}/g, '');

describe('dashboard theme (opt-in theme of the reports site)', () => {
  it('holds the site tokens: roles, alerts, KPI, layout, brand and login art', () => {
    for (const t of ['--vs-ui-link:', '--vs-ui-active:', '--vs-alert-danger:', '--vs-alert-warning-fill:', '--vs-kpi-value:', '--vs-sidebar-width:', '--vs-brand-facebook:', '--vs-social-chart-youtube:', '--vs-login-art-bar:', '--vs-dash-title:', '--vs-dash-error-bg:', '--vs-dash-offline-bg:', '--vs-meter-fill-danger:', '--vs-segment-active-bg:']) {
      expect(noComments).toContain(t);
    }
  });
  it('rules use tokens only: no raw colour outside the :root blocks', () => {
    expect(rulesOnly).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/);
  });
  it('cards inside a Cascade have no entrance of their own (it would play under the cascade and again when it ends)', () => {
    expect(noComments).toMatch(/\[data-vs-cascade\] :is\(\.vs-card, \.vs-summary-card, \.vs-table-card, \.dashboard-widget\) \{\s*animation: none;/);
    // The cascade's own selectors must outweigh it: three attribute parts against this rule's two.
    const styles = fs.readFileSync(`${cwd}/src/styles.css`, 'utf8');
    expect(styles).toContain("[data-vs-cascade][data-vs-cascade-state='waiting'] [data-vs-cascade-item],");
  });
  it('styles the DS components it changes (SummaryCard, TableWidget, WidgetLoader, card entrance)', () => {
    for (const s of ['.vs-summary-badge', '.vs-summary-card--accent', '.vs-table-card', '.vs-widget-loader-ring', '@keyframes vs-widget-enter', '.dashboard-widget']) expect(css).toContain(s);
  });
  it('holds the page looks: supply, opportunity ring, glass card, ambient background and per-page DS paint', () => {
    for (const t of ['--vs-dash-supply-track:', '--vs-dash-supply-header-text:', '--vs-dash-opp-demand-ring:', '--vs-dash-opp-lower-text:', '--vs-dash-glass-bg:', '--vs-dash-glass-border:']) {
      expect(noComments).toContain(t);
    }
    for (const s of ['.vs-ambient-bg {', '.vs-ambient-bg::before', '.vs-m-trend {', '.vs-m-trend .vs-line-chart-legend', '.vs-m-fbar .vs-field', '.vs-fd-head .vs-tabs', '.vs-id-panel .vs-filter-bar', '.vs-modal-panel.sh-event-modal', '.vs-modal-overlay:has(.sh-event-modal)']) {
      expect(css).toContain(s);
    }
  });
  it('is opt-in: the component entry does not import it, so other products are not changed', () => {
    expect(index).not.toMatch(/themes\/dashboard/);
  });
});
