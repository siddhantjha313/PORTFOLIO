// Theme model shared by the inline head script, ThemeProvider and tests.
// localStorage keeps the user's CHOICE ("light" | "dark" | "system");
// <html data-theme> holds the RESOLVED value ("light" | "dark").

export type ThemeChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_CHOICES: readonly ThemeChoice[] = ["light", "dark", "system"];
export const THEME_STORAGE_KEY = "il-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const BOOT_SESSION_KEY = "il-booted";

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === "light" || value === "dark" || value === "system";
}

export function resolveTheme(choice: ThemeChoice, systemPrefersDark: boolean): ResolvedTheme {
  if (choice === "system") return systemPrefersDark ? "dark" : "light";
  return choice;
}

/**
 * Inline, render-blocking script placed in <head>. It runs before first paint so there is
 * no flash of the wrong theme. Storage access is wrapped in try/catch (blocked storage → System).
 * Without JavaScript, CSS falls back to prefers-color-scheme (see globals.css).
 */
export const themeInitScript = `(function(){var c;try{c=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})}catch(e){}if(c!=="light"&&c!=="dark")c="system";var d=c==="dark"||(c==="system"&&window.matchMedia(${JSON.stringify(
  DARK_QUERY,
)}).matches);document.documentElement.setAttribute("data-theme",d?"dark":"light")})();`;

/**
 * Inline head script for the boot sequence: on the first visit of a session, with motion allowed,
 * on the home page it adds `boot` to <html> before first paint so the status-log sequence starts from the first frame.
 * Without JavaScript the class is never added, so the log shows its final state. It also adds `js`, which
 * gates CSS-only entrances (kinetic headline) so no-JS visitors get static text.
 */
export const bootInitScript = `(function(){document.documentElement.classList.add("js");try{if(location.pathname==="/"&&!sessionStorage.getItem(${JSON.stringify(
  BOOT_SESSION_KEY,
)})&&!window.matchMedia(${JSON.stringify(REDUCED_MOTION_QUERY)}).matches){document.documentElement.classList.add("boot")}}catch(e){}})();`;
