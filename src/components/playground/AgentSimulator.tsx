"use client";

import { useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { agentSimulator as c } from "@/data/playground";
import { DemoHeader } from "./DemoHeader";

/**
 * Simulated Agent Simulator: a scripted tool-calling loop. The HTML shows the complete trace; "Step through"
 * replays it one step at a time under a visible step limit.
 */
export function AgentSimulator() {
  const uid = useId();
  const total = c.steps.length;
  const [shown, setShown] = useState<number>(total);
  const [stepping, setStepping] = useState(false);
  const reduced = useReducedMotion();
  const complete = shown >= total;

  const primary = () => {
    if (complete) {
      setStepping(true);
      setShown(1);
    } else {
      setShown((n) => Math.min(n + 1, c.stepLimit, total));
    }
  };

  return (
    <section aria-labelledby={`${uid}-t`}>
      <DemoHeader id={`${uid}-t`} title={c.title} disclosure={c.disclosure} project={c.project} />
      <p className="mb-4 text-sm text-ink">
        <span className="font-mono text-xs tracking-wide text-mute uppercase">{c.goalLabel}: </span>
        {c.defaultGoal}
      </p>

      <ol className="relative space-y-3 border-l border-line pl-5" aria-live={stepping ? "polite" : undefined}>
        {c.steps.slice(0, shown).map((s, i) => (
          <m.li
            key={s.kind}
            initial={stepping && !reduced ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            <span
              aria-hidden="true"
              className={
                i === total - 1
                  ? "absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-accent-fill ring-1 ring-accent-border"
                  : "absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-line-strong"
              }
            />
            <p className="font-mono text-xs tracking-wide text-mute uppercase">{s.kind}</p>
            <p className={"code" in s && s.code ? "mt-0.5 font-mono text-sm text-ice" : "mt-0.5 text-sm text-ink"}>{s.text}</p>
          </m.li>
        ))}
      </ol>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-mute tabular-nums">
          {c.stepCounter} {shown} {c.of} {c.stepLimit}
          {complete && <span className="mt-1 block text-ink normal-case">{shown >= c.stepLimit ? c.limitReached : c.done}</span>}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setStepping(true);
              setShown(0);
            }}
            disabled={shown === 0}
            className="min-h-11 rounded-full px-4 text-sm text-mute hover:text-ink disabled:opacity-50"
          >
            {c.reset}
          </button>
          <button
            type="button"
            onClick={primary}
            className="min-h-11 rounded-full border border-line-strong px-5 text-sm text-ink transition-colors hover:bg-[color-mix(in_oklab,var(--ice)_10%,transparent)]"
          >
            {complete ? c.stepThrough : c.next}
          </button>
        </div>
      </div>
    </section>
  );
}
