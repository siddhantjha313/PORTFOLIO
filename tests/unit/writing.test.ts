import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { postBodies } from "@/content/writing";
import { latestPost, posts, sortedPosts } from "@/data/writing";
import { formatPostDate, readingMinutes } from "@/lib/writing";
import sitemap from "@/app/sitemap";

describe("writing (UI-2027 §8)", () => {
  it("every post has a body, an MDX file, a real date and a summary", () => {
    for (const p of posts) {
      expect(postBodies[p.slug], p.slug).toBeTypeOf("function");
      expect(existsSync(join(process.cwd(), "src/content/writing", `${p.slug}.mdx`)), p.slug).toBe(true);
      expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.title.trim()).not.toBe("");
      expect(p.summary.trim()).not.toBe("");
      expect(`${p.title}${p.summary}`).not.toMatch(/TODO/);
    }
  });

  it("no body without a listed post", () => {
    expect(Object.keys(postBodies).sort()).toEqual(posts.map((p) => p.slug).sort());
  });

  it("is in the sitemap only once a post exists", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/writing"))).toBe(posts.length > 0);
  });

  it("orders newest first and links the newest from the hero", () => {
    const sorted = sortedPosts();
    for (let i = 1; i < sorted.length; i++) expect(sorted[i - 1].date >= sorted[i].date).toBe(true);
    expect(latestPost()).toEqual(sorted[0]);
  });

  it("reading time counts prose only, at least one minute", () => {
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes("word ".repeat(400))).toBe(2);
    expect(readingMinutes("```\n" + "code ".repeat(1000) + "\n```\nshort")).toBe(1);
    expect(readingMinutes('import X from "./x";\n<Figure />\nOne two three.')).toBe(1);
  });

  it("formats dates without depending on the timezone", () => {
    expect(formatPostDate("2026-12-20")).toBe("20 Dec 2026");
  });
});
