// WCAG 2.x contrast for the design tokens. globals.css is the single source of token values:
// this module parses it, so the gate always checks what actually ships.
// No imports and no TS-only runtime syntax: it runs directly under Node (scripts/check-contrast.ts).

export type ThemeName = "light" | "dark";
export type TokenMap = Record<string, string>;

export type PairKind = "text" | "control";
export type Pair = { fg: string; bg: string; kind: PairKind; note?: string };

/** Minimum ratios: 4.5:1 for text (WCAG AA), 3:1 for control borders (WCAG 1.4.11). */
export const MIN_RATIO: Record<PairKind, number> = { text: 4.5, control: 3 };

/** Every gated pair, checked in both themes. */
export const GATED_PAIRS: Pair[] = [
  { fg: "ink", bg: "bg", kind: "text" },
  { fg: "ink", bg: "surface", kind: "text" },
  { fg: "mute", bg: "bg", kind: "text" },
  { fg: "mute", bg: "surface", kind: "text" },
  { fg: "accent-text", bg: "bg", kind: "text" },
  { fg: "accent-text", bg: "surface", kind: "text" },
  { fg: "ice", bg: "bg", kind: "text" },
  { fg: "ice", bg: "surface", kind: "text" },
  { fg: "on-accent", bg: "accent-fill", kind: "text", note: "label on lime button" },
  { fg: "line-strong", bg: "bg", kind: "control" },
  { fg: "line-strong", bg: "surface", kind: "control" },
  { fg: "accent-border", bg: "bg", kind: "control", note: "lime button border" },
  { fg: "accent-border", bg: "surface", kind: "control", note: "lime button border" },
  { fg: "ice", bg: "bg", kind: "control", note: "focus ring" },
];

/** Reported but not gated: decorative or shape-only pairs. */
export const INFO_PAIRS: Pair[] = [
  { fg: "line", bg: "bg", kind: "control", note: "decorative hairline only, never the only cue" },
  { fg: "accent-fill", bg: "bg", kind: "control", note: "button shape only; the border carries contrast" },
];

const HEX = /^#([0-9a-f]{6})$/i;

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const m = HEX.exec(hex.trim());
  if (!m) throw new Error(`Not a 6-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function declarations(block: string): TokenMap {
  const out: TokenMap = {};
  for (const m of block.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-f]{6})\s*;/gi)) out[m[1]] = m[2].toLowerCase();
  return out;
}

function block(css: string, selector: RegExp, name: string): TokenMap {
  const m = selector.exec(css);
  if (!m) throw new Error(`globals.css: could not find the ${name} token block`);
  return declarations(m[1]);
}

/** Parse the light, dark and no-JS fallback token blocks out of globals.css. */
export function parseThemeTokens(css: string): Record<ThemeName, TokenMap> & { fallbackDark: TokenMap } {
  return {
    light: block(css, /:root,\s*\[data-theme="light"\]\s*\{([^}]*)\}/, "light"),
    dark: block(css, /\n\[data-theme="dark"\]\s*\{([^}]*)\}/, "dark"),
    fallbackDark: block(css, /:root:not\(\[data-theme\]\)\s*\{([^}]*)\}/, "no-JS dark fallback"),
  };
}

export type PairResult = Pair & { theme: ThemeName; fgHex: string; bgHex: string; ratio: number; pass: boolean };

export function checkPairs(tokens: Record<ThemeName, TokenMap>, pairs: Pair[] = GATED_PAIRS): PairResult[] {
  const results: PairResult[] = [];
  for (const theme of ["light", "dark"] as const) {
    for (const pair of pairs) {
      const fgHex = tokens[theme][pair.fg];
      const bgHex = tokens[theme][pair.bg];
      if (!fgHex || !bgHex) throw new Error(`${theme}: missing token --${!fgHex ? pair.fg : pair.bg}`);
      const ratio = contrastRatio(fgHex, bgHex);
      results.push({ ...pair, theme, fgHex, bgHex, ratio, pass: ratio >= MIN_RATIO[pair.kind] });
    }
  }
  return results;
}
