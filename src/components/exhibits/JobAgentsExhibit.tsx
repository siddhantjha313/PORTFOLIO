import { exhibitCopy } from "@/data/meta";
import { ExhibitFigure } from "./ExhibitFigure";

// JobSeeker + JobSubmitter with a human in the loop: JobSeeker finds and scores roles, I approve which go
// ahead, JobSubmitter tailors and submits. Static frame: one role card in every lane.
// Phase 5 moves the cards through the lanes as a conveyor (transform + opacity).
export const LANE_W = 65;
const VIEW_W = 360;

export function JobAgentsExhibit({ lanes, title }: { lanes: readonly string[]; title: string }) {
  const c = exhibitCopy.agents;
  const left = (VIEW_W - (lanes.length * LANE_W - 8)) / 2;
  const laneX = (i: number) => left + i * LANE_W;

  // Owner headers span their lanes; a hand-off dot sits on each boundary between owners.
  const groups = c.groups.map((g, i) => {
    const first = c.groups.slice(0, i).reduce((sum, prev) => sum + prev.lanes, 0);
    return { label: g.label, x: laneX(first), w: g.lanes * LANE_W - 8, human: "human" in g && g.human };
  });
  const handoffs = groups.slice(1).map((g) => g.x - 4);

  return (
    <ExhibitFigure>
      <svg viewBox={`0 0 ${VIEW_W} 400`} role="img" aria-label={title} className="h-auto w-full">
        {groups.map((g) => (
          <g key={g.label}>
            <rect
              x={g.x}
              y="14"
              width={g.w}
              height="44"
              rx="10"
              className={g.human ? "fill-surface stroke-ice" : "fill-surface stroke-line-strong"}
              strokeWidth={g.human ? 1.5 : 1}
            />
            <text
              x={g.x + g.w / 2}
              y="41"
              textAnchor="middle"
              fontSize="13"
              className={g.human ? "fill-ice font-sans font-semibold" : "fill-ink font-sans font-semibold"}
            >
              {g.label}
            </text>
          </g>
        ))}
        {handoffs.map((x) => (
          <g key={x}>
            <line x1={x - 12} x2={x + 12} y1="36" y2="36" className="stroke-ice" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle data-handoff cx={x} cy="36" r="4" className="fill-ice" />
          </g>
        ))}

        {lanes.map((lane, i) => (
          <g key={lane}>
            <rect x={laneX(i)} y="76" width={LANE_W - 8} height="272" rx="10" className="fill-surface stroke-line" />
            <text
              x={laneX(i) + (LANE_W - 8) / 2}
              y="100"
              textAnchor="middle"
              fontSize="11"
              className={i === lanes.length - 1 ? "fill-accent-text font-mono" : "fill-mute font-mono"}
            >
              {lane}
            </text>
          </g>
        ))}

        {lanes.map((lane, i) => (
          <g key={`card-${lane}`} data-card={i}>
            <rect x={laneX(i) + 5} y="190" width={LANE_W - 18} height="56" rx="8" className="fill-bg stroke-line-strong" />
            <text x={laneX(i) + 11} y="210" fontSize="10" className="fill-ink font-mono">
              {c.card}
            </text>
            <rect x={laneX(i) + 11} y="220" width="30" height="4" rx="2" className="fill-line-strong" />
            <rect x={laneX(i) + 11} y="230" width="20" height="4" rx="2" className="fill-line-strong" />
          </g>
        ))}

        <text x={VIEW_W / 2} y="380" textAnchor="middle" fontSize="11" className="fill-mute font-mono">
          {c.logged}
        </text>
      </svg>
    </ExhibitFigure>
  );
}
