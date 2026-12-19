"use client";

import { useEffect, type DependencyList, type RefObject } from "react";
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

// GSAP is loaded lazily, after hydration, so it is not part of the first-load JS (performance gate).
// Every animated element ships its final frame in the HTML, so nothing waits on this import.
export type Gsap = typeof GsapType;
export type ScrollTriggerStatic = typeof ScrollTriggerType;
export type GsapLib = { gsap: Gsap; ScrollTrigger: ScrollTriggerStatic };

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

let lib: Promise<GsapLib> | null = null;

/** Load GSAP + ScrollTrigger once (shared by every island) and register the plugin. */
export function loadGsap(): Promise<GsapLib> {
  lib ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  });
  return lib;
}

/**
 * Lazy replacement for useGSAP: runs `setup` inside a gsap.context once GSAP has loaded, scoped to `scope`.
 * Everything created inside (tweens, ScrollTriggers, matchMedia) is reverted on unmount or dependency change.
 * `setup` may return a cleanup function, which runs on revert.
 */
export function useGsapEffect(
  setup: (lib: GsapLib) => void | (() => void),
  deps: DependencyList,
  scope?: RefObject<Element | null>,
) {
  useEffect(() => {
    let cancelled = false;
    let ctx: gsap.Context | undefined;
    loadGsap().then((l) => {
      if (cancelled) return;
      ctx = l.gsap.context(() => setup(l), scope?.current ?? undefined);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- callers pass the dependencies explicitly
  }, deps);
}
