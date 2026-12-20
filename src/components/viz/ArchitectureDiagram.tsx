import { caseStudyCopy } from "@/data/meta";
import { projects } from "@/data/projects";
import type { ArchNode } from "@/data/types";
import { cn } from "@/lib/cn";
import { todoText } from "@/lib/todo";

const a = caseStudyCopy.architecture;

/** Arrow between two stages: inline SVG on theme tokens, decorative (the list order carries the meaning). */
function Connector() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 28" className="ml-[1.1rem] block h-7 w-4 text-ice" fill="none">
      <path d="M8 0v22" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3.5 18 8 23.5 12.5 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Stage({ node, index }: { node: ArchNode; index: number }) {
  return (
    <div
      className={cn(
        "grid grid-cols-[2.5rem_1fr] gap-x-3 rounded-2xl border bg-surface p-4",
        node.unconfirmed ? "border-dashed border-line-strong" : "border-line",
      )}
    >
      <span className="font-mono text-xs leading-6 text-accent-text tabular-nums">{String(index + 1).padStart(2, "0")}</span>
      <div>
        <p className="font-medium text-ink">
          {node.label}
          {node.owner && <span className="ml-2 font-mono text-xs text-mute">· {node.owner}</span>}
        </p>
        {node.unconfirmed && <p className="mt-1 font-mono text-xs text-mute">{a.unconfirmedStage}</p>}
        {node.facts.length > 0 && (
          <ul className="mt-1 text-sm text-ink">
            {node.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
        {node.todo && (
          <p className="mt-1 text-sm text-mute">
            <span className="font-mono text-xs uppercase">{a.toConfirm}:</span> {todoText(node.todo)}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Architecture of one project, drawn from src/data (UI-2027 §2.2). Confirmed facts only; every unknown
 * is a visible "To confirm" note and a stage that may not exist is dashed. The ordered list is the text
 * alternative: a screen reader hears the summary, then each stage in order with its details.
 */
export function ArchitectureDiagram({ slug }: { slug: string }) {
  const arch = projects.find((p) => p.slug === slug)?.architecture;
  if (!arch) return null;
  const flow = arch.kind === "flow";
  const captionId = `arch-${slug}`;

  return (
    <figure aria-labelledby={captionId} className="my-8 rounded-[var(--radius-card)] border border-line p-4 md:p-6">
      <figcaption id={captionId} className="mb-4">
        <span className="block font-mono text-xs tracking-[0.14em] text-mute uppercase">
          {a.label}
          {arch.frame && ` · ${arch.frame}`}
        </span>
        <span className="mt-2 block max-w-[65ch] text-sm text-ink">{arch.summary}</span>
        <span className="mt-1 block font-mono text-xs text-mute">{flow ? a.flowNote : a.componentsNote}</span>
      </figcaption>
      <ol className={cn(flow ? "max-w-[34rem]" : "grid gap-3 sm:grid-cols-2")}>
        {arch.nodes.map((node, i) => (
          <li key={node.label}>
            <Stage node={node} index={i} />
            {flow && i < arch.nodes.length - 1 && <Connector />}
          </li>
        ))}
      </ol>
    </figure>
  );
}
