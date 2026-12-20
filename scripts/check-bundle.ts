// npm run check:bundle — the JS budget gate (UI-2027 §5): first-load JavaScript for "/" must stay at or
// under 200 KB gzipped. Reads the prerendered page from the last `npm run build` (no server needed),
// takes every <script src> in it, and gzips each file from .next/static. `noModule` scripts (the legacy
// polyfill) are listed but not counted: modern browsers never download them. Lazy islands loaded after
// hydration (GSAP, ScrollTrigger, Motion features) are not in the HTML, so they are not counted either.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const BUDGET_KB = 200;
const root = process.cwd();
const page = join(root, ".next/server/app/index.html");
if (!existsSync(page)) {
  console.error("check:bundle: .next/server/app/index.html not found. Run `npm run build` first.");
  process.exit(2);
}
const html = readFileSync(page, "utf8");

type Row = { file: string; raw: number; gz: number; noModule: boolean };
const rows: Row[] = [];
const seen = new Set<string>();
for (const m of html.matchAll(/<script\b([^>]*)\bsrc="([^"]+)"([^>]*)>/g)) {
  const src = m[2];
  if (seen.has(src)) continue;
  seen.add(src);
  const attrs = `${m[1]} ${m[3]}`;
  const path = src.replace(/^\/_next\/static\//, "").split("?")[0];
  const file = join(root, ".next/static", decodeURIComponent(path));
  if (!existsSync(file)) {
    console.error(`check:bundle: ${src} is in the HTML but not in .next/static.`);
    process.exit(2);
  }
  const buf = readFileSync(file);
  rows.push({ file: path, raw: buf.length, gz: gzipSync(buf, { level: 9 }).length, noModule: /\bnomodule\b/i.test(attrs) });
}

const kb = (n: number) => (n / 1024).toFixed(1);
rows.sort((a, b) => b.gz - a.gz);
for (const r of rows) {
  console.log(`${kb(r.gz).padStart(7)} KB gz ${kb(r.raw).padStart(8)} KB raw  ${r.file}${r.noModule ? "  (noModule, not counted)" : ""}`);
}
const counted = rows.filter((r) => !r.noModule);
const total = counted.reduce((n, r) => n + r.gz, 0);
console.log(`\nFirst-load JS for "/": ${kb(total)} KB gzipped in ${counted.length} scripts (budget ${BUDGET_KB} KB).`);
if (total > BUDGET_KB * 1024) {
  console.error(`check:bundle: over budget by ${kb(total - BUDGET_KB * 1024)} KB.`);
  process.exit(1);
}
