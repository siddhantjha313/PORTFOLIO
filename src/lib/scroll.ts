"use client";

import type Lenis from "lenis";

// Shared scroll target so the command palette and the skip/boot logic use Lenis when it runs,
// and native scrolling (honouring scroll-padding-top) when it does not.
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

/** Jump to an absolute scroll position immediately (used by the pinned Exhibit Hall). */
export function jumpTo(top: number) {
  if (instance) instance.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}

/** Scroll to an element id, then move focus there for keyboard and screen-reader users. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  // Inside the pinned Exhibit Hall the panel's own focus handler scrolls the hall to it.
  if (el.closest("[data-pinned]")) {
    el.focus({ preventScroll: true });
    history.replaceState(null, "", `#${id}`);
    return;
  }
  if (instance) instance.scrollTo(el); // Lenis honours scroll-padding-top (5rem) like native
  else el.scrollIntoView({ block: "start" });
  history.replaceState(null, "", `#${id}`);
  el.focus({ preventScroll: true });
}
