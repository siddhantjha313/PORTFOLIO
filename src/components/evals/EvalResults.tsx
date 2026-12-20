import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { KappaGauge } from "@/components/viz/KappaGauge";
import { copy } from "@/data/meta";
import { figures, kappaMetric, results } from "@/data/evals";
import { FigureTile } from "./FigureTile";

const c = copy.evalResults;
const h3 = "mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase";

/**
 * The Eval Lab's measured results (UI-2027 §1.3), all from results/latest.json. Each block renders its own
 * "Not measured yet" when its inputs are missing, so one gap never hides the rest of the panel.
 */
export function EvalResults() {
  const rag = results.rag;
  const modes = rag.taxonomy.modes;
  const maxCount = Math.max(1, ...modes.map((m) => m.count));

  return (
    <div className="mb-16">
      <h3 className="mb-2 font-display text-2xl font-bold tracking-tight text-ink">{c.title}</h3>
      <p className="mb-6 max-w-[65ch] text-mute">{c.lead}</p>

      {/* The one command that produces every number below (UI-2027 §1.1). */}
      <div className="mb-10 rounded-[var(--radius-card)] border border-line bg-surface p-4 md:p-5">
        <p className={h3}>{c.commandLabel}</p>
        <div className="flex flex-wrap items-center gap-3">
          <code translate="no" className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-line bg-bg px-3 py-2 font-mono text-sm whitespace-nowrap text-ink">
            {results.command}
          </code>
          <CopyButton text={results.command} label={c.copyCommand} copiedLabel={c.copied} className="min-h-11 px-4 text-sm" />
        </div>
        <p className="mt-3 font-mono text-xs text-mute">
          {c.readme}
          {results.measured_on && ` · ${c.measuredOn} ${results.measured_on}`}
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 md:col-span-6 lg:col-span-4">
          <h4 className={h3}>{c.golden.title}</h4>
          <dl className="space-y-4">
            <FigureTile label={c.golden.size} figure={figures.golden} />
            {figures.golden.value !== null && rag.golden.difficulty && (
              <div className="border-t border-line pt-3">
                <dt className="font-mono text-xs tracking-wide text-mute uppercase">{c.golden.difficulty}</dt>
                <dd className="mt-1 font-mono text-sm text-ink">
                  {Object.entries(rag.golden.difficulty)
                    .map(([d, n]) => `${d} ${n}`)
                    .join(" · ")}
                </dd>
              </div>
            )}
          </dl>
        </Card>

        <Card className="col-span-12 flex flex-col items-center md:col-span-6 lg:col-span-4">
          <h4 className={`${h3} self-start`}>{c.agreement.title}</h4>
          <KappaGauge metric={kappaMetric} />
          {figures.kappa.value === null && (
            <p className="mt-3 max-w-[32ch] text-center text-sm text-mute">
              {c.needs}: {figures.kappa.missing.join("; ")}
            </p>
          )}
        </Card>

        <Card className="col-span-12 lg:col-span-4">
          <h4 className={h3}>{c.taxonomy.title}</h4>
          {figures.taxonomy.value !== null ? (
            <>
              <ol aria-label={c.taxonomy.modes} className="space-y-3">
                {modes.map((m) => (
                  <li key={m.mode}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span translate="no" className="font-mono text-ink">{m.mode}</span>
                      <span className="font-mono text-ink tabular-nums">{m.count}</span>
                    </div>
                    <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-line">
                      <div className="h-full rounded-full bg-ice" style={{ width: `${(m.count / maxCount) * 100}%` }} />
                    </div>
                    {m.description && <p className="mt-1 text-xs text-mute">{m.description}</p>}
                  </li>
                ))}
              </ol>
              <p className="mt-4 font-mono text-xs text-mute">{[figures.taxonomy.n, ...figures.taxonomy.conditions].join(" · ")}</p>
            </>
          ) : (
            <dl>
              <FigureTile label={c.taxonomy.modes} figure={figures.taxonomy} />
            </dl>
          )}
        </Card>

        {/* Retrieval and generation are measured and shown apart (UI-2027 §1.3). */}
        <Card className="col-span-12 md:col-span-6">
          <h4 className={h3}>{c.retrieval.title}</h4>
          <dl className="space-y-4">
            <FigureTile label={c.retrieval.recall} figure={figures.recall} />
            <FigureTile label={c.retrieval.precision} figure={figures.precision} />
          </dl>
        </Card>
        <Card className="col-span-12 md:col-span-6">
          <h4 className={h3}>{c.generation.title}</h4>
          <dl className="space-y-4">
            <FigureTile label={c.generation.passRate} figure={figures.passRate} />
            <FigureTile label={c.generation.faithfulness} figure={figures.faithfulness} />
            <FigureTile label={c.generation.relevance} figure={figures.relevance} />
          </dl>
        </Card>

        <Card className="col-span-12 md:col-span-6 lg:col-span-4">
          <h4 className={h3}>{c.baseline.title}</h4>
          <dl className="space-y-4">
            <FigureTile label={c.baseline.bm25} figure={figures.baselineRecall} />
            <FigureTile label={c.baseline.full} figure={figures.recall} />
          </dl>
        </Card>
        <Card className="col-span-12 md:col-span-6 lg:col-span-4">
          <h4 className={h3}>{c.fix.title}</h4>
          <dl className="space-y-4">
            <FigureTile label={c.fix.delta} figure={figures.fix} />
          </dl>
        </Card>
        <Card className="col-span-12 lg:col-span-4">
          <h4 className={h3}>{c.latency.title}</h4>
          <dl className="space-y-4">
            <FigureTile label={c.latency.p50} figure={figures.p50} />
            <FigureTile label={c.latency.p95} figure={figures.p95} />
            <FigureTile label={c.latency.cost} figure={figures.cost} />
          </dl>
        </Card>
      </div>
    </div>
  );
}
