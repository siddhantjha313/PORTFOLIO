import { caseStudyCopy } from "@/data/meta";
import { projects } from "@/data/projects";
import type { Architecture, ArchNode } from "@/data/types";
import { cn } from "@/lib/cn";
import { todoText } from "@/lib/todo";

const a = caseStudyCopy.architecture;

// Diagram geometry (SVG user units). The SVG scales to its container; text stays legible because phones
// get a 2-column layout and wider screens up to 4 columns.
const NODE_W = 150;
const NODE_H = 60;
const GAP_X = 40;
const GAP_Y = 44;
const PAD = 12;

type Point = { x: number; y: number };

function layout(count: number, cols: number) {
  const rows = Math.ceil(count / cols);
  const pos = (i: number): Point => ({
    x: PAD + (i % cols) * (NODE_W + GAP_X),
    y: PAD + Math.floor(i / cols) * (NODE_H + GAP_Y),
  });
  return {
    pos,
    width: PAD * 2 + cols * NODE_W + (cols - 1) * GAP_X,
    height: PAD * 2 + rows * NODE_H + (rows - 1) * GAP_Y,
  };
}

/** Arrow from stage i to stage i+1: straight within a row, an elbow down to the next row. */
function connector(from: Point, to: Point): { line: string; head: string } {
  if (from.y === to.y) {
    const y = from.y + NODE_H / 2;
    const x1 = from.x + NODE_W;
    const x2 = to.x - 2;
    return { line: `M${x1} ${y}H${x2}`, head: `M${x2 - 6} ${y - 4}L${x2} ${y}L${x2 - 6} ${y + 4}` };
  }
  const x1 = from.x + NODE_W / 2;
  const x2 = to.x + NODE_W / 2;
  const y1 = from.y + NODE_H;
  const mid = y1 + GAP_Y / 2;
  const y2 = to.y - 2;
  return { line: `M${x1} ${y1}V${mid}H${x2}V${y2}`, head: `M${x2 - 4} ${y2 - 6}L${x2} ${y2}L${x2 + 4} ${y2 - 6}` };
}

function NodeBox({ node, index, at }: { node: ArchNode; index: number; at: Point }) {
  const sub = node.unconfirmed ? a.notConfirmedShort : node.owner;
  return (
    <g>
      <rect
        x={at.x}
        y={at.y}
        width={NODE_W}
        height={NODE_H}
        rx="12"
        className={cn("fill-surface", node.human ? "stroke-ice" : "stroke-line-strong")}
        strokeWidth={node.human ? 1.75 : 1}
        strokeDasharray={node.unconfirmed ? "4 4" : undefined}
      />
      <text x={at.x + 10} y={at.y + 16} fontSize="10" className="fill-accent-text font-mono">
        {String(index + 1).padStart(2, "0")}
      </text>
      <text
        x={at.x + NODE_W / 2}
        y={at.y + (sub ? 32 : 38)}
        textAnchor="middle"
        fontSize="13"
        className={cn("font-sans font-semibold", node.unconfirmed ? "fill-mute" : "fill-ink")}
      >
        {node.label}
      </text>
      {sub && (
        <text
          x={at.x + NODE_W / 2}
          y={at.y + 49}
          textAnchor="middle"
          fontSize="10.5"
          className={cn("font-mono", node.human ? "fill-ice" : "fill-mute")}
        >
          {sub}
        </text>
      )}
    </g>
  );
}

/** One rendering of the diagram at a fixed column count. Decorative: the stage list is the text alternative. */
function DiagramSvg({ arch, cols, className }: { arch: Architecture; cols: number; className: string }) {
  const { pos, width, height } = layout(arch.nodes.length, cols);
  const flow = arch.kind === "flow";
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} className={cn("h-auto w-full", className)} fill="none">
      {flow &&
        arch.nodes.slice(0, -1).map((n, i) => {
          const c = connector(pos(i), pos(i + 1));
          return (
            <g key={`c-${n.label}`} className="stroke-ice" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d={c.line} />
              <path d={c.head} />
            </g>
          );
        })}
      {arch.nodes.map((n, i) => (
        <NodeBox key={n.label} node={n} index={i} at={pos(i)} />
      ))}
    </svg>
  );
}

/**
 * Architecture of one project, drawn from src/data (UI-2027 §2.2) as inline SVG on theme tokens. Confirmed
 * facts only: a stage that may not exist is dashed and says "not confirmed"; a step a person performs is
 * drawn in the secondary accent. The SVG is decorative (aria-hidden): the caption and the numbered stage list
 * below it are the text alternative, with every fact and every "To confirm" note.
 */
export function ArchitectureDiagram({ slug }: { slug: string }) {
  const arch = projects.find((p) => p.slug === slug)?.architecture;
  if (!arch) return null;
  const flow = arch.kind === "flow";
  const captionId = `arch-${slug}`;
  const wideCols = Math.min(4, arch.nodes.length <= 4 ? arch.nodes.length : Math.ceil(arch.nodes.length / 2));

  return (
    <figure aria-labelledby={captionId} className="my-8 rounded-[var(--radius-card)] border border-line p-4 md:p-6">
      <figcaption id={captionId} className="mb-5">
        <span className="block font-mono text-xs tracking-[0.14em] text-mute uppercase">
          {a.label}
          {arch.frame && ` · ${arch.frame}`}
        </span>
        <span className="mt-2 block max-w-[65ch] text-sm text-ink">{arch.summary}</span>
        <span className="mt-1 block font-mono text-xs text-mute">{flow ? a.flowNote : a.componentsNote}</span>
      </figcaption>
      <div data-arch-diagram className="mb-6">
        <DiagramSvg arch={arch} cols={2} className="sm:hidden" />
        <DiagramSvg arch={arch} cols={wideCols} className="hidden sm:block" />
      </div>
      <ol className="grid gap-3 sm:grid-cols-2">
        {arch.nodes.map((node, i) => (
          <li key={node.label}>
            <Stage node={node} index={i} />
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Stage({ node, index }: { node: ArchNode; index: number }) {
  return (
    <div
      className={cn(
        "grid h-full grid-cols-[2.5rem_1fr] gap-x-3 rounded-2xl border bg-surface p-4",
        node.unconfirmed ? "border-dashed border-line-strong" : node.human ? "border-ice" : "border-line",
      )}
    >
      <span className="font-mono text-xs leading-6 text-accent-text tabular-nums">{String(index + 1).padStart(2, "0")}</span>
      <div>
        <p className="font-medium text-ink">
          {node.label}
          {node.owner && <span className="ml-2 font-mono text-xs text-mute">· {node.owner}</span>}
        </p>
        {node.human && <p className="mt-1 font-mono text-xs text-mute">{a.humanStage}</p>}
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
