"use client";

import { useEffect } from "react";
import { loadGsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { setLenis } from "@/lib/scroll";

/**
 * Lenis smooth scroll, driven by GSAP's ticker so pinned ScrollTriggers stay in sync. Both libraries load
 * after hydration (not first-load JS); native scrolling works until then. Off under reduced motion
 * (live: switching the OS setting destroys it). Touch keeps native scrolling.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;
    Promise.all([import("lenis"), loadGsap()]).then(([{ default: Lenis }, { gsap, ScrollTrigger }]) => {
      if (cancelled) return;
      const lenis = new Lenis({ anchors: true, autoRaf: false }); // Lenis applies html scroll-padding-top itself
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
      teardown = () => {
        setLenis(null);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });
    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [reduced]);

  return null;
}
