import { cn } from "@/lib/cn";

/** "Retrieve (TF-IDF/SVD + FAISS)" → ["Retrieve", "TF-IDF/SVD + FAISS"]. */
function split(step: string): [string, string | undefined] {
  const m = /^(.*?)\s*\((.*)\)$/.exec(step);
  return m ? [m[1], m[2]] : [step, undefined];
}

/**
 * Responsive pipeline (Eval Lab): a vertical list on phones, a row from lg. The markup is the final frame
 * (every connector filled); EvalMotion animates `[data-flow-bar]` and `[data-flow-node]` with transform/opacity.
 * The last step is the evaluation step and carries the accent.
 */
export function PipelineFlow({ steps, label }: { steps: readonly string[]; label: string }) {
  const last = steps.length - 1;
  return (
    <ol aria-label={label} className="flex flex-col lg:flex-row lg:items-stretch">
      {steps.map((step, i) => {
        const [main, sub] = split(step);
        return (
          <li key={step} className="flex flex-col items-start lg:flex-1 lg:flex-row lg:items-center">
            <div
              data-flow-node
              className={cn(
                "w-full rounded-xl border bg-surface px-4 py-3 lg:min-h-[84px]",
                i === last ? "border-accent-border" : "border-line-strong",
              )}
            >
              <p className="font-mono text-[11px] text-mute tabular-nums">{String(i + 1).padStart(2, "0")}</p>
              <p className={cn("text-sm font-medium", i === last ? "text-accent-text" : "text-ink")}>{main}</p>
              {sub && <p className="font-mono text-[11px] leading-snug text-mute">{sub}</p>}
            </div>
            {i < last && (
              <span aria-hidden="true" className="relative ml-6 block h-6 w-px shrink-0 bg-line lg:mx-1 lg:ml-0 lg:h-px lg:w-5">
                <span data-flow-bar className="absolute inset-0 origin-top bg-ice lg:origin-left" />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
