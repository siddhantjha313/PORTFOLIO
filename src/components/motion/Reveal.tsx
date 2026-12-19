"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/theme";
import { cn } from "@/lib/cn";

// One shared observer for every Reveal on the page.
let observer: IntersectionObserver | null = null;
function shared() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        (e.target as HTMLElement).dataset.reveal = "shown";
        observer?.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  return observer;
}

/**
 * Reveal-on-scroll (opacity + translate, see `[data-reveal]` in globals.css). Server HTML is fully visible;
 * only blocks that start below the fold are hidden by JS, and only when motion is allowed.
 * Never wrap a pinned ScrollTrigger: the transform would break `position: fixed` pinning.
 */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // on screen at load: no entrance
    el.dataset.reveal = "hidden";
    const io = shared();
    io.observe(el);
    return () => {
      io.unobserve(el);
      delete el.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={cn(className)} style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}>
      {children}
    </div>
  );
}
