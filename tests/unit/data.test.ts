import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { caseStudyProjects, featuredProjects, otherProjects, projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import { journey } from "@/data/journey";
import { caseStudyCopy, exhibitCopy, sections } from "@/data/meta";
import type { Link } from "@/data/types";

const TODO = /TODO\(you\)/;
const isRealUrl = (href: string) => /^https:\/\/\S+$/.test(href) || /^mailto:\S+@\S+$/.test(href);

/** All text of src/data and src/content, for honesty scans. */
function contentFiles(): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (/\.(ts|tsx|mdx|md|json)$/.test(entry.name)) out.push({ path: p, text: readFileSync(p, "utf8") });
    }
  };
  walk("src/data");
  walk("src/content");
  return out;
}

const allLinks: { owner: string; link: Link }[] = [
  ...projects.flatMap((p) => p.links.map((link) => ({ owner: p.slug, link }))),
  ...projects.map((p) => ({ owner: p.slug, link: { label: "Repo", href: p.repo } })),
  ...projects.flatMap((p) => (p.demo === null ? [] : [{ owner: p.slug, link: { label: "Live demo", href: p.demo } }])),
  ...profile.links.map((link) => ({ owner: "profile", link })),
];

describe("projects", () => {
  it("has three flagships in UI-2027 order: RAG, job agents, gym tracker", () => {
    expect(featuredProjects.map((p) => p.slug)).toEqual(["rag-llm-judge", "job-agents", "ai-gym-tracker"]);
    expect(featuredProjects.map((p) => p.exhibit)).toEqual(["rag", "agents", "gym"]);
  });

  it("lists the flagships in the hero in the same order, then the other builds", () => {
    expect(profile.proofPoints.map((p) => p.slug)).toEqual(featuredProjects.map((p) => p.slug));
    for (const o of profile.otherBuilds) expect(otherProjects.some((p) => p.slug === o.slug), o.slug).toBe(true);
  });

  it("gives every flagship an architecture and a trade-off, with facts that are never TODOs", () => {
    for (const p of featuredProjects) {
      expect(p.architecture, p.slug).toBeDefined();
      expect(p.tradeoffs?.length, p.slug).toBeGreaterThan(0);
      expect(p.architecture!.summary, p.slug).not.toMatch(TODO);
      for (const n of p.architecture!.nodes) {
        for (const f of n.facts) expect(f, `${p.slug}: ${n.label}`).not.toMatch(TODO);
        if (n.todo) expect(n.todo, `${p.slug}: ${n.label}`).toMatch(TODO);
        // A stage with nothing confirmed must say what is missing.
        if (n.facts.length === 0) expect(n.todo, `${p.slug}: ${n.label}`).toBeDefined();
      }
      for (const t of p.tradeoffs!) expect(t.topic, p.slug).not.toMatch(TODO);
    }
  });

  it("has an MDX case study for every caseStudy project, with the UI-2027 section order", () => {
    const order = ["Problem", "Approach", "Architecture", "Evaluation", "Results", "What broke", "Trade-offs", "What I would change next"];
    expect(caseStudyCopy.sections).toEqual(order);
    for (const p of caseStudyProjects) {
      const mdx = readFileSync(`src/content/projects/${p.slug}.mdx`, "utf8");
      const headings = [...mdx.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
      expect(headings, p.slug).toEqual(order);
    }
    for (const p of featuredProjects) expect(p.caseStudy, p.slug).toBe(true);
  });

  it("shows the job agents' human approval as a confirmed step between scoring and tailoring (owner, 2026-12-20)", () => {
    const p = projects.find((x) => x.slug === "job-agents")!;
    const labels = p.architecture!.nodes.map((n) => n.label);
    const approve = p.architecture!.nodes.find((n) => n.human)!;
    expect(approve, "human stage").toBeDefined();
    expect(approve.unconfirmed, "approval is confirmed").toBeFalsy();
    expect(labels.indexOf(approve.label)).toBe(labels.indexOf("Score roles") + 1);
    expect(labels.indexOf("Tailor CV")).toBe(labels.indexOf(approve.label) + 1);
    // The exhibit draws the same order, and its owner headers cover every lane exactly once.
    expect(p.exhibitSteps).toEqual(["Find", "Score", "Approve", "Tailor", "Submit"]);
    expect(exhibitCopy.agents.groups.reduce((s, g) => s + g.lanes, 0)).toBe(p.exhibitSteps!.length);
  });

  it("never claims compliance with Indeed's terms (owner decision 2026-12-20: not stated)", () => {
    for (const f of contentFiles()) {
      const prose = f.text.replace(/^\s*(\/\/|\*|\{\/\*).*$/gm, ""); // code comments may explain the decision
      expect(prose, f.path).not.toMatch(/\b(terms of (service|use)|site terms|ToS)\b|\bterms\b[^.]*\b(respected|complian\w*|comply)/i);
    }
  });

  it("has unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every featured project a TODO-free summary", () => {
    for (const p of featuredProjects) {
      expect(p.title.trim(), p.slug).not.toBe("");
      expect(p.tagline.trim(), p.slug).not.toBe("");
      expect(p.tagline, p.slug).not.toMatch(TODO);
      expect(p.highlights.length, p.slug).toBeGreaterThanOrEqual(2);
      for (const h of p.highlights) expect(h, p.slug).not.toMatch(TODO);
    }
  });

  it("has no empty link: every href is a real URL or an explicit TODO(you)", () => {
    for (const { owner, link } of allLinks) {
      expect(link.label.trim(), owner).not.toBe("");
      expect(link.href.trim(), `${owner}: ${link.label}`).not.toBe("");
      const ok = TODO.test(link.href) || isRealUrl(link.href);
      expect(ok, `${owner}: "${link.label}" -> "${link.href}"`).toBe(true);
    }
  });

  it("shows no number for an unconfirmed metric, and every measured metric says how it was measured", () => {
    for (const p of projects) {
      for (const m of p.proof ?? []) {
        if (m.status === "todo") {
          expect(m.todo, p.slug).toMatch(TODO);
          expect("value" in m, p.slug).toBe(false);
        } else {
          expect(m.source.trim(), p.slug).not.toBe("");
          expect(m.source, p.slug).not.toMatch(TODO);
        }
      }
    }
  });

  // unskip before release
  it.skip("release gate: featured projects have no TODO(you) links", () => {
    for (const p of featuredProjects) {
      for (const l of p.links) expect(l.href, `${p.slug}: ${l.label}`).not.toMatch(TODO);
      expect(p.repo, `${p.slug}: repo`).not.toMatch(TODO);
      if (p.demo !== null) expect(p.demo, `${p.slug}: live demo`).not.toMatch(TODO);
    }
  });
});

describe("skills", () => {
  const slugs = new Set(projects.map((p) => p.slug));
  const all = skillGroups.flatMap((g) => g.skills);

  it("only points at projects that exist", () => {
    for (const s of all) for (const used of s.usedIn) expect(slugs.has(used), `${s.name} -> ${used}`).toBe(true);
  });

  it("keeps blueprint 'exploring' skills at exploring with no project behind them", () => {
    const exploring = ["Cloud (AWS or similar)", "Kubernetes", "LoRA fine-tuning", "Reranking", "Observability", "LangGraph"];
    for (const name of exploring) {
      const s = all.find((x) => x.name === name);
      expect(s, name).toBeDefined();
      expect(s?.level, name).toBe("exploring");
      expect(s?.usedIn, name).toEqual([]);
    }
  });

  it("backs every hands-on or building skill with at least one project", () => {
    for (const s of all) if (s.level !== "exploring") expect(s.usedIn.length, s.name).toBeGreaterThan(0);
  });
});

describe("journey and meta", () => {
  it("has education, the internship and both certifications", () => {
    expect(journey.map((j) => j.kind).sort()).toEqual(["certification", "certification", "education", "experience"]);
  });

  it("has unique section ids", () => {
    const ids = sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("honesty guards", () => {
  const files = contentFiles();

  it("contains no phone number (decision: email, GitHub and LinkedIn only)", () => {
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/\+91|\b\d{5}\s?\d{5}\b/);
    }
  });

  // The PDF quotes a kappa and an accuracy figure; neither may appear until the user confirms them.
  // When a value is confirmed, it moves into a "measured" metric and this guard is updated.
  it("does not display the PDF's unconfirmed figures", () => {
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/0\.78|92\s?%/);
    }
  });
});
