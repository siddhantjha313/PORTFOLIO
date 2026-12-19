"use client";

import { useEffect } from "react";
import { ui } from "@/data/meta";
import { BOOT_SESSION_KEY } from "@/lib/theme";

function finish() {
  document.documentElement.classList.remove("boot");
}

/**
 * Boot sequence, played inside the hero's status log: the lines come in one by one with a progress hairline,
 * once per session, only when the head script set `html.boot` (JS on, motion allowed, home page).
 * It never covers the page, so content and LCP are not delayed. Any key, click or wheel finishes it at once.
 * Without JS or under reduced motion the log simply shows its final state.
 */
export function Boot() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("boot")) return;
    try {
      sessionStorage.setItem(BOOT_SESSION_KEY, "1");
    } catch {
      /* storage blocked: the sequence may replay next load, which is harmless */
    }
    const onAnimEnd = (e: AnimationEvent) => {
      if (e.animationName === "boot-bar") finish();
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
    <div aria-hidden="true" className="font-mono text-xs text-mute">
      <div className="space-y-1">
        {ui.boot.lines.map((line, i) => (
          <p key={line} className="boot-line flex items-center gap-2" style={{ "--i": i } as React.CSSProperties}>
            <span
              className={
                i === last ? "size-1.5 rounded-full bg-accent-fill ring-1 ring-accent-border" : "size-1.5 rounded-full bg-line-strong"
              }
            />
            <span className={i === last ? "text-accent-text" : undefined}>{line}</span>
            {i < last && <span className="text-ice">{ui.boot.ok}</span>}
          </p>
        ))}
      </div>
      {/* Progress hairline: only drawn while the sequence plays. Fixed height, so no layout shift. */}
      <div className="mt-2 h-px w-full">
        <div className="boot-bar h-px w-full bg-ice" />
      </div>
    </div>
  );
}
