import { copy } from "@/data/meta";
import type { Figure } from "@/data/evals";
import { cn } from "@/lib/cn";

const c = copy.evalResults;

/**
 * One measured figure, inside a <dl>. With a value: the number, then its n and conditions on the next line
 * (a number never stands alone). Without: "Not measured yet" and exactly what it still needs.
 */
export function FigureTile({ label, figure, className }: { label: string; figure: Figure; className?: string }) {
  return (
    <div className={cn("border-t border-line pt-3", className)}>
      <dt className="font-mono text-xs tracking-wide text-mute uppercase">{label}</dt>
      {figure.value !== null ? (
        <>
          <dd className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">{figure.value}</dd>
          <dd className="mt-1 font-mono text-xs text-mute">{[figure.n, ...figure.conditions].join(" · ")}</dd>
        </>
      ) : (
        <>
          <dd className="mt-1 font-medium text-ink">{c.notMeasured}</dd>
          <dd className="mt-1 text-sm text-mute">
            {c.needs}: {figure.missing.join("; ")}
          </dd>
        </>
      )}
    </div>
  );
}
