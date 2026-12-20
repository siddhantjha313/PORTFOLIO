// npm run check:links: fetch every external URL the site shows and fail on any that does not resolve
// (UI-2027 §3.3). Scans src/data and src/content (the only places content and links live). TODO markers
// are skipped: they render as disabled "coming soon" chips, never as links.
//
// Runs before every `npm run build` (the `prebuild` script), locally, in CI and on Vercel, so a dead link
// fails the build. Transient errors are retried (see check()).
// Hosts that refuse automated requests are listed in NOT_CHECKABLE and reported, not failed.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOTS = ["src/data", "src/content"];
const URL_RE = /https?:\/\/[^\s"'`)<>\]]+/g;
const TIMEOUT_MS = 10_000;
/** LinkedIn answers bots with status 999; it cannot be verified automatically, so it is reported. */
const NOT_CHECKABLE = [/(^|\.)linkedin\.com$/];

function walk(dir: string, out: string[]): void {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|mdx|md)$/.test(name)) out.push(p);
  }
}

const found = new Map<string, string[]>();
const files: string[] = [];
for (const root of ROOTS) walk(root, files);
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return; // code comments are not shown on the site
      if (/TODO\((you|measure)\)/.test(line) && !/https?:\/\//.test(line.split("TODO(")[0])) return;
      for (const m of line.matchAll(URL_RE)) {
        const url = m[0].replace(/[.,;:]+$/, "");
        if (/localhost|\$\{/.test(url)) continue;
        const where = `${relative(".", file)}:${i + 1}`;
        found.set(url, [...(found.get(url) ?? []), where]);
      }
    });
}

async function check(url: string): Promise<{ ok: boolean; status: number | string }> {
  const attempt = async (method: "HEAD" | "GET") => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(url, { method, redirect: "follow", signal: ctrl.signal, headers: { "user-agent": "link-check (portfolio CI)" } });
      return r.status;
    } finally {
      clearTimeout(t);
    }
  };
  // A dead link fails at once; a transient failure (network error, timeout, 429, 5xx) is retried twice,
  // so a blip cannot fail the build but a link that stays down does.
  let last: { ok: boolean; status: number | string } = { ok: false, status: "error" };
  for (let i = 0; i < 3; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, 1000 * i));
    try {
      let status = await attempt("HEAD");
      if (status >= 400) status = await attempt("GET"); // some hosts reject HEAD
      last = { ok: status >= 200 && status < 300, status };
      if (last.ok || (status < 500 && status !== 429)) return last;
    } catch (e) {
      last = { ok: false, status: e instanceof Error ? e.name : "error" };
    }
  }
  return last;
}

const urls = [...found.keys()].sort();
let failed = 0;
let skipped = 0;
for (const url of urls) {
  const host = new URL(url).hostname;
  if (NOT_CHECKABLE.some((re) => re.test(host))) {
    skipped++;
    console.log(`  SKIP  ${url}  (host refuses automated checks; verify by hand)  ${found.get(url)!.join(", ")}`);
    continue;
  }
  const r = await check(url);
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? "OK  " : "FAIL"}  ${String(r.status).padEnd(5)} ${url}  ${found.get(url)!.join(", ")}`);
}
console.log(`\ncheck:links: ${urls.length} URLs, ${urls.length - failed - skipped} OK, ${failed} failed, ${skipped} not checkable.`);
process.exit(failed ? 1 : 0);
