"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/theme";

/**
 * Count-up number. The final value is rendered in the HTML and stays there for no-JS, reduced motion,
 * and anything already on screen at load. Only a number that starts off-screen is reset to 0 and counts
 * up (text change only, one of the four motion exceptions) the first time it scrolls into view.
 */
export function CountUp({ value, duration = 1100 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return; // already visible: leave the final value
    const final = String(value);
    el.textContent = "0";
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = t < 1 ? String(Math.round(value * eased)) : final;
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = final;
    };
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums" style={{ minWidth: `${String(value).length}ch`, display: "inline-block" }}>
      {value}
    </span>
  );
}
