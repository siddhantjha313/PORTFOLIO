import { caseStudyCopy } from "@/data/meta";
import { projects } from "@/data/projects";
import { isTodo } from "@/lib/todo";

const t = caseStudyCopy.tradeoffs;

/**
 * Trade-offs per project, from src/data (UI-2027 §2.3): decision, the measured alternative, why.
 * A field that is still a TODO is left out; a trade-off with nothing written says so once.
 */
export function TradeOffs({ slug }: { slug: string }) {
  const items = projects.find((p) => p.slug === slug)?.tradeoffs ?? [];
  if (items.length === 0) return null;

  return (
    <div className="mb-4 space-y-4">
      {items.map((item) => {
        const fields = [
          { label: t.decision, value: item.decision },
          { label: t.measured, value: item.measured },
          { label: t.why, value: item.why },
        ].filter((f) => !isTodo(f.value));
        return (
          <section key={item.topic} className="max-w-[65ch] border-l-2 border-line-strong pl-4">
            <h3 className="font-medium text-ink">{item.topic}</h3>
            {fields.length === 0 ? (
              <p className="mt-1 font-mono text-sm text-mute">{t.notWritten}</p>
            ) : (
              <dl className="mt-2 space-y-2">
                {fields.map((f) => (
                  <div key={f.label}>
                    <dt className="font-mono text-xs tracking-wide text-mute uppercase">{f.label}</dt>
                    <dd className="leading-relaxed text-ink">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        );
      })}
    </div>
  );
}
