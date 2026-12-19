import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { KappaGauge } from "@/components/viz/KappaGauge";
import { PipelineFlow } from "@/components/viz/PipelineFlow";
import { EvalMotion } from "@/components/viz/EvalMotion";
import { copy, eyebrowFor, pendingLink, ui } from "@/data/meta";
import { projects } from "@/data/projects";
import { isTodo } from "@/lib/todo";

/** Eval Lab: the RAG pipeline under evaluation (animated), how the judge is validated, and the kappa gauge. */
export function EvalLab() {
  const rag = projects.find((p) => p.exhibit === "rag");
  const kappa = rag?.proof?.[0];
  const results = rag?.links.find((l) => /result/i.test(l.label));
  const c = copy.evalLab;
  const steps = [...(rag?.exhibitSteps ?? []), c.agreementStep];

  return (
    <Section id="eval-lab" eyebrow={eyebrowFor("eval-lab")} title={c.title} reveal={false}>
      <EvalMotion>
        <p className="mb-10 max-w-[60ch] text-lg text-ink">{c.lead}</p>

        <div className="mb-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.pipelineTitle}</h3>
            <Chip>{ui.labels.illustration}</Chip>
          </div>
          <PipelineFlow steps={steps} label={c.pipelineLabel} />
        </div>

        <div className="grid grid-cols-12 gap-6 md:gap-10">
          <div className="col-span-12 space-y-8 md:col-span-7">
            <div>
              <h3 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.stepsTitle}</h3>
              <ol className="space-y-3">
                {c.steps.map((s, i) => (
                  <li key={s} className="flex gap-4 border-t border-line pt-3 text-ink">
                    <span className="font-mono text-xs text-accent-text tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="mb-2 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.kappaTitle}</h3>
              <p className="max-w-[60ch] text-mute">{c.kappaBody}</p>
            </div>
          </div>
          <Card className="col-span-12 flex flex-col items-center justify-center gap-6 py-10 md:col-span-5">
            {kappa && <KappaGauge metric={kappa} />}
            {results &&
              (isTodo(results.href) ? (
                <Button disabled>{pendingLink(results.label)}</Button>
              ) : (
                <Button href={results.href} external>
                  {results.label}
                </Button>
              ))}
          </Card>
        </div>
      </EvalMotion>
    </Section>
  );
}
