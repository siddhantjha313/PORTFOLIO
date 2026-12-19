import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { LifecycleDiagram } from "@/components/viz/LifecycleDiagram";
import { LifecycleScrub } from "@/components/viz/LifecycleScrub";
import { eyebrowFor, lifecycle, lighthouse, underTheHoodCopy as c } from "@/data/meta";
import { isTodo } from "@/lib/todo";

/** Under the Hood: scroll-scrubbed lifecycle of this website, and Lighthouse scores once measured. */
export function UnderTheHood() {
  const scores = Object.entries(lighthouse) as [keyof typeof lighthouse, string][];
  return (
    <Section id="under-the-hood" eyebrow={eyebrowFor("under-the-hood")} title={c.title} reveal={false}>
      <p className="mb-12 max-w-[60ch] text-lg text-mute">{c.lead}</p>
      <div className="grid grid-cols-12 gap-x-6 gap-y-12 md:gap-x-10">
        <div className="col-span-12 md:col-span-7">
          <LifecycleScrub>
            <LifecycleDiagram stages={lifecycle} label={c.diagramLabel} />
          </LifecycleScrub>
        </div>
        <div className="col-span-12 md:col-span-5">
          <Card className="md:sticky md:top-24">
            <h3 className="mb-5 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.vitalsTitle}</h3>
            <dl className="grid grid-cols-2 gap-4">
              {scores.map(([key, value]) => (
                <div key={key} className="rounded-xl border border-line p-4">
                  <dt className="text-sm text-mute">{c.vitalsLabels[key]}</dt>
                  <dd className="mt-2 font-display text-2xl font-semibold text-ink tabular-nums">
                    {isTodo(value) ? <span className="font-sans text-sm font-normal text-mute">{c.vitalsPending}</span> : value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs text-mute">{c.vitalsNote}</p>
          </Card>
        </div>
      </div>
    </Section>
  );
}
