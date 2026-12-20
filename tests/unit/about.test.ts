import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { About } from "@/components/sections/About";
import { statLabels } from "@/data/meta";
import { featuredProjects, projects } from "@/data/projects";
import { journey } from "@/data/journey";

// UI-2027 §4.2: the HTML (what no-JS readers, crawlers and screen readers get) holds the real counts,
// never a 0 waiting for an animation.
describe("About stats", () => {
  const html = renderToStaticMarkup(createElement(About));
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  const expected: [string, number][] = [
    [statLabels.projects, projects.length],
    [statLabels.featured, featuredProjects.length],
    [statLabels.certifications, journey.filter((j) => j.kind === "certification").length],
  ];

  it.each(expected)("renders the real count for %s", (label, count) => {
    expect(count).toBeGreaterThan(0);
    // Each stat is <dt>label</dt><dd>value</dd>.
    expect(text).toContain(`${label} ${count}`);
  });

  it("never renders a 0 counter", () => {
    for (const [label] of expected) expect(text).not.toContain(`${label} 0 `);
  });
});
