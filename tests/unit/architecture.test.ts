import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArchitectureDiagram } from "@/components/viz/ArchitectureDiagram";
import { featuredProjects } from "@/data/projects";

// UI-2027 §2.2: a real inline-SVG diagram per flagship, on theme tokens, with a text alternative.
describe.each(featuredProjects.map((p) => [p.slug, p] as const))("architecture diagram: %s", (slug, p) => {
  const html = renderToStaticMarkup(createElement(ArchitectureDiagram, { slug }));
  const nodes = p.architecture!.nodes;
  const svgs = [...html.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/g)].map((m) => m[0]);

  it("draws one inline SVG per layout (phone and wide), each with one box per stage", () => {
    expect(svgs).toHaveLength(2);
    for (const svg of svgs) {
      expect(svg).toMatch(/aria-hidden="true"/);
      expect(svg.match(/<rect\b/g)?.length).toBe(nodes.length);
      for (const n of nodes) expect(svg).toContain(`>${n.label}</text>`);
    }
  });

  it("uses theme tokens only: no hard-coded colours", () => {
    for (const svg of svgs) expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });

  it("gives a text alternative: the summary and a numbered list with every stage and fact", () => {
    expect(html).toContain(p.architecture!.summary.replace(/'/g, "&#x27;"));
    const list = html.slice(html.lastIndexOf("<ol"));
    nodes.forEach((n, i) => {
      expect(list).toContain(`>${String(i + 1).padStart(2, "0")}</span>`);
      expect(list).toContain(n.label);
      for (const f of n.facts) expect(list).toContain(f.replace(/'/g, "&#x27;"));
    });
  });

  it("dashes unconfirmed stages and never shows a TODO marker", () => {
    expect(html).not.toMatch(/TODO\(/);
    const dashed = svgs[0].match(/stroke-dasharray="4 4"/g)?.length ?? 0;
    expect(dashed).toBe(nodes.filter((n) => n.unconfirmed).length);
  });
});
