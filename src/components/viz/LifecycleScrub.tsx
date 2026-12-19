"use client";

import { useRef, type ReactNode } from "react";
import { MOTION_OK, useGsapEffect } from "@/lib/gsap";

/**
 * Scroll-scrubbed Under the Hood diagram: the rail fills (scaleY) and each stage's marker ring appears as the
 * reader scrolls past it. No pin. Reduced motion and no-JS keep the final, fully drawn state.
 */
export function LifecycleScrub({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGsapEffect(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const root = scope.current!;
        const rail = root.querySelector("[data-rail-fill]");
        const stages = gsap.utils.toArray<HTMLElement>("[data-stage-mark]", root);
        if (!rail || !stages.length) return;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top 70%", end: "bottom 60%", scrub: 0.4, invalidateOnRefresh: true },
        });
        tl.fromTo(rail, { scaleY: 0 }, { scaleY: 1, duration: stages.length }, 0);
        stages.forEach((s, i) => tl.fromTo(s, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.6 }, i));
        return () => gsap.set([rail, ...stages], { clearProps: "all" });
      });
      return () => mm.revert();
    },
    [],
    scope,
  );

  return <div ref={scope}>{children}</div>;
}
