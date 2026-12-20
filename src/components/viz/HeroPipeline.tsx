import { projects } from "@/data/projects";

// Quiet, static diagram of the real RAG pipeline behind the hero (UI-2027 §7.2: replaces the particle canvas).
// Stage names come from the flagship's architecture data, so it never shows a stage that is not in the data;
// unconfirmed stages are dashed like in the case study. No JavaScript, no animation, decorative only
// (aria-hidden: the same pipeline is described in text in the Exhibit Hall and the case study).
// Hidden below lg, where it would sit under the headline; anchored to the top so it never reaches the proof row.

const W = 168;
const H = 44;
const GAP = 22;

export function HeroPipeline() {
  const nodes = projects.find((p) => p.exhibit === "rag")?.architecture?.nodes ?? [];
  if (nodes.length === 0) return null;
  const height = nodes.length * (H + GAP) - GAP + 2;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-40 right-0 -z-10 hidden pr-10 lg:block">
      <svg viewBox={`0 0 ${W + 2} ${height}`} className="h-[min(52svh,440px)] w-auto opacity-60" fill="none">
        {nodes.map((n, i) => {
          const y = 1 + i * (H + GAP);
          return (
            <g key={n.label}>
              {i > 0 && <path d={`M${W / 2 + 1} ${y - GAP}V${y}`} className="stroke-line-strong" strokeWidth="1" />}
              <rect
                x="1"
                y={y}
                width={W}
                height={H}
                rx="10"
                className="fill-bg stroke-line-strong"
                strokeDasharray={n.unconfirmed ? "4 4" : undefined}
              />
              <text x="16" y={y + H / 2 + 4} fontSize="11" className="fill-mute font-mono">
                {String(i + 1).padStart(2, "0")}
              </text>
              <text x={W / 2 + 12} y={y + H / 2 + 5} textAnchor="middle" fontSize="13" className="fill-mute font-sans">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
