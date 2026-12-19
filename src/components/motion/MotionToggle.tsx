"use client";

import { useSyncExternalStore } from "react";
import { motionCopy } from "@/data/meta";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { setMotionPaused, useMotionPaused } from "@/lib/motion-pause";
import { cn } from "@/lib/cn";

const noop = () => () => {};

/**
 * Pause/play for the looping animations (WCAG 2.2.2). Without JS it is present but invisible (it reserves its
 * space so hydration causes no layout shift, and is not focusable). Under reduced motion nothing loops, so it
 * is not rendered. Icon-only below sm, with the same accessible name.
 */
export function MotionToggle() {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const reduced = useReducedMotion();
  const paused = useMotionPaused();
  if (mounted && reduced) return null;

  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setMotionPaused(!paused)}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line-strong font-mono text-xs text-mute transition-colors hover:text-ink sm:px-4",
        !mounted && "invisible",
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="currentColor">
        {paused ? <path d="M3 1.8v8.4L10 6z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
      </svg>
      <span className="sr-only sm:not-sr-only">{motionCopy.pause}</span>
    </button>
  );
}
