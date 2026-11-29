import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { playCascade } from './cascadeRuntime';

export interface CascadeProps extends React.HTMLAttributes<HTMLElement> {
  /** The element to render (default 'div'). The container IS this element (use it as your grid); its direct children are the blocks. */
  as?: React.ElementType;
  /** Optional name, so another cascade can wait for this one (`after`). Letters, digits, - and _ only. */
  name?: string;
  /**
   * What this cascade waits for: 'reveal' (default) starts when the page-opening Reveal curtain has ended, at once if the page has
   * none; 'none' starts at once; any other value is the `name` of a cascade to wait for. A name that is not on the page never keeps
   * the blocks hidden: the cascade starts at once.
   */
  after?: string;
  /** Whole ms added to that moment (default 0). Negative starts earlier, so this cascade overlaps the end of the one it follows. */
  offset?: number;
  /**
   * Optional CSS selector: the blocks are the elements inside the container that match it, instead of its direct children, so several
   * grids play as one flow in reading order (e.g. '.kpis > *, .grid > *'). A selector that is not valid falls back to the children.
   */
  items?: string;
  /** Whether it plays when it mounts (default true). Read once, when it mounts. false renders the blocks plain. */
  play?: boolean;
}

// Before paint in the browser (so the blocks never flash), plain effect where there is no DOM (server rendering).
const useBeforePaint = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * The blocks of a container appear one by one in reading order (top row first, left to right), slowly at first and then faster
 * and faster (docs: Cascade). Several cascades on one page can be put in order with `name` and `after`; a cascade with one child
 * puts any component in that order. The animation is CSS (the vs-cascade block in styles.css, timed by --vs-motion-cascade-*).
 * It plays once, when it mounts; mount it again (a new `key`) to replay. Reduced motion: no animation, everything shown at once.
 */
export function Cascade({ as: Tag = 'div', name, after, offset, items, play = true, ...rest }: CascadeProps) {
  const ref = useRef<HTMLElement>(null);
  const shouldPlay = useRef(play).current;
  useBeforePaint(() => {
    if (!shouldPlay || !ref.current) return;
    return playCascade(ref.current);
  }, [shouldPlay]);
  return (
    <Tag
      {...rest}
      ref={ref}
      data-vs-cascade=""
      data-vs-cascade-name={name || undefined}
      data-vs-cascade-after={after || undefined}
      data-vs-cascade-items={items || undefined}
      data-vs-cascade-offset={typeof offset === 'number' && Number.isFinite(offset) ? Math.round(offset) : undefined}
    />
  );
}
