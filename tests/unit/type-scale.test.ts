import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cn, TYPE_SCALE } from "@/lib/cn";

// UI-2027 §7.5: one type scale, no exceptions. Every size is a token from globals.css @theme
// (or a Tailwind default step), never an arbitrary text-[…] value.
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx|ts|mdx)$/.test(p) ? [p] : [];
  });

describe("type scale", () => {
  it("no arbitrary font size in any component", () => {
    const offenders = files("src").flatMap((f) =>
      readFileSync(f, "utf8")
        .split("\n")
        .flatMap((line, i) => (/\btext-\[(clamp|calc|min|max|\d|var\(--text)/.test(line) ? [`${f}:${i + 1}`] : [])),
    );
    expect(offenders).toEqual([]);
  });

  it("every scale step is defined in globals.css", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    for (const step of TYPE_SCALE) expect(css, step).toContain(`--text-${step}:`);
  });

  it("cn() keeps a scale step and a colour together", () => {
    for (const step of TYPE_SCALE) expect(cn(`text-${step}`, "text-ink").split(" ")).toEqual([`text-${step}`, "text-ink"]);
    expect(cn("text-sm", "text-title")).toBe("text-title"); // two sizes still resolve to the last
  });
});
