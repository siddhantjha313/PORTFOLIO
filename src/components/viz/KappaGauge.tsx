import type { Metric } from "@/data/types";
import { exhibitCopy } from "@/data/meta";

// Arc gauge for judge agreement. Until the user confirms a measured value it shows a pending
// state with NO number (CLAUDE.md metric rule). A measured value fills the arc (stroke-dashoffset).
const R = 90;
const LEN = Math.PI * R;
const ARC = `M 30 120 A ${R} ${R} 0 0 1 210 120`;

export function KappaGauge({ metric }: { metric: Metric }) {
  const measured = metric.status === "measured";
  const fraction = measured ? Math.max(0, Math.min(1, metric.value)) : 0;

  return (
    <div className="flex flex-col items-center text-center">
      <svg viewBox="0 0 240 132" className="h-auto w-full max-w-[280px]" aria-hidden="true">
        {/* Pending: a thin dotted track, so it never reads as a partly filled gauge. */}
        <path
          d={ARC}
          fill="none"
          className={measured ? "stroke-line" : "stroke-line-strong"}
          strokeWidth={measured ? 10 : 2}
          strokeLinecap="round"
          strokeDasharray={measured ? undefined : "0.5 7"}
        />
        {measured && (
          <path
            data-kappa-fill
            d={ARC}
            fill="none"
            className="stroke-accent-fill"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={LEN}
            strokeDashoffset={LEN * (1 - fraction)}
          />
        )}
        <text x="30" y="131" fontSize="10" textAnchor="middle" className="fill-mute font-mono">0</text>
        <text x="210" y="131" fontSize="10" textAnchor="middle" className="fill-mute font-mono">1</text>
      </svg>
      <p className="mt-3 max-w-[30ch] font-mono text-xs tracking-wide text-mute uppercase">{metric.label}</p>
      {measured ? (
        <>
          <p className="mt-1 font-display text-3xl font-bold text-ink tabular-nums">
            {metric.display ?? `${metric.prefix ?? ""}${metric.value.toFixed(metric.decimals ?? 2)}${metric.suffix ?? ""}`}
          </p>
          {/* A kappa is never shown without its label count and judge (UI-2027 §1.3). */}
          <p className="mt-1 max-w-[32ch] font-mono text-xs text-mute">{metric.source}</p>
        </>
      ) : (
        <>
          <p className="mt-1 font-display text-lg font-semibold text-ink">{exhibitCopy.kappa.pending}</p>
          <p className="mt-1 max-w-[28ch] text-xs text-mute">{exhibitCopy.kappa.pendingNote}</p>
        </>
      )}
    </div>
  );
}
