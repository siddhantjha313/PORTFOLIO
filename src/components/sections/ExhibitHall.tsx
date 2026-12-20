import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ExhibitFrame } from "@/components/exhibits/ExhibitFrame";
import { RagJudgeExhibit } from "@/components/exhibits/RagJudgeExhibit";
import { GymTrackerExhibit } from "@/components/exhibits/GymTrackerExhibit";
import { JobAgentsExhibit } from "@/components/exhibits/JobAgentsExhibit";
import { McpWorkflowExhibit } from "@/components/exhibits/McpWorkflowExhibit";
import { ExhibitScroller } from "@/components/exhibits/ExhibitScroller";
import { ExhibitMotion } from "@/components/exhibits/ExhibitMotion";
import { caseStudyCopy, copy, eyebrowFor, pendingLink, ui } from "@/data/meta";
import { featuredProjects, otherProjects } from "@/data/projects";
import type { Project } from "@/data/types";
import { isTodo } from "@/lib/todo";
import { projectAnchor } from "@/lib/anchors";

function figureFor(p: Project) {
  if (!p.exhibit) return null;
  return <ExhibitMotion kind={p.exhibit}>{staticFigure(p)}</ExhibitMotion>;
}

function staticFigure(p: Project) {
  const title = `${ui.labels.illustration}: ${p.title}`;
  switch (p.exhibit) {
    case "rag":
      return <RagJudgeExhibit steps={p.exhibitSteps ?? []} title={title} />;
    case "gym":
      return <GymTrackerExhibit title={title} />;
    case "agents":
      return <JobAgentsExhibit lanes={p.exhibitSteps ?? []} title={title} />;
    case "mcp":
      return <McpWorkflowExhibit title={title} />;
    default:
      return null;
  }
}

export function ExhibitHall() {
  return (
    <section id="exhibits" aria-labelledby="exhibits-title" className="py-24 md:py-32">
      <Section id="exhibits-intro" eyebrow={eyebrowFor("exhibits")} title={copy.exhibits.title} className="py-0 md:py-0" headingId="exhibits-title" as="div">
        <p className="max-w-[60ch] text-lg text-mute">{copy.exhibits.lead}</p>
        {/* Every project in one visible vertical list, so none depends on the horizontal rail. */}
        <nav aria-labelledby="all-projects-title" className="mt-10">
          <h3 id="all-projects-title" className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">
            {copy.exhibits.allProjects}
          </h3>
          <ol className="divide-y divide-line border-y border-line">
            {[...featuredProjects, ...otherProjects].map((p, i) => (
              <li key={p.slug}>
                <a
                  href={`#${projectAnchor(p)}`}
                  className="grid min-h-11 grid-cols-[2rem_1fr] items-baseline gap-x-4 py-2.5 text-ink underline-offset-4 hover:underline md:grid-cols-[2rem_17rem_1fr]"
                >
                  <span className="font-mono text-xs text-accent-text tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-medium">{p.title}</span>
                  <span className="hidden text-sm text-mute md:block">{p.tagline}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </Section>

      <div className="mt-12">
        <ExhibitScroller>
          {featuredProjects.map((p, i) => (
            <ExhibitFrame key={p.slug} project={p} index={i} figure={figureFor(p)} />
          ))}
        </ExhibitScroller>
      </div>

      <div className="mx-auto mt-20 max-w-[1200px] px-5 md:px-8">
        <h3 className="mb-4 font-mono text-xs tracking-[0.14em] text-mute uppercase">{copy.exhibits.alsoBuilt}</h3>
        <ul className="divide-y divide-line border-y border-line">
          {otherProjects.map((p) => (
            <li key={p.slug} id={projectAnchor(p)} tabIndex={-1} className="grid gap-3 py-5 md:grid-cols-12 md:items-center">
              <p className="font-display text-lg font-semibold tracking-tight text-ink md:col-span-3">{p.title}</p>
              <p className="text-mute md:col-span-5">{p.tagline}</p>
              <div className="flex flex-wrap gap-2 md:col-span-4 md:justify-end">
                {p.caseStudy && (
                  <Button href={`/projects/${p.slug}`} className="min-h-11 px-4 text-sm">
                    {caseStudyCopy.open}
                  </Button>
                )}
                {p.links.map((l) =>
                  isTodo(l.href) ? (
                    <Button key={l.label} disabled className="min-h-11 px-4 text-sm">
                      {pendingLink(l.label)}
                    </Button>
                  ) : (
                    <Button key={l.label} href={l.href} external className="min-h-11 px-4 text-sm">
                      {l.label}
                    </Button>
                  ),
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
