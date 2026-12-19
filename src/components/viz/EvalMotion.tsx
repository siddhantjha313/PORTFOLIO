"use client";

import { useRef, type ReactNode } from "react";
import { MOTION_OK, useGsapEffect } from "@/lib/gsap";
import { isMotionPaused, subscribeMotionPaused } from "@/lib/motion-pause";

const LG = "(min-width: 1024px)";

/**
 * Eval Lab motion. (1) The pipeline signal: node markers light up and connectors fill in order, looping only
 * while the section is on screen. (2) The kappa gauge fills once, the first time it is seen, and only when
 * a measured value exists. Server markup is the final frame; reduced motion keeps it.
 */
export function EvalMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGsapEffect(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION_OK, lg: LG }, (ctx) => {
        const { motion, lg } = ctx.conditions as { motion: boolean; lg: boolean };
        if (!motion) return;
        const root = scope.current!;
        const nodes = gsap.utils.toArray<HTMLElement>("[data-flow-dot]", root);
        const bars = gsap.utils.toArray<HTMLElement>("[data-flow-bar]", root);
        const axis = lg ? "scaleX" : "scaleY";

        const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6 });
        // Loop only while on screen and not paused by the visitor.
        const st = ScrollTrigger.create({ trigger: root, start: "top 85%", end: "bottom 15%", onToggle: () => sync() });
        const sync = () => (st.isActive && !isMotionPaused() ? tl.play() : tl.pause());
        const unsubscribe = subscribeMotionPaused(sync);
        tl.set(nodes, { opacity: 0.15, scale: 0.6 }).set(bars, { [axis]: 0 });
        nodes.forEach((n, i) => {
          tl.to(n, { opacity: 1, scale: 1, duration: 0.25 });
          if (bars[i]) tl.to(bars[i], { [axis]: 1, duration: 0.35, ease: "power1.inOut" });
        });
        tl.to({}, { duration: 1.2 }); // hold the final frame

        const fill = root.querySelector<SVGPathElement>("[data-kappa-fill]");
        if (fill) {
          gsap.from(fill, {
            strokeDashoffset: Number(fill.getAttribute("stroke-dasharray")),
            duration: 1.4,
            ease: "power2.out",
            scrollTrigger: { trigger: fill, start: "top 80%", once: true },
          });
        }
        sync();
        return () => {
          unsubscribe();
          st.kill();
          tl.kill();
          gsap.set([...nodes, ...bars], { clearProps: "all" });
        };
      });
      return () => mm.revert();
    },
    [],
    scope,
  );

  return <div ref={scope}>{children}</div>;
}
