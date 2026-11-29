import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StatGrid } from './StatGrid';

describe('StatGrid', () => {
  it('one card per stat: label, value, and a pill only when there is one', () => {
    const h = renderToStaticMarkup(<StatGrid stats={[{ label: 'Views', value: '1,200', chip: '+8% vs previous 7d', chipTone: 'up' }, { label: 'Downloads', value: 45 }]} />);
    expect(h).toBe(
      '<div class="vs-stat-grid"><div class="vs-stat"><p class="vs-stat-label">Views</p><p class="vs-stat-value">1,200</p><span class="vs-stat-chip vs-stat-chip--up">+8% vs previous 7d</span></div>' +
        '<div class="vs-stat"><p class="vs-stat-label">Downloads</p><p class="vs-stat-value">45</p></div></div>',
    );
  });
  it('a pill without a tone is a grey note; columns=1 is one card per row', () => {
    const h = renderToStaticMarkup(<StatGrid columns={1} stats={[{ label: 'A', value: 1, chip: 'Counting today' }]} />);
    expect(h).toContain('class="vs-stat-grid vs-stat-grid--one"');
    expect(h).toContain('class="vs-stat-chip vs-stat-chip--note"');
  });
});
