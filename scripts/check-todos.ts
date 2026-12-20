// Lists every TODO(you) and TODO(measure) in shipped content and exits 1 if any remain.
// Run manually before release: `npm run check:todos`. Not part of `npm test`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOTS = ["src", "public", "data", "evals"];
// types.ts defines the marker type itself, so it is not a gap.
const IGNORE = new Set([join("src", "data", "types.ts")]);
const TEXT = /\.(ts|tsx|js|mjs|mdx|md|css|json|txt|html|svg|py)$/;
const MARKER = /TODO\((you|measure)\)[^"'`\n]*/g;

type Hit = { file: string; line: number; text: string };

function walk(dir: string, out: string[]): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (TEXT.test(name) && !IGNORE.has(p)) out.push(p);
  }
}

const files: string[] = [];
for (const root of ROOTS) walk(root, files);

const hits: Hit[] = [];
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const m of line.matchAll(MARKER)) hits.push({ file: relative(".", file), line: i + 1, text: m[0].trim() });
    });
}

if (hits.length === 0) {
  console.log("check:todos: no TODO(you) or TODO(measure) left.");
  process.exit(0);
}

let current = "";
for (const h of hits) {
  if (h.file !== current) {
    current = h.file;
    console.log(`\n${h.file}`);
  }
  console.log(`  ${String(h.line).padStart(4)}  ${h.text}`);
}
const you = hits.filter((h) => h.text.startsWith("TODO(you)")).length;
console.log(`\ncheck:todos: ${you} TODO(you), ${hits.length - you} TODO(measure). Not release-ready.`);
process.exit(1);
