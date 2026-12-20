import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { caseStudyCopy, copy, exhibitCopy, pendingLink } from "@/data/meta";
import type { Project } from "@/data/types";
import { isTodo } from "@/lib/todo";
import { projectAnchor } from "@/lib/anchors";

/** Shared exhibit layout: number, title, tagline, links (above the fold), highlights, stack, proof, graphic. */
export function ExhibitFrame({ project, index, figure }: { project: Project; index: number; figure: ReactNode }) {
  const id = `exhibit-${project.slug}`;
  return (
    <article
      id={projectAnchor(project)}
      tabIndex={-1}
      data-exhibit-panel=""
      aria-labelledby={id}
      className="group-data-pinned/hall:flex group-data-pinned/hall:h-svh group-data-pinned/hall:w-full group-data-pinned/hall:shrink-0 group-data-pinned/hall:items-center group-data-pinned/hall:pt-16"
    >
      <div className="mx-auto grid h-full max-w-[1200px] grid-cols-12 items-center gap-x-6 gap-y-10 px-5 md:px-8">
        <div className="col-span-12 md:col-span-6 lg:col-span-5">
          <p className="font-mono text-xs tracking-[0.14em] text-mute uppercase">
            {copy.exhibits.exhibitLabel} {String(index + 1).padStart(2, "0")}
          </p>
          <h3 id={id} className="mt-3 font-display text-[clamp(1.6rem,3.4vw,2.4rem)] leading-[1.05] font-bold tracking-[-0.03em] text-ink">
            {project.title}
          </h3>
          <p className="mt-4 text-lg leading-relaxed text-ink">{project.tagline}</p>

          <div className="mt-6 flex flex-wrap gap-3" aria-label={copy.exhibits.linksLabel}>
            <Button variant="secondary" href={`/projects/${project.slug}`}>
              {caseStudyCopy.open}
            </Button>
            {project.links.map((l) =>
              isTodo(l.href) ? (
                <Button key={l.label} disabled>
                  {pendingLink(l.label)}
                </Button>
              ) : (
                <Button key={l.label} href={l.href} external>
                  {l.label}
                </Button>
              ),
            )}
          </div>

          <ul className="mt-6 space-y-2 text-mute">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-line-strong" />
                {h}
              </li>
            ))}
          </ul>

          {project.stack.length > 0 && (
            <div className="mt-6">
              <p className="sr-only">{copy.exhibits.stackLabel}</p>
              <ul translate="no" className="flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <li key={s}>
                    <Chip>{s}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.proof?.map((m) => (
            <p key={m.label} className="mt-6 border-t border-line pt-4 text-sm">
              <span className="block font-mono text-xs tracking-wide text-mute uppercase">
                {copy.exhibits.proofLabel}: {m.label}
              </span>
              <span className="text-ink">
                {m.status === "measured" ? (m.display ?? `${m.prefix ?? ""}${m.value.toFixed(m.decimals ?? 2)}${m.suffix ?? ""}`) : exhibitCopy.kappa.pending}
              </span>
              {m.status === "measured" && <span className="mt-0.5 block font-mono text-xs text-mute">{m.source}</span>}
            </p>
          ))}
        </div>
        <div className="col-span-12 md:col-span-6 lg:col-span-7">{figure}</div>
      </div>
    </article>
  );
}
