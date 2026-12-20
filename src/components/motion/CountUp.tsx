"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/theme";
import { isMotionPaused } from "@/lib/motion-pause";

/**
 * Stat number. The true value is in the HTML and is never replaced: no-JS, screen readers, crawlers and
 * the hydrated DOM all read the real count, at every moment (UI-2027 §4.2). The only motion is a short
 * odometer-style roll of that same text into view (transform only), and only for a number that starts
 * off-screen, so the hidden starting position is never seen. Reduced motion or "Pause animations": none.
 */
export function CountUp({ value, duration = 600 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const frame = el?.parentElement;
    if (!el || !frame || window.matchMedia(REDUCED_MOTION_QUERY).matches || isMotionPaused()) return;
    if (typeof el.animate !== "function") return;
    const rect = frame.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return; // already visible: no motion
    el.style.transform = "translateY(105%)";
    let anim: Animation | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        anim = el.animate([{ transform: "translateY(105%)" }, { transform: "translateY(0)" }], {
          duration,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        });
        el.style.transform = "";
      },
      { threshold: 0.6 },
    );
    io.observe(frame); // the clipping frame, not the shifted text: a clipped target never intersects
    return () => {
      io.disconnect();
      anim?.cancel();
      el.style.transform = "";
    };
  }, [duration]);

  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span ref={ref} className="inline-block tabular-nums">
        {value}
      </span>
    </span>
  );
}
