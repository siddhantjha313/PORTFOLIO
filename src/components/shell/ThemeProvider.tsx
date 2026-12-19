"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  DARK_QUERY,
  REDUCED_MOTION_QUERY,
  THEME_CHOICES,
  THEME_STORAGE_KEY,
  isThemeChoice,
  resolveTheme,
  type ResolvedTheme,
  type ThemeChoice,
} from "@/lib/theme";

/* ---------- tiny external store: choice in localStorage, resolved value on <html> ---------- */

let choice: ThemeChoice | null = null;
const listeners = new Set<() => void>();

function readStoredChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeChoice(v) ? v : "system";
  } catch {
    return "system"; // storage blocked: the site still works, following the system
  }
}

function currentChoice(): ThemeChoice {
  if (choice === null) choice = readStoredChoice();
  return choice;
}

const systemPrefersDark = () => window.matchMedia(DARK_QUERY).matches;

function applyResolved(): ResolvedTheme {
  const resolved = resolveTheme(currentChoice(), systemPrefersDark());
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  // Browser UI colour follows the chosen theme, not only the OS setting.
  const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
  if (bg) document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", bg));
  return resolved;
}

function emit() {
  for (const l of listeners) l();
}

function onSystemChange() {
  if (currentChoice() === "system") {
    applyResolved();
    emit();
  }
}

function onStorage(e: StorageEvent) {
  if (e.key !== THEME_STORAGE_KEY) return;
  choice = readStoredChoice();
  applyResolved();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.matchMedia(DARK_QUERY).addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.matchMedia(DARK_QUERY).removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    }
  };
}

const getSnapshot = () => `${currentChoice()}|${document.documentElement.getAttribute("data-theme") ?? "light"}`;
// The server cannot know the visitor's choice; hydration starts from the default and then syncs.
const getServerSnapshot = () => "system|light";

function commit(next: ThemeChoice) {
  choice = next;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    /* storage blocked: keep the choice in memory for this visit */
  }
  applyResolved();
  emit();
}

/** Change theme. With an origin point, the switch is a circular reveal from that point. */
function setThemeChoice(next: ThemeChoice, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const before = root.getAttribute("data-theme");
  const after = resolveTheme(next, systemPrefersDark());
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  const canTransition = typeof document.startViewTransition === "function";

  if (!origin || before === after || reduced || !canTransition) {
    commit(next); // instant: reduced motion, no API support, or nothing visible changes
    return;
  }

  root.classList.add("theme-transition");
  const transition = document.startViewTransition(() => {
    flushSync(() => commit(next));
  });
  transition.ready
    .then(() => {
      const { x, y } = origin;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 560, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  transition.finished.finally(() => root.classList.remove("theme-transition"));
}

/* ---------- React API ---------- */

type ThemeContextValue = {
  choice: ThemeChoice;
  resolved: ResolvedTheme;
  setChoice: (next: ThemeChoice, origin?: { x: number; y: number }) => void;
  /** Light → Dark → System → Light. Used by the "Toggle theme" palette command. */
  cycle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [c, r] = snapshot.split("|") as [ThemeChoice, ResolvedTheme];

  const cycle = useCallback(() => {
    const i = THEME_CHOICES.indexOf(currentChoice());
    setThemeChoice(THEME_CHOICES[(i + 1) % THEME_CHOICES.length]);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ choice: c, resolved: r, setChoice: setThemeChoice, cycle }),
    [c, r, cycle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
