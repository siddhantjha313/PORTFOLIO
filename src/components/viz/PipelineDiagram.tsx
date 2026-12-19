// RAG pipeline (exhibit 1). Static markup is the final frame: the packet rests at the Judge.
// Phase 5 animates the packet down the pipeline (transform only).

const CX = 180;
const ROW = 80;
const TOP = 40;

/** "Retrieve (TF-IDF/SVD + FAISS)" → ["Retrieve", "TF-IDF/SVD + FAISS"]. */
function split(step: string): [string, string | undefined] {
  const m = /^(.*?)\s*\((.*)\)$/.exec(step);
  return m ? [m[1], m[2]] : [step, undefined];
}

export function PipelineDiagram({ steps, title }: { steps: readonly string[]; title: string }) {
  const last = steps.length - 1;
  const y = (i: number) => TOP + i * ROW;
  return (
    <svg viewBox={`0 0 360 ${y(last) + 40}`} role="img" aria-label={title} className="h-auto w-full">
      <line x1={CX} x2={CX} y1={y(0)} y2={y(last)} className="stroke-ice" strokeWidth="1.5" strokeDasharray="3 5" />
      {steps.map((step, i) => {
        const [main, sub] = split(step);
        const isJudge = i === last;
        return (
          <g key={step} data-node={i}>
            <rect
              x={CX - 108}
              y={y(i) - 26}
              width="216"
              height="52"
              rx="12"
              className={isJudge ? "fill-surface stroke-accent-text" : "fill-surface stroke-line-strong"}
              strokeWidth={isJudge ? 1.5 : 1}
            />
            <text x={CX} y={sub ? y(i) - 3 : y(i) + 5} textAnchor="middle" fontSize="14" className="fill-ink font-sans font-medium">
              {main}
            </text>
            {sub && (
              <text x={CX} y={y(i) + 14} textAnchor="middle" fontSize="11" className="fill-mute font-mono">
                {sub}
              </text>
            )}
            <text x={CX - 96} y={y(i) + 4} fontSize="10" className="fill-mute font-mono">
              {String(i + 1).padStart(2, "0")}
            </text>
          </g>
        );
      })}
      <circle data-packet cx={CX + 92} cy={y(last)} r="6" className="fill-accent-fill stroke-accent-border" />
    </svg>
  );
}
