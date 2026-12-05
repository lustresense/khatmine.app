'use client';

import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
// DependencyList not in Preact compat, use readonly unknown[]
import { gsap } from 'gsap';

type MatchMediaSetup = (context: gsap.Context) => void;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Runs a GSAP setup inside gsap.context + prefers-reduced-motion guard.
 * Runs pre-paint (layout effect) so there is no visible flash of the
 * "from" state. Reverts every tween/trigger on unmount / route change.
 *
 * Attach the returned ref to a scope element; leave it unattached to
 * scope selectors against the whole document.
 */
export function useGsap<T extends HTMLElement | SVGSVGElement = HTMLDivElement>(
  setup: MatchMediaSetup,
  deps: readonly unknown[] = []
): RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(setup, ref.current ?? undefined);
      return () => ctx.revert();
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
