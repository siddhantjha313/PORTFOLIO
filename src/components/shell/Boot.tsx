"use client";

import { useEffect } from "react";
import { bootCopy, ui } from "@/data/meta";
import { BOOT_SESSION_KEY } from "@/lib/theme";

function finish() {
  document.documentElement.classList.remove("boot");
}

/**
 * Boot intro overlay. It only shows when the head script added `boot` to <html> (first visit of the
 * session, motion allowed, JS on), so no-JS and reduced-motion visitors never see it. It is timed in CSS
 * and fades itself out (~2 s) even if hydration never happens. Any key, click or touch skips it.
 * It is aria-hidden and never gates content: the page underneath is complete and focusable.
 */
export function Boot() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("boot")) return;
    try {
      sessionStorage.setItem(BOOT_SESSION_KEY, "1");
    } catch {
      /* storage blocked: the intro may show again next load, which is harmless */
    }
    const onAnimEnd = (e: AnimationEvent) => {
      if (e.animationName === "boot-out") finish();
    };
    window.addEventListener("keydown", finish, { once: true });
    window.addEventListener("pointerdown", finish, { once: true });
    window.addEventListener("wheel", finish, { once: true, passive: true });
    document.addEventListener("animationend", onAnimEnd);
    return () => {
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("wheel", finish);
      document.removeEventListener("animationend", onAnimEnd);
    };
  }, []);

  const last = ui.boot.lines.length - 1;
  return (
    <div aria-hidden="true" className="boot-overlay fixed inset-0 z-[80] flex-col justify-end bg-bg px-5 pb-16 md:px-12 md:pb-20">
      <div className="mx-auto w-full max-w-[1200px]">
        <p className="mb-6 font-mono text-xs tracking-[0.14em] text-mute uppercase">{bootCopy.label}</p>
        <div className="space-y-2 font-mono text-sm text-mute md:text-base">
          {ui.boot.lines.map((line, i) => (
            <p key={line} className="boot-line flex items-center gap-3" style={{ "--i": i } as React.CSSProperties}>
              <span className={i === last ? "size-2 rounded-full bg-accent-fill ring-1 ring-accent-border" : "size-2 rounded-full bg-line-strong"} />
              <span className={i === last ? "text-accent-text" : "text-ink"}>{line}</span>
              {i < last && <span className="text-ice">{ui.boot.ok}</span>}
            </p>
          ))}
        </div>
        <div className="mt-8 h-px w-full bg-line">
          <div className="boot-bar h-px w-full bg-ice" />
        </div>
        <div className="mt-6 flex items-center justify-between gap-4 font-mono text-xs text-mute">
          <span>{bootCopy.skipHint}</span>
          <button type="button" tabIndex={-1} onClick={finish} className="min-h-11 rounded-full border border-line-strong px-4 text-ink">
            {ui.boot.skip}
          </button>
        </div>
      </div>
    </div>
  );
}
