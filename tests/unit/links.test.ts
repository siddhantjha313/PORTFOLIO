import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { linkRow, ProjectLinks } from "@/components/projects/ProjectLinks";
import { DemoHeader } from "@/components/playground/DemoHeader";
import { agentSimulator, promptLab, ragExplorer } from "@/data/playground";
import { demoSourceCopy } from "@/data/meta";
import { projects } from "@/data/projects";

// UI-2027 §3.1 and §3.2: a links row on every card, a source line on every demo, never a dead link.
describe("links row", () => {
  it("is Repo · Live demo · Case study, in that order, for every project", () => {
    for (const p of projects) expect(linkRow(p).map((s) => s.key), p.slug).toEqual(["repo", "demo", "case"]);
  });

  it("renders a TODO as a disabled chip and never as an href", () => {
    for (const p of projects) {
      const html = renderToStaticMarkup(createElement(ProjectLinks, { project: p }));
      expect(html, p.slug).not.toMatch(/href="TODO|TODO\(/);
      for (const s of linkRow(p)) {
        if (s.state === "pending") expect(html, `${p.slug} ${s.key}`).toContain(`${s.label} (coming soon)`);
        if (s.state === "link") expect(html, `${p.slug} ${s.key}`).toContain(`href="${s.href}"`);
      }
    }
  });

  it("links a case study only where one exists", () => {
    for (const p of projects) {
      const caseSlot = linkRow(p).find((s) => s.key === "case")!;
      expect(caseSlot.state, p.slug).toBe(p.caseStudy ? "link" : "none");
    }
  });
});

describe("demo source line", () => {
  it.each([ragExplorer, promptLab, agentSimulator].map((d) => [d.title, d] as const))("%s says it is example data and links the eval results", (_, d) => {
    const html = renderToStaticMarkup(createElement(DemoHeader, { id: "x", title: d.title, disclosure: d.disclosure, project: d.project }));
    expect(html).toContain("Simulated");
    expect(html).toContain(demoSourceCopy.note);
    expect(html).toContain('href="#eval-lab"');
    expect(html).not.toMatch(/href="TODO/);
    expect(projects.some((p) => p.slug === d.project)).toBe(true);
  });
});
