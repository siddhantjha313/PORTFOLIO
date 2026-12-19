import { describe, expect, it } from "vitest";
import { config } from "@/proxy";
import { featuredProjects } from "@/data/projects";

// The matcher is a literal path plus one regex group, so it can be checked as a plain RegExp.
const pattern = new RegExp(`^${config.matcher[0]}$`);

describe("case-study 404 proxy", () => {
  it("does not match any featured project slug", () => {
    for (const p of featuredProjects) expect(pattern.test(`/projects/${p.slug}`)).toBe(false);
  });

  it("matches unknown slugs, including near misses", () => {
    expect(pattern.test("/projects/anything")).toBe(true);
    expect(pattern.test("/projects/rag-llm-judge-old")).toBe(true);
    expect(pattern.test("/projects/workboard")).toBe(true);
  });

  it("lists exactly the featured slugs", () => {
    const listed = /\(\?:([^)]+)\)/.exec(config.matcher[0])![1].split("|").sort();
    expect(listed).toEqual(featuredProjects.map((p) => p.slug).sort());
  });
});
