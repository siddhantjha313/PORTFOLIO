// Computes WCAG contrast for every gated token pair in both themes, straight from globals.css.
// Fails (exit 1) below 4.5:1 for text or 3:1 for control borders. `npm run check:contrast`.
import { readFileSync } from "node:fs";
import { checkPairs, INFO_PAIRS, MIN_RATIO, parseThemeTokens } from "../src/lib/contrast.ts";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const tokens = parseThemeTokens(css);

const rows = checkPairs(tokens);
const info = checkPairs(tokens, INFO_PAIRS);

const fmt = (r: (typeof rows)[number], gated: boolean) =>
  [
    r.theme.padEnd(6),
    `${r.fg} on ${r.bg}`.padEnd(30),
    `${r.fgHex} / ${r.bgHex}`.padEnd(18),
    r.ratio.toFixed(2).padStart(6),
    gated ? `>= ${MIN_RATIO[r.kind]}`.padEnd(7) : "info   ",
    gated ? (r.pass ? "PASS" : "FAIL") : "    ",
    r.note ? ` (${r.note})` : "",
  ].join("  ");

console.log("Gated pairs (text 4.5:1, control borders 3:1)");
for (const r of rows) console.log(fmt(r, true));
console.log("\nNot gated");
for (const r of info) console.log(fmt(r, false));

let failed = rows.filter((r) => !r.pass).length;

const drift = Object.keys(tokens.dark).filter((k) => tokens.dark[k] !== tokens.fallbackDark[k]);
if (drift.length) {
  console.log(`\nNo-JS dark fallback differs from [data-theme="dark"]: ${drift.join(", ")}`);
  failed += drift.length;
}

if (failed) {
  console.log(`\ncheck:contrast: ${failed} failure(s).`);
  process.exit(1);
}
console.log(`\ncheck:contrast: all ${rows.length} gated pairs pass in both themes.`);
