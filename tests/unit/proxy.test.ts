import { describe, expect, it } from "vitest";
import { config } from "@/proxy";
import { caseStudyProjects } from "@/data/projects";

// The matcher is a literal path plus one regex group, so it can be checked as a plain RegExp.
const pattern = new RegExp(`^${config.matcher[0]}$`);

describe("case-study 404 proxy", () => {
  it("does not match any case-study slug", () => {
    for (const p of caseStudyProjects) expect(pattern.test(`/projects/${p.slug}`)).toBe(false);
  });

  it("matches unknown slugs, including near misses", () => {
    expect(pattern.test("/projects/anything")).toBe(true);
    expect(pattern.test("/projects/rag-llm-judge-old")).toBe(true);
    expect(pattern.test("/projects/workboard")).toBe(true);
  });

  it("lists exactly the case-study slugs", () => {
    const listed = /\(\?:([^)]+)\)/.exec(config.matcher[0])![1].split("|").sort();
    expect(listed).toEqual(caseStudyProjects.map((p) => p.slug).sort());
  });
});
