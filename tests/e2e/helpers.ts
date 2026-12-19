import type { Page } from "@playwright/test";

export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Skip the once-per-session intro and pin the theme choice before any page script runs. */
export async function prepare(page: Page, theme?: Theme) {
  await page.addInitScript((t) => {
    try {
      sessionStorage.setItem("il-booted", "1");
      if (t) localStorage.setItem("il-theme", t);
    } catch {}
  }, theme);
}

/** Collect console errors and uncaught exceptions for the whole test. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

/** Scroll through the whole page so reveal-on-scroll and scrubbed diagrams reach their final state. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await page.waitForTimeout(800);
}

export const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
