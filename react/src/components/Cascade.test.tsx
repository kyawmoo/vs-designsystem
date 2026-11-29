import React, { StrictMode } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cascade } from './Cascade';
import { Reveal } from './Reveal';

const state = (el: Element | null) => el?.getAttribute('data-vs-cascade-state');

describe('Cascade (React component)', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] }));
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('renders the container itself (as, className) with the protocol attributes; children are the blocks', () => {
    const { container } = render(
      <Cascade as="section" className="grid" name="widgets" after="none" offset={-120.4}>
        <article>1</article>
        <article>2</article>
      </Cascade>,
    );
    const el = container.querySelector('section.grid')!;
    expect(el.getAttribute('data-vs-cascade')).toBe('');
    expect(el.getAttribute('data-vs-cascade-name')).toBe('widgets');
    expect(el.getAttribute('data-vs-cascade-after')).toBe('none');
    expect(el.getAttribute('data-vs-cascade-offset')).toBe('-120');
    expect(state(el)).toBe('playing');
    expect(Array.from(el.children).map((c) => (c as HTMLElement).style.getPropertyValue('--vs-cascade-delay'))).toEqual(['0ms', '180ms']);
  });

  it('items prop: written as data-vs-cascade-items; the matching cards of several grids play as one flow', () => {
    const { container } = render(
      <Cascade className="c" after="none" items=".g > *">
        <div className="g"><article /><article /></div>
        <div className="g"><article /></div>
      </Cascade>,
    );
    const el = container.querySelector('.c')!;
    expect(el.getAttribute('data-vs-cascade-items')).toBe('.g > *');
    expect(Array.from(el.querySelectorAll('article')).map((a) => (a as HTMLElement).style.getPropertyValue('--vs-cascade-delay'))).toEqual(['0ms', '180ms', '333ms']);
  });

  it('play={false}: plain blocks, no state', () => {
    const { container } = render(<Cascade play={false} after="none"><div /></Cascade>);
    expect(state(container.firstElementChild)).toBeNull();
  });

  it('waits for a <Reveal> curtain on the page, then plays', () => {
    const { container } = render(
      <Reveal play>
        <Cascade className="c"><div /><div /></Cascade>
      </Reveal>,
    );
    const el = container.querySelector('.c');
    expect(state(el)).toBe('waiting');
    act(() => vi.advanceTimersByTime(1050));
    expect(state(el)).toBe('playing');
  });

  it('one cascade after another, across the tree (the second is written first)', () => {
    const { container } = render(
      <div>
        <Cascade className="b" after="a"><div /></Cascade>
        <Cascade className="a" name="a" after="none"><div /><div /><div /></Cascade>
      </div>,
    );
    act(() => vi.advanceTimersByTime(0));
    expect(state(container.querySelector('.b'))).toBe('waiting');
    act(() => vi.advanceTimersByTime(333 + 420));
    expect(state(container.querySelector('.b'))).toBe('playing');
  });

  it('unmount while waiting stops it: no timer left, the cascades after it are released', () => {
    const { container, rerender } = render(
      <div>
        <Reveal play><Cascade className="a" name="a"><div /></Cascade></Reveal>
        <Cascade className="b" after="a"><div /></Cascade>
      </div>,
    );
    expect(state(container.querySelector('.b'))).toBe('waiting');
    rerender(<div><Cascade className="b" after="a"><div /></Cascade></div>);
    expect(container.querySelector('.a')).toBeNull();
    expect(state(container.querySelector('.b'))).toBe('playing');
    expect(() => act(() => vi.advanceTimersByTime(6000))).not.toThrow();
  });

  it('StrictMode (effects run twice) ends in the same state as a single run', () => {
    const { container } = render(<StrictMode><Cascade className="c" after="none"><div /><div /><div /></Cascade></StrictMode>);
    const el = container.querySelector('.c');
    expect(state(el)).toBe('playing');
    act(() => vi.advanceTimersByTime(333 + 420));
    expect(state(el)).toBe('done');
  });

  it('a new key replays it', () => {
    const { container, rerender } = render(<Cascade key="1" className="c" after="none"><div /></Cascade>);
    act(() => vi.advanceTimersByTime(1000));
    expect(state(container.querySelector('.c'))).toBe('done');
    rerender(<Cascade key="2" className="c" after="none"><div /></Cascade>);
    expect(state(container.querySelector('.c'))).toBe('playing');
  });
});
