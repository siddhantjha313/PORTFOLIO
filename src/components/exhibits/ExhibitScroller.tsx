"use client";

import { useRef, type ReactNode } from "react";
import { jumpTo } from "@/lib/scroll";
import { useGsapEffect } from "@/lib/gsap";

/**
 * Pinned horizontal scroll for the Exhibit Hall. The server markup is a vertical stack (works
 * without JavaScript, on phones, tablets and under reduced motion). Only when this query matches,
 * every panel fits the viewport, AND the pin has been created does `data-pinned` switch the CSS to a
 * horizontal track, so a GSAP failure or a short window can never hide part of an exhibit.
 * The pin itself is created inside gsap.matchMedia, so under reduced motion there is no pin at all
 * (never a frozen pin with only the tweens skipped).
 * The query is the UI-2027 §6.1 gate; height is not in it because `panelsFit` decides that from the real
 * content (measured 2026-12-20: 768x640 and 1024x700 stay a stack, 768x1024 and 1280x700 pin, nothing clipped).
 */
export const PIN_QUERY = "(prefers-reduced-motion: no-preference) and (min-width: 768px)";

/** Fixed nav height plus a little air: a pinned panel's content must fit below it. */
const NAV_ALLOWANCE = 80;

/** True when every panel's content fits one screen below the fixed nav (WCAG 2.4.11, 1.4.10). */
function panelsFit(track: HTMLElement): boolean {
  const room = window.innerHeight - NAV_ALLOWANCE;
  return Array.from(track.children).every((panel) => {
    const inner = panel.firstElementChild;
    if (!inner) return true;
    return Array.from(inner.children).every((c) => c.getBoundingClientRect().height <= room);
  });
}

export function ExhibitScroller({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGsapEffect(
    ({ gsap, ScrollTrigger }) => {
      let mm = gsap.matchMedia();
      let pinned = false;

      const build = () => {
        mm = gsap.matchMedia();
        mm.add(PIN_QUERY, () => {
          const vp = viewport.current;
          const tr = track.current;
          if (!vp || !tr || !panelsFit(tr)) return;
          vp.setAttribute("data-pinned", "");
          pinned = true;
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

          /** Page scroll position at which panel i is fully in view. */
          const topFor = (i: number) => {
            const st = tween.scrollTrigger;
            if (!st || panels.length < 2) return st?.start ?? 0;
            return st.start + (st.end - st.start) * (i / (panels.length - 1));
          };
          const indexOf = (node: Node | null) => (node ? panels.findIndex((p) => p === node || p.contains(node)) : -1);
          const show = (i: number) => {
            const top = topFor(i);
            if (Math.abs(window.scrollY - top) <= 2) return;
            jumpTo(top);
            // Land immediately (no 0.5 s scrub catch-up), so the focused control is never off-screen.
            ScrollTrigger.update();
            tween.scrollTrigger?.getTween()?.progress(1);
          };

          // Keyboard: when focus moves into a panel that is off to the side, scroll to that panel.
          const onFocusIn = (e: FocusEvent) => {
            const i = indexOf(e.target as Node);
            if (i >= 0) show(i);
          };

          // Real anchors (#project-rag): links, back/forward and a shared URL land on the right panel.
          const panelForHash = () => {
            const id = decodeURIComponent(location.hash.slice(1));
            const el = id ? document.getElementById(id) : null;
            return el ? indexOf(el) : -1;
          };
          const onClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const a = (e.target as Element).closest?.("a[href^='#']");
            const id = a?.getAttribute("href")?.slice(1);
            const el = id ? document.getElementById(id) : null;
            const i = el ? indexOf(el) : -1;
            if (i < 0) return;
            e.preventDefault();
            history.pushState(null, "", `#${id}`);
            show(i);
            panels[i].focus({ preventScroll: true });
          };
          const onHash = () => {
            const i = panelForHash();
            if (i >= 0) show(i);
          };

          vp.addEventListener("focusin", onFocusIn);
          document.addEventListener("click", onClick);
          window.addEventListener("hashchange", onHash);
          window.addEventListener("popstate", onHash);
          // A URL opened with #project-… : wait for the pin's measurements, then land on that panel.
          if (panelForHash() >= 0) requestAnimationFrame(() => (ScrollTrigger.refresh(), onHash()));

          return () => {
            vp.removeEventListener("focusin", onFocusIn);
            document.removeEventListener("click", onClick);
            window.removeEventListener("hashchange", onHash);
            window.removeEventListener("popstate", onHash);
            vp.removeAttribute("data-pinned");
            pinned = false;
            gsap.set(tr, { clearProps: "transform" }); // leave exactly the server markup behind
          };
        });
      };
      build();

      // Resizing within the query can make a panel stop fitting (or start fitting): rebuild only then.
      let timer = 0;
      const onResize = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          const tr = track.current;
          if (!tr || !window.matchMedia(PIN_QUERY).matches) return;
          if (panelsFit(tr) !== pinned) {
            mm.revert();
            build();
          }
        }, 200);
      };
      window.addEventListener("resize", onResize);

      // Layout can change without a resize: web fonts arriving, or a theme switch.
      const refresh = () => ScrollTrigger.refresh();
      const themeObserver = new MutationObserver(refresh);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      document.fonts?.ready.then(refresh).catch(() => {});

      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("resize", onResize);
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
