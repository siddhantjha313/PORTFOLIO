import { copy } from "@/data/meta";
import { figures, type Figure } from "@/data/evals";
import { FigureTile } from "./FigureTile";

const c = copy.evalResults;

/** Which measured figures each flagship's case study shows in its Evaluation section (UI-2027 §1.5). */
const BLOCKS: Record<string, { title: string; items: [string, Figure][] }> = {
  "rag-llm-judge": {
    title: c.agreement.title,
    items: [
      [c.agreement.title, figures.kappa],
      [c.generation.passRate, figures.passRate],
      [c.retrieval.recall, figures.recall],
      [c.baseline.bm25, figures.baselineRecall],
    ],
  },
  "job-agents": {
    title: c.agents.title,
    items: [
      [c.agents.success, figures.agentSuccess],
      [c.agents.cost, figures.agentCost],
    ],
  },
  "ai-gym-tracker": {
    title: c.gym.title,
    items: [[c.gym.error, figures.gymError]],
  },
};

/** Small eval block for a case study, from results/latest.json; each figure shows its n and conditions or what it needs. */
export function EvalSummary({ slug }: { slug: string }) {
  const block = BLOCKS[slug];
  if (!block) return null;
  return (
    <section aria-label={block.title} className="my-6 rounded-[var(--radius-card)] border border-line bg-surface p-4 md:p-5">
      <dl className="grid gap-4 sm:grid-cols-2">
        {block.items.map(([label, f]) => (
          <FigureTile key={label} label={label} figure={f} />
        ))}
      </dl>
      <p className="mt-4 font-mono text-xs text-mute">{c.readme}</p>
    </section>
  );
}
