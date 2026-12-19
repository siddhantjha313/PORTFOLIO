"use client";

import { useSyncExternalStore } from "react";

// "Pause animations" (WCAG 2.2.2): one switch for every self-running loop (neural field, exhibit
// graphics, Eval Lab signal). Scroll-driven motion is user-controlled and is not affected.
// Persisted in localStorage; works in memory when storage is blocked.
const KEY = "il-motion";
let paused: boolean | null = null;
const listeners = new Set<() => void>();

export function isMotionPaused(): boolean {
  if (paused === null) {
    try {
      paused = localStorage.getItem(KEY) === "paused";
    } catch {
      paused = false;
    }
  }
  return paused;
}

export function setMotionPaused(next: boolean) {
  paused = next;
  try {
    if (next) localStorage.setItem(KEY, "paused");
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: keep the choice for this visit */
  }
  for (const l of listeners) l();
}

export function subscribeMotionPaused(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMotionPaused(): boolean {
  return useSyncExternalStore(subscribeMotionPaused, isMotionPaused, () => false);
}
