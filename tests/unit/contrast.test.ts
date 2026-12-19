import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkPairs, contrastRatio, parseThemeTokens } from "@/lib/contrast";

const tokens = parseThemeTokens(readFileSync("src/app/globals.css", "utf8"));

describe("contrast math", () => {
  it("matches WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
  });

  it("reproduces the blueprint's measured ratios (Part 3)", () => {
    const r = (fg: string, bg: string, t: "light" | "dark") => +contrastRatio(tokens[t][fg], tokens[t][bg]).toFixed(2);
    expect(r("ink", "bg", "dark")).toBe(16.16);
    expect(r("ink", "bg", "light")).toBe(16.04);
    expect(r("mute", "bg", "light")).toBe(5.6);
    expect(r("ice", "bg", "light")).toBe(4.87);
    expect(r("on-accent", "accent-fill", "light")).toBe(15.37);
    expect(r("line-strong", "surface", "dark")).toBe(3.66);
  });
});

describe("design tokens", () => {
  it("passes every gated pair in both themes (4.5:1 text, 3:1 control borders)", () => {
    const failures = checkPairs(tokens).filter((r) => !r.pass);
    expect(failures.map((f) => `${f.theme}: ${f.fg} on ${f.bg} = ${f.ratio.toFixed(2)}`)).toEqual([]);
  });

  it("actually fails a pair below the threshold", () => {
    const weak = { light: { ...tokens.light, mute: "#a0a0a0" }, dark: tokens.dark };
    const failing = checkPairs(weak).filter((r) => !r.pass).map((r) => `${r.theme}:${r.fg}/${r.bg}`);
    expect(failing).toEqual(["light:mute/bg", "light:mute/surface"]);
  });

  it("keeps the no-JS dark fallback identical to [data-theme=dark]", () => {
    expect(tokens.fallbackDark).toEqual(tokens.dark);
  });

  it("uses the blueprint values exactly", () => {
    expect(tokens.dark).toMatchObject({
      bg: "#0e1015", surface: "#171a22", line: "#262b36", "line-strong": "#6b7385",
      ink: "#f1ece2", mute: "#9aa0ad", "accent-fill": "#c8ff3e", "accent-text": "#c8ff3e", ice: "#7fd4ff",
    });
    expect(tokens.light).toMatchObject({
      bg: "#f4f1ea", surface: "#fbf9f4", line: "#d9d4c7", "line-strong": "#7c7769",
      ink: "#14161b", mute: "#5a606c", "accent-fill": "#c8ff3e", "accent-text": "#3f6b00", ice: "#0b6fa4",
    });
  });

  it("never defines the retired --lime token", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).not.toMatch(/--lime\b/);
  });
});
