// Theme model shared by the inline head script, ThemeProvider and tests.
// localStorage keeps the user's CHOICE ("light" | "dark" | "system");
// <html data-theme> holds the RESOLVED value ("light" | "dark").

export type ThemeChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_CHOICES: readonly ThemeChoice[] = ["light", "dark", "system"];
export const THEME_STORAGE_KEY = "il-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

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
 * Inline head script: adds `js` to <html> before first paint. CSS that needs JavaScript (for example the
 * pinned Exhibit Hall's track styles) is gated on it, so visitors without JavaScript get the static page.
 */
export const jsInitScript = `document.documentElement.classList.add("js");`;
