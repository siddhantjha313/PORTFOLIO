"use client";

import { useRef, type ReactNode } from "react";
import { jumpTo } from "@/lib/scroll";
import { useGsapEffect } from "@/lib/gsap";

/**
 * Pinned horizontal scroll for the Exhibit Hall. The server markup is a vertical stack (works
 * without JavaScript, on phones and under reduced motion). Only when this query matches AND the
 * pin has been created does `data-pinned` switch the CSS to a horizontal track, so a GSAP failure
 * can never hide an exhibit.
 */
export const PIN_QUERY = "(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

export function ExhibitScroller({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGsapEffect(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();

      mm.add(PIN_QUERY, () => {
        const vp = viewport.current;
        const tr = track.current;
        if (!vp || !tr) return;
        vp.setAttribute("data-pinned", "");
        const panels = Array.from(tr.children) as HTMLElement[];
        const distance = () => Math.max(0, tr.scrollWidth - vp.clientWidth);

        const tween = gsap.to(tr, {
          x: () => -distance(),
          ease: "none", // required for a 1:1 scroll-to-position mapping
          scrollTrigger: {
            trigger: vp,
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        // Keyboard: when focus moves into a panel that is off to the side, scroll to that panel.
        const onFocusIn = (e: FocusEvent) => {
          const st = tween.scrollTrigger;
          const i = panels.findIndex((p) => p.contains(e.target as Node));
          if (!st || i < 0 || panels.length < 2) return;
          const top = st.start + (st.end - st.start) * (i / (panels.length - 1));
          if (Math.abs(window.scrollY - top) > 2) jumpTo(top);
        };
        vp.addEventListener("focusin", onFocusIn);

        return () => {
          vp.removeEventListener("focusin", onFocusIn);
          vp.removeAttribute("data-pinned");
          gsap.set(tr, { clearProps: "transform" }); // leave exactly the server markup behind
        };
      });

      // Layout can change without a resize: web fonts arriving, or a theme switch.
      const refresh = () => ScrollTrigger.refresh();
      const themeObserver = new MutationObserver(refresh);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      document.fonts?.ready.then(refresh).catch(() => {});

      return () => {
        themeObserver.disconnect();
        mm.revert();
      };
    },
    [],
    viewport,
  );

  return (
    <div ref={viewport} className="group/hall relative overflow-x-clip">
      <div
        ref={track}
        className="flex flex-col gap-20 will-change-transform group-data-pinned/hall:flex-row group-data-pinned/hall:gap-0"
      >
        {children}
      </div>
    </div>
  );
}
