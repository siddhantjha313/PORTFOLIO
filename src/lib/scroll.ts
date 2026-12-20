"use client";

// Native scrolling only (Lenis was removed in UI-2027 §6.2): anchors, Home/End, Page Up/Down and
// focus scrolling all behave as the browser intends, and scroll-padding keeps targets clear of the
// fixed nav and the mobile dock.

/** Jump to an absolute scroll position immediately (used by the pinned Exhibit Hall). */
export function jumpTo(top: number) {
  window.scrollTo({ top, behavior: "instant" });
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
  el.scrollIntoView({ block: "start" });
  history.replaceState(null, "", `#${id}`);
  el.focus({ preventScroll: true });
}
