import { exhibitCopy } from "@/data/meta";
import { ExhibitFigure } from "./ExhibitFigure";

// JobSeeker + JobSubmitter: two agents, four lanes. Static frame: one job card in every lane.
// Phase 5 moves the cards through the lanes as a conveyor (transform + opacity).
export const LANE_W = 84;
const LANE_X = (i: number) => 16 + i * LANE_W;

export function JobAgentsExhibit({ lanes, title }: { lanes: readonly string[]; title: string }) {
  const c = exhibitCopy.agents;
  return (
    <ExhibitFigure>
      <svg viewBox="0 0 360 400" role="img" aria-label={title} className="h-auto w-full">
        {[
          { label: c.seeker, x: 16 },
          { label: c.submitter, x: 16 + 2 * LANE_W },
        ].map((a) => (
          <g key={a.label}>
            <rect x={a.x} y="14" width={2 * LANE_W - 8} height="44" rx="10" className="fill-surface stroke-line-strong" />
            <text x={a.x + LANE_W - 4} y="41" textAnchor="middle" fontSize="13" className="fill-ink font-sans font-semibold">
              {a.label}
            </text>
          </g>
        ))}
        <line x1="168" x2="192" y1="36" y2="36" className="stroke-ice" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle data-handoff cx="180" cy="36" r="4" className="fill-ice" />

        {lanes.map((lane, i) => (
          <g key={lane}>
            <rect x={LANE_X(i)} y="76" width={LANE_W - 8} height="272" rx="10" className="fill-surface stroke-line" />
            <text
              x={LANE_X(i) + (LANE_W - 8) / 2}
              y="100"
              textAnchor="middle"
              fontSize="12"
              className={i === lanes.length - 1 ? "fill-accent-text font-mono" : "fill-mute font-mono"}
            >
              {lane}
            </text>
          </g>
        ))}

        {lanes.map((lane, i) => (
          <g key={`card-${lane}`} data-card={i}>
            <rect x={LANE_X(i) + 6} y="190" width={LANE_W - 20} height="56" rx="8" className="fill-bg stroke-line-strong" />
            <text x={LANE_X(i) + 14} y="210" fontSize="10" className="fill-ink font-mono">
              {c.card}
            </text>
            <rect x={LANE_X(i) + 14} y="220" width="40" height="4" rx="2" className="fill-line-strong" />
            <rect x={LANE_X(i) + 14} y="230" width="28" height="4" rx="2" className="fill-line-strong" />
          </g>
        ))}

        <text x="180" y="380" textAnchor="middle" fontSize="11" className="fill-mute font-mono">
          {c.logged}
        </text>
      </svg>
    </ExhibitFigure>
  );
}
