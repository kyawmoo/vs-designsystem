import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ChoiceChips } from './ChoiceChips';

afterEach(cleanup);
const chips = [{ id: '7', label: '7 days' }, { id: '30', label: '30 days' }];

describe('ChoiceChips', () => {
  it('a named group of buttons; the chosen one is pressed and dark', () => {
    render(<ChoiceChips chips={chips} activeId="30" onChange={() => {}} label="Period" />);
    expect(screen.getByRole('group', { name: 'Period' })).toBeTruthy();
    const on = screen.getByRole('button', { name: '30 days' });
    expect(on.getAttribute('aria-pressed')).toBe('true');
    expect(on.className).toBe('vs-choice-chip vs-choice-chip--on');
    const off = screen.getByRole('button', { name: '7 days' });
    expect(off.getAttribute('aria-pressed')).toBe('false');
    expect(off.className).toBe('vs-choice-chip');
  });
  it('a click calls onChange with the chip id', () => {
    const onChange = vi.fn();
    render(<ChoiceChips chips={chips} activeId="30" onChange={onChange} label="Period" />);
    fireEvent.click(screen.getByRole('button', { name: '7 days' }));
    expect(onChange).toHaveBeenCalledWith('7');
  });
  it('buttons are type="button" (never submit a form)', () => {
    render(<ChoiceChips chips={chips} activeId="7" onChange={() => {}} label="Period" />);
    for (const b of screen.getAllByRole('button')) expect(b.getAttribute('type')).toBe('button');
  });
});
