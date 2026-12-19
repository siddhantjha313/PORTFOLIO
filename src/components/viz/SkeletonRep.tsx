import { exhibitCopy } from "@/data/meta";

// Gym Tracker illustration: a side-view figure doing a curl, with an elbow-angle arc and a rep
// counter. Static markup is a 90° elbow. Phase 5 rotates the forearm (transform) and draws the arc
// (stroke-dashoffset). Labelled "Illustration" by its frame.
export const ELBOW = { x: 150, y: 190 };
export const ARC_R = 30;
export const ARC_LEN = Math.PI * ARC_R;

export function SkeletonRep({ title }: { title: string }) {
  const c = exhibitCopy.gym;
  return (
    <svg viewBox="0 0 360 400" role="img" aria-label={title} className="h-auto w-full">
      <line x1="40" x2="320" y1="384" y2="384" className="stroke-line" strokeWidth="1" />
      <g className="stroke-ink" strokeWidth="5" strokeLinecap="round" fill="none">
        <line x1="150" y1="92" x2="150" y2="222" />
        <line x1="150" y1="222" x2="142" y2="302" />
        <line x1="142" y1="302" x2="140" y2="382" />
        <line x1="150" y1="222" x2="162" y2="302" />
        <line x1="162" y1="302" x2="168" y2="382" />
        <line x1="150" y1="110" x2={ELBOW.x} y2={ELBOW.y} />
      </g>
      <circle cx="150" cy="68" r="22" className="fill-surface stroke-ink" strokeWidth="4" />
      <path
        data-arc
        d={`M ${ELBOW.x} ${ELBOW.y - ARC_R} A ${ARC_R} ${ARC_R} 0 0 1 ${ELBOW.x} ${ELBOW.y + ARC_R}`}
        fill="none"
        className="stroke-accent-text"
        strokeWidth="3"
        strokeDasharray={ARC_LEN}
        strokeDashoffset={ARC_LEN / 2}
      />
      <g data-forearm>
        <line x1={ELBOW.x} y1={ELBOW.y} x2="232" y2={ELBOW.y} className="stroke-ink" strokeWidth="5" strokeLinecap="round" />
        <rect x="226" y={ELBOW.y - 4} width="24" height="8" rx="2" className="fill-line-strong" />
        <rect x="222" y={ELBOW.y - 14} width="8" height="28" rx="2" className="fill-ink" />
        <rect x="246" y={ELBOW.y - 14} width="8" height="28" rx="2" className="fill-ink" />
        <circle cx="232" cy={ELBOW.y} r="5" className="fill-ice" />
      </g>
      {[
        [150, 110],
        [ELBOW.x, ELBOW.y],
        [150, 222],
        [142, 302],
        [162, 302],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" className="fill-ice" />
      ))}
      <text x="192" y="158" fontSize="12" className="fill-accent-text font-mono">{c.angleLabel}</text>
      <text x="320" y="40" fontSize="14" textAnchor="end" className="fill-ink font-mono">
        {c.repLabel} <tspan data-rep>1</tspan>
      </text>
    </svg>
  );
}
