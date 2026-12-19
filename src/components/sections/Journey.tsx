import { Section } from "@/components/ui/Section";
import { copy, eyebrowFor } from "@/data/meta";
import { journey } from "@/data/journey";
import { isTodo } from "@/lib/todo";

export function Journey() {
  return (
    <Section id="journey" eyebrow={eyebrowFor("journey")} title={copy.journey.title}>
      <ol className="relative ml-1.5 border-l border-line-strong">
        {journey.map((item) => (
          <li key={`${item.kind}-${item.title}`} className="relative pb-10 pl-8 last:pb-0">
            <span aria-hidden="true" className="absolute top-1.5 -left-[5px] size-2.5 rounded-full border border-line-strong bg-bg" />
            <p className="font-mono text-xs tracking-wide text-mute uppercase">
              {copy.journey.kinds[item.kind]}
              {!isTodo(item.period) && <span className="text-ice"> · {item.period}</span>}
            </p>
            <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-ink">{item.title}</h3>
            <p className="text-mute">{item.org}</p>
            {item.detail && <p className="mt-2 max-w-[60ch] text-ink">{item.detail}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}
