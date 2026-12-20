import { Button } from "@/components/ui/Button";
import { linkRowCopy as c, pendingLink } from "@/data/meta";
import type { Project } from "@/data/types";
import { isTodo } from "@/lib/todo";
import { cn } from "@/lib/cn";

type Slot = { key: string; label: string; href: string | null; state: "link" | "pending" | "none"; external: boolean };

/** Repo · Live demo · Case study for one project, in that order (UI-2027 §3.2). Pure, so it is unit-tested. */
export function linkRow(p: Pick<Project, "slug" | "repo" | "demo" | "caseStudy">): Slot[] {
  const url = (key: string, label: string, v: string | null, none: string): Slot =>
    v === null
      ? { key, label: none, href: null, state: "none", external: false }
      : isTodo(v)
        ? { key, label, href: null, state: "pending", external: false }
        : { key, label, href: v, state: "link", external: true };
  return [
    url("repo", c.repo, p.repo, c.repo),
    url("demo", c.demo, p.demo, c.noDemo),
    p.caseStudy
      ? { key: "case", label: c.caseStudy, href: `/projects/${p.slug}`, state: "link", external: false }
      : { key: "case", label: c.noCaseStudy, href: null, state: "none", external: false },
  ];
}

/**
 * The links row, visible without hovering. A link not supplied yet is a disabled "(coming soon)" chip,
 * never a dead link; a link that will never exist (no live demo by nature) is plain text, not a control.
 */
export function ProjectLinks({ project, small, className }: { project: Project; small?: boolean; className?: string }) {
  const size = small ? "min-h-11 px-4 text-sm" : undefined;
  return (
    <ul aria-label={`${c.label}: ${project.title}`} className={cn("flex flex-wrap items-center gap-3", className)}>
      {linkRow(project).map((s) => (
        <li key={s.key}>
          {s.state === "link" ? (
            <Button href={s.href!} external={s.external} className={size}>
              {s.label}
            </Button>
          ) : s.state === "pending" ? (
            <Button disabled className={size}>
              {pendingLink(s.label)}
            </Button>
          ) : (
            <span className="font-mono text-xs text-mute">{s.label}</span>
          )}
        </li>
      ))}
      {project.links.map((l) => (
        <li key={l.label}>
          {isTodo(l.href) ? (
            <Button disabled className={size}>
              {pendingLink(l.label)}
            </Button>
          ) : (
            <Button href={l.href} external className={size}>
              {l.label}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
