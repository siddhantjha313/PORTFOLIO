type Stage = { id: string; label: string; detail: string };

/**
 * Request lifecycle of this site, as an ordered list with a rail. The markup is the final state (rail
 * filled, every stage marked); LifecycleScrub ties the rail and the stage markers to scroll. Text never fades.
 */
export function LifecycleDiagram({ stages, label }: { stages: readonly Stage[]; label: string }) {
  return (
    <ol aria-label={label} className="relative">
      <span aria-hidden="true" className="absolute top-3 bottom-3 left-[13px] w-px bg-line">
        <span data-rail-fill className="absolute inset-0 origin-top bg-ice" />
      </span>
      {stages.map((s, i) => (
        <li key={s.id} data-stage className="relative pb-10 pl-14 last:pb-0">
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 grid size-7 place-items-center rounded-full border border-line-strong bg-surface font-mono text-[11px] text-ink tabular-nums"
          >
            <span data-stage-mark className="absolute -inset-1 rounded-full ring-1 ring-ice" />
            {i + 1}
          </span>
          <h3 className="font-display text-lg font-semibold tracking-tight text-ink">{s.label}</h3>
          <p className="mt-1 max-w-[52ch] text-mute">{s.detail}</p>
        </li>
      ))}
    </ol>
  );
}
