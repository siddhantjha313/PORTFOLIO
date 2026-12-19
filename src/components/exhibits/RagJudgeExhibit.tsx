import { PipelineDiagram } from "@/components/viz/PipelineDiagram";
import { exhibitCopy } from "@/data/meta";
import { ExhibitFigure } from "./ExhibitFigure";

// RAG + LLM judge: pipeline diagram plus the token stream of a generated answer.
// Static frame: every token visible. Phase 5 streams tokens in (opacity) and runs the packet.
export function RagJudgeExhibit({ steps, title }: { steps: readonly string[]; title: string }) {
  const c = exhibitCopy.rag;
  return (
    <ExhibitFigure>
      <PipelineDiagram steps={steps} title={title} />
      <p className="mt-3 rounded-xl border border-line bg-bg px-4 py-3 font-mono text-xs leading-relaxed text-ink">
        <span className="mb-1 block text-[10px] tracking-wide text-mute uppercase">{c.streamLabel}</span>
        {c.tokens.map((t, i) => (
          <span key={`${t}-${i}`} data-token className="inline-block pr-[0.5ch]">
            {t}
          </span>
        ))}
      </p>
    </ExhibitFigure>
  );
}
