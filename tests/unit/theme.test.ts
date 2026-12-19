import { describe, expect, it } from "vitest";
import { THEME_STORAGE_KEY, isThemeChoice, resolveTheme, themeInitScript } from "@/lib/theme";

/** Runs the inline head script against a fake browser and returns the data-theme it sets. */
function runInitScript(opts: { stored?: string | null; storageThrows?: boolean; systemDark: boolean }): string | null {
  const attrs: Record<string, string> = {};
  const localStorage = {
    getItem(key: string) {
      if (opts.storageThrows) throw new Error("SecurityError");
      return key === THEME_STORAGE_KEY ? (opts.stored ?? null) : null;
    },
  };
  const window = { matchMedia: () => ({ matches: opts.systemDark }) };
  const document = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
  new Function("localStorage", "window", "document", themeInitScript)(localStorage, window, document);
  return attrs["data-theme"] ?? null;
}

describe("theme model", () => {
  it("resolves System from the OS and keeps explicit choices", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("only accepts the three choices", () => {
    expect(["light", "dark", "system"].every(isThemeChoice)).toBe(true);
    expect(isThemeChoice("auto")).toBe(false);
    expect(isThemeChoice(null)).toBe(false);
  });
});

describe("inline no-flash script", () => {
  it("defaults to System and follows the OS", () => {
    expect(runInitScript({ stored: null, systemDark: true })).toBe("dark");
    expect(runInitScript({ stored: null, systemDark: false })).toBe("light");
  });

  it("applies a stored explicit choice over the OS", () => {
    expect(runInitScript({ stored: "light", systemDark: true })).toBe("light");
    expect(runInitScript({ stored: "dark", systemDark: false })).toBe("dark");
  });

  it("treats junk in storage as System", () => {
    expect(runInitScript({ stored: "purple", systemDark: true })).toBe("dark");
  });

  it("still sets a theme when storage is blocked", () => {
    expect(runInitScript({ storageThrows: true, systemDark: false })).toBe("light");
  });

  it("only ever writes a resolved value", () => {
    expect(runInitScript({ stored: "system", systemDark: true })).toBe("dark");
  });
});
