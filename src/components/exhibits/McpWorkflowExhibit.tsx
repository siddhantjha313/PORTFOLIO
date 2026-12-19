import { exhibitCopy } from "@/data/meta";
import { ExhibitFigure } from "./ExhibitFigure";

// n8n + Claude MCP: Claude on top, an MCP bridge, the n8n hub and its workflows below.
// Static frame: one packet on each lane of the bridge. Phase 5 sends packets across (transform).
export function McpWorkflowExhibit({ title }: { title: string }) {
  const c = exhibitCopy.mcp;
  return (
    <ExhibitFigure>
      <svg viewBox="0 0 360 400" role="img" aria-label={title} className="h-auto w-full">
        <rect x="100" y="20" width="160" height="52" rx="12" className="fill-surface stroke-line-strong" />
        <text x="180" y="51" textAnchor="middle" fontSize="15" className="fill-ink font-sans font-semibold">{c.claude}</text>

        <line x1="165" x2="165" y1="72" y2="286" className="stroke-ice" strokeWidth="1.5" />
        <line x1="195" x2="195" y1="72" y2="286" className="stroke-ice" strokeWidth="1.5" />
        <rect x="140" y="152" width="80" height="56" rx="10" className="fill-bg stroke-ice" strokeDasharray="4 4" />
        <text x="180" y="185" textAnchor="middle" fontSize="13" className="fill-ice font-mono">{c.bridge}</text>

        <circle data-packet-down cx="165" cy="120" r="6" className="fill-accent-fill stroke-accent-border" />
        <circle data-packet-up cx="195" cy="240" r="6" className="fill-ice" />

        <rect x="100" y="286" width="160" height="44" rx="12" className="fill-surface stroke-line-strong" />
        <text x="180" y="313" textAnchor="middle" fontSize="14" className="fill-ink font-sans font-semibold">{c.n8n}</text>

        {[0, 1, 2].map((i) => {
          const x = 24 + i * 108;
          return (
            <g key={i}>
              <line x1="180" y1="330" x2={x + 48} y2="352" className="stroke-line-strong" />
              <rect x={x} y="352" width="96" height="34" rx="8" className="fill-surface stroke-line" />
              <text x={x + 48} y="373" textAnchor="middle" fontSize="11" className="fill-mute font-mono">{c.workflow}</text>
            </g>
          );
        })}
      </svg>
    </ExhibitFigure>
  );
}
