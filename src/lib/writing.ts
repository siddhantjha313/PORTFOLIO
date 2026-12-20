import { readFileSync } from "node:fs";
import { join } from "node:path";

const WORDS_PER_MINUTE = 200;

/** Reading time in whole minutes (at least 1) for MDX source: code fences, tags and markup are not read aloud. */
export function readingMinutes(source: string): number {
  const prose = source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^(import|export)\s.*$/gm, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`[\]()|-]/g, " ");
  const words = prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Read at build time only: every writing page is prerendered. */
export function postReadingMinutes(slug: string): number {
  return readingMinutes(readFileSync(join(process.cwd(), "src/content/writing", `${slug}.mdx`), "utf8"));
}

/** "20 Dec 2026", fixed to UTC so the build output does not depend on the machine's timezone. */
export function formatPostDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}
