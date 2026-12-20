"use client";

import { useEffect, useId, useState } from "react";
import { promptLab as c } from "@/data/playground";
import { REDUCED_MOTION_QUERY } from "@/lib/theme";
import { cn } from "@/lib/cn";
import { DemoHeader } from "./DemoHeader";

type Version = (typeof c.versions)[number]["id"];

function Mark({ pass }: { pass: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-xs",
        pass ? "border-line-strong text-accent-text" : "border-dashed border-line-strong text-mute",
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        {pass ? <path d="m2.5 6.2 2.3 2.3 4.7-5" /> : <path d="m3 3 6 6M9 3 3 9" />}
      </svg>
      {pass ? c.pass : c.fail}
    </span>
  );
}

/**
 * Simulated Prompt Lab: two prompt versions against three canned inputs. All results are in the HTML;
 * "Run evals" replays them row by row (opacity/transform) to show how an eval run reads.
 */
export function PromptLab() {
  const uid = useId();
  const total = c.cases.length;
  const [shown, setShown] = useState<number>(total);
  const running = shown < total;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setShown((n) => n + 1), 450);
    return () => clearTimeout(t);
  }, [running, shown]);

  const run = () => setShown(window.matchMedia(REDUCED_MOTION_QUERY).matches ? total : 0);
  const score = (v: Version) => c.cases.filter((k) => k.outputs[v].pass).length;

  return (
    <section aria-labelledby={`${uid}-t`}>
      <DemoHeader id={`${uid}-t`} title={c.title} disclosure={c.disclosure} project={c.project} />

      <div className="grid gap-3 sm:grid-cols-2">
        {c.versions.map((v) => (
          <div key={v.id} className="rounded-xl border border-line p-4">
            <p className="flex items-baseline justify-between gap-3 font-mono text-xs text-mute uppercase">
              <span>{v.label}</span>
              <span className="text-ink normal-case tabular-nums">
                {running ? "…" : `${score(v.id)} / ${total} ${c.passedOf}`}
              </span>
            </p>
            <p className="mt-2 font-mono text-sm text-ink">“{v.prompt}”</p>
          </div>
        ))}
      </div>

      <ol className="mt-5 space-y-3" aria-busy={running}>
        {c.cases.map((k, i) => (
          <li
            key={k.input}
            className={cn(
              "rounded-xl border border-line p-4 transition-[opacity,translate] duration-300",
              i >= shown && "translate-y-1 opacity-30",
            )}
          >
            <p className="font-mono text-xs text-mute">
              {c.inputHeading} {i + 1}
            </p>
            <p className="mt-1 text-sm text-ink">{k.input}</p>
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {c.versions.map((v) => (
                <div key={v.id} className="border-t border-line pt-2">
                  <dt className="font-mono text-xs text-mute">{v.label}</dt>
                  <dd className="flex items-start justify-between gap-3 text-sm text-ink">
                    <span>{k.outputs[v.id].text}</span>
                    <span className={cn("shrink-0 transition-opacity duration-300", i >= shown && "opacity-0")}>
                      <Mark pass={k.outputs[v.id].pass} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[48ch] text-xs text-mute">{c.criteria}</p>
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="min-h-11 rounded-full border border-line-strong px-5 text-sm text-ink transition-colors hover:bg-[color-mix(in_oklab,var(--ice)_10%,transparent)] disabled:opacity-60"
        >
          {running ? c.running : c.run}
        </button>
      </div>
    </section>
  );
}
