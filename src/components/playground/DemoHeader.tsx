import { Button } from "@/components/ui/Button";
import { demoSourceCopy as s, pendingLink } from "@/data/meta";
import { projects } from "@/data/projects";
import { isTodo } from "@/lib/todo";
import { projectAnchor } from "@/lib/anchors";
import { SimulatedBadge } from "./SimulatedBadge";

/**
 * Title row shared by the three demos: heading, Simulated badge, what the demo really does, and (UI-2027 §3.1)
 * on the demo itself: that the data is example data, a link to the real project's repo and to the Eval Lab
 * results. A repo not supplied yet is a disabled "(coming soon)" chip, never a dead link.
 */
export function DemoHeader({ id, title, disclosure, project }: { id: string; title: string; disclosure: string; project: string }) {
  const p = projects.find((x) => x.slug === project);
  if (!p) throw new Error(`demo links an unknown project: ${project}`);
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={id} className="font-display text-xl font-semibold tracking-tight text-ink">
          {title}
        </h3>
        <SimulatedBadge />
      </div>
      <p className="mt-2 max-w-[62ch] text-sm text-mute">{disclosure}</p>
      <div className="mt-3 rounded-xl border border-dashed border-line-strong p-3">
        <p className="font-mono text-xs text-ink">{s.note}</p>
        <p className="mt-1 text-sm text-mute">
          {s.basedOn}: <a href={`#${projectAnchor(p)}`} className="inline-flex min-h-6 items-center text-ink underline underline-offset-4 hover:text-accent-text">{p.title}</a>
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          <li>
            {isTodo(p.repo) ? (
              <Button disabled className="min-h-11 px-4 text-sm">
                {pendingLink(s.repo)}
              </Button>
            ) : (
              <Button href={p.repo} external className="min-h-11 px-4 text-sm">
                {s.repo}
              </Button>
            )}
          </li>
          <li>
            <Button href="#eval-lab" className="min-h-11 px-4 text-sm">
              {s.evalRun}
            </Button>
          </li>
        </ul>
      </div>
    </div>
  );
}
