"use client";

import { Fragment, useDeferredValue, useId, useMemo, useState } from "react";
import { ragExplorer as c } from "@/data/playground";
import { groundingCheck, retrieve, stem } from "@/lib/retrieval";
import { DemoHeader } from "./DemoHeader";

function Highlight({ text, matched }: { text: string; matched: Set<string> }) {
  return (
    <>
      {text.split(/([A-Za-z0-9]+)/).map((part, i) =>
        /^[A-Za-z0-9]+$/.test(part) && matched.has(stem(part)) ? (
          <mark key={i} className="rounded-sm bg-[color-mix(in_oklab,var(--ice)_22%,transparent)] px-0.5 text-ink">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Simulated RAG Explorer: TF-IDF keyword retrieval over a bundled corpus and a rule-based "judge". */
export function RagExplorer() {
  const uid = useId();
  const [question, setQuestion] = useState<string>(c.defaultQuestion);
  const q = useDeferredValue(question);
  const hits = useMemo(() => retrieve(q, c.corpus), [q]);
  const g = groundingCheck(q, hits);
  const ratio = g.total ? g.covered / g.total : 0;

  return (
    <section aria-labelledby={`${uid}-t`}>
      <DemoHeader id={`${uid}-t`} title={c.title} disclosure={c.disclosure} project={c.project} />
      <form onSubmit={(e) => e.preventDefault()} className="mb-6">
        <label htmlFor={`${uid}-q`} className="mb-2 block font-mono text-xs tracking-wide text-mute uppercase">
          {c.questionLabel}
        </label>
        <input
          id={`${uid}-q`}
          type="text"
          name="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          autoComplete="off"
          className="min-h-12 w-full rounded-xl border border-line-strong bg-bg px-4 text-base text-ink placeholder:text-mute"
        />
      </form>

      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <h4 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.retrievedHeading}</h4>
          {hits.length ? (
            <ol className="space-y-3">
              {hits.map((h, i) => (
                <li key={h.passage.id} className="rounded-xl border border-line p-4">
                  <p className="mb-1 flex items-baseline justify-between gap-3 font-mono text-xs text-mute">
                    <span>
                      {c.rankLabel} {i + 1} · <span className="text-ink">{h.passage.title}</span>
                    </span>
                    <span>
                      {h.matched.length} {c.matchesLabel}
                    </span>
                  </p>
                  <p className="text-sm leading-relaxed text-ink">
                    <Highlight text={h.passage.text} matched={new Set(h.matched)} />
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="rounded-xl border border-dashed border-line-strong p-4 text-sm text-mute">{c.emptyState}</p>
          )}
        </div>

        <div className="md:col-span-4">
          <h4 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.judgeHeading}</h4>
          <p className="font-display text-4xl font-semibold text-ink tabular-nums" aria-live="polite" aria-atomic="true">
            {g.covered}
            <span className="text-mute"> / {g.total}</span>
          </p>
          <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full origin-left rounded-full bg-ice transition-transform duration-300"
              style={{ transform: `scaleX(${ratio})` }}
            />
          </div>
          <p className="mt-3 text-xs text-mute">{c.judgeExplain}</p>
          {g.terms.length > 0 && (
            <>
              <p className="mt-5 mb-2 font-mono text-xs tracking-wide text-mute uppercase">{c.termsLabel}</p>
              <ul className="flex flex-wrap gap-1.5">
                {g.terms.map((t) => {
                  const found = hits.some((h) => h.matched.includes(t));
                  return (
                    <li
                      key={t}
                      className={
                        found
                          ? "rounded-full border border-line-strong px-2.5 py-0.5 font-mono text-xs text-ink"
                          : "rounded-full border border-dashed border-line-strong px-2.5 py-0.5 font-mono text-xs text-mute line-through"
                      }
                    >
                      {t}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
