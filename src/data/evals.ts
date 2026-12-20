// Eval results, read at build time from results/latest.json (written by `python evals/run.py`).
// No figure is ever typed into the site: every number comes from that file. A figure is shown only with its n
// and the conditions it was measured under; if any of them is missing, that figure alone renders as
// "Not measured yet" and names what is missing (UI-2027 §1.2, §1.3).
import latest from "../../results/latest.json" with { type: "json" };
import type { Metric } from "./types";

type Num = number | null;
type Str = string | null;

export type EvalResults = {
  schema: number;
  command: string;
  inputs: Record<string, string | null>;
  measured_on: Str;
  rag: {
    golden: { n: Num; difficulty: Record<string, number> | null; categories: Record<string, number> | null; selection: Str };
    agreement: {
      kappa: Num;
      observed_agreement: Num;
      n_labels: Num;
      judge: { model: Str; prompt_version: Str; prompt_in_repo: boolean };
    };
    taxonomy: { modes: { mode: string; count: number; description: Str }[]; n_failures: Num; method: Str };
    retrieval: { k: Num; recall_at_k: Num; precision_at_k: Num; n: Num };
    generation: {
      pass_rate: Num;
      n: Num;
      faithfulness: Num;
      faithfulness_n: Num;
      answer_relevance: Num;
      answer_relevance_n: Num;
    };
    baseline: { name: string; recall_at_k: Num; precision_at_k: Num; n: Num; pass_rate: Num; pass_n: Num };
    fix: { description: Str; metric: Str; before: Num; after: Num; n: Num };
    latency_cost: {
      p50_ms: Num;
      p95_ms: Num;
      latency_n: Num;
      cost_per_query: Num;
      cost_n: Num;
      currency: Str;
      model: Str;
      hardware: Str;
    };
    pipeline_version: Str;
  };
  agents: { success_rate: Num; n_tasks: Num; cost_per_task: Num; cost_n: Num; model: Str; conditions: Str };
  gym: {
    mean_abs_error_reps: Num;
    exact_rate: Num;
    n_clips: Num;
    failure_conditions: { condition: string; clips: number }[];
    model: Str;
    conditions: Str;
  };
};

export const results = latest as EvalResults;

/** Plain-language names of what a figure needs; shown as "Needs: …" while the figure is not measured. */
export const needs = {
  golden: "golden set (data/golden.jsonl)",
  selection: "how the cases were chosen",
  labels: "hand labels (data/human_labels.jsonl)",
  verdicts: "judge verdicts from the real pipeline",
  judgeModel: "judge model and version",
  judgeVersion: "judge prompt version",
  modes: "failure modes on the failing labels",
  method: "how the taxonomy was built",
  outputs: "pipeline outputs (data/system_outputs.jsonl)",
  relevant: "relevant passage ids in the golden set",
  k: "k (passages per question)",
  genModel: "generation model and version",
  corpus: "the corpus (data/corpus.jsonl)",
  fix: "one fix with before and after outputs",
  latency: "measured latency per query",
  cost: "measured cost per query",
  currency: "currency",
  hardware: "hardware or host",
  agentRuns: "agent task log (data/agent_runs.jsonl)",
  agentModel: "agent model and version",
  clips: "rep-count clips (data/gym_clips.jsonl)",
  gymModel: "vision model",
} as const;

/** One figure: a formatted value with its n and conditions, or null plus what is still missing. */
export type Figure = {
  value: string | null;
  n: string | null;
  conditions: string[];
  missing: string[];
};

const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;
const dec = (x: number, d = 2) => x.toFixed(d);
const money = (x: number, currency: string) => {
  const symbol = currency === "INR" ? "₹" : currency === "USD" ? "$" : `${currency} `;
  return `${symbol}${Number(x.toPrecision(3))}`;
};

/**
 * Build a figure. `value` and `n` must be present and every condition must be non-null, or the figure is not
 * shown. `need` names what each missing part is, in order: [value, n, ...conditions].
 */
export function figure(
  raw: number | null,
  n: number | null,
  nUnit: string,
  format: (x: number) => string,
  conditions: [label: string, value: string | number | null, need: string][],
  valueNeed: string[],
): Figure {
  const missing = [
    ...(raw === null || n === null ? valueNeed : []),
    ...conditions.filter(([, v]) => v === null || v === "").map(([, , need]) => need),
  ];
  const unique = [...new Set(missing)];
  const shown = unique.length === 0 && raw !== null && n !== null;
  return {
    value: shown ? format(raw) : null,
    n: shown ? `n = ${n} ${nUnit}` : null,
    conditions: shown ? conditions.map(([label, v]) => `${label}: ${v}`) : [],
    missing: shown ? [] : unique,
  };
}

/** Every figure the site can show, computed from a results object (pure, so it is unit-tested). */
export function evalFigures(r: EvalResults) {
  const { golden, agreement, taxonomy, retrieval, generation, baseline, fix, latency_cost: lc } = r.rag;
  const judgeName =
    agreement.judge.model && agreement.judge.prompt_version
      ? `${agreement.judge.model} (prompt ${agreement.judge.prompt_version})`
      : null;
  const k = retrieval.k;
  const kCond: [string, number | null, string] = ["k", k, needs.k];

  return {
    golden: figure(golden.n, golden.n, "questions", String, [["chosen by", golden.selection, needs.selection]], [needs.golden]),
    kappa: figure(
      agreement.kappa,
      agreement.n_labels,
      "hand-labelled answers",
      (x) => dec(x),
      [["judge", judgeName, needs.judgeModel]],
      [needs.labels, needs.verdicts],
    ),
    taxonomy: figure(
      taxonomy.modes.length ? taxonomy.modes.length : null,
      taxonomy.n_failures,
      "failures read",
      String,
      [["method", taxonomy.method, needs.method]],
      [needs.labels, needs.modes],
    ),
    recall: figure(retrieval.recall_at_k, retrieval.n, "questions", pct, [kCond], [needs.outputs, needs.relevant]),
    precision: figure(retrieval.precision_at_k, retrieval.n, "questions", pct, [kCond], [needs.outputs, needs.relevant]),
    passRate: figure(
      generation.pass_rate,
      generation.n,
      "answers",
      pct,
      [
        ["generator", lc.model, needs.genModel],
        ["judge", judgeName, needs.judgeModel],
      ],
      [needs.outputs, needs.verdicts],
    ),
    faithfulness: figure(
      generation.faithfulness,
      generation.faithfulness_n,
      "answers",
      pct,
      [["judge", judgeName, needs.judgeModel]],
      [needs.outputs],
    ),
    relevance: figure(
      generation.answer_relevance,
      generation.answer_relevance_n,
      "answers",
      pct,
      [["judge", judgeName, needs.judgeModel]],
      [needs.outputs],
    ),
    baselineRecall: figure(baseline.recall_at_k, baseline.n, "questions", pct, [kCond], [needs.corpus, needs.relevant]),
    fix: figure(
      fix.before !== null && fix.after !== null ? fix.after - fix.before : null,
      fix.n,
      "questions",
      // Rates only (run.py accepts pass_rate or recall_at_k): "+25 pts (25% → 50%)".
      (d) => `${d >= 0 ? "+" : "−"}${Math.round(Math.abs(d) * 1000) / 10} pts (${pct(fix.before ?? 0)} → ${pct(fix.after ?? 0)})`,
      [["fix", fix.description, needs.fix]],
      [needs.fix],
    ),
    fixBefore: fix.before,
    fixAfter: fix.after,
    p50: figure(lc.p50_ms, lc.latency_n, "queries", (x) => `${Math.round(x)} ms`, [["model", lc.model, needs.genModel], ["hardware", lc.hardware, needs.hardware]], [needs.latency]),
    p95: figure(lc.p95_ms, lc.latency_n, "queries", (x) => `${Math.round(x)} ms`, [["model", lc.model, needs.genModel], ["hardware", lc.hardware, needs.hardware]], [needs.latency]),
    cost: figure(
      lc.cost_per_query,
      lc.cost_n,
      "queries",
      (x) => money(x, lc.currency ?? ""),
      [["model", lc.model, needs.genModel], ["currency", lc.currency, needs.currency]],
      [needs.cost],
    ),
    agentSuccess: figure(
      r.agents.success_rate,
      r.agents.n_tasks,
      "tasks",
      pct,
      [["model", r.agents.model, needs.agentModel]],
      [needs.agentRuns],
    ),
    agentCost: figure(
      r.agents.cost_per_task,
      r.agents.cost_n,
      "tasks",
      (x) => money(x, lc.currency ?? ""),
      [["model", r.agents.model, needs.agentModel], ["currency", lc.currency, needs.currency]],
      [needs.agentRuns],
    ),
    gymError: figure(
      r.gym.mean_abs_error_reps,
      r.gym.n_clips,
      "clips",
      (x) => `${dec(x)} reps`,
      [["model", r.gym.model, needs.gymModel]],
      [needs.clips],
    ),
  };
}

export const figures = evalFigures(results);

/** A Figure as the Metric shape the exhibits and the kappa gauge already understand. */
export function asMetric(label: string, f: Figure, raw: number | null, todo: `TODO(you)${string}`): Metric {
  if (f.value === null || raw === null) return { status: "todo", label, todo };
  return { status: "measured", label, value: raw, decimals: 2, display: f.value, source: [f.n, ...f.conditions].join(" · ") };
}

export const kappaMetric = asMetric(
  "Judge agreement (Cohen's kappa)",
  figures.kappa,
  results.rag.agreement.kappa,
  "TODO(you): fill data/human_labels.jsonl + judge verdicts and evals/judge.py, then run evals/run.py",
);
export const agentMetrics: Metric[] = [
  asMetric("Task success", figures.agentSuccess, results.agents.success_rate, "TODO(you): data/agent_runs.jsonl, then run evals/run.py"),
  asMetric("Cost per task", figures.agentCost, results.agents.cost_per_task, "TODO(you): cost per task in data/agent_runs.jsonl"),
];
export const gymMetrics: Metric[] = [
  asMetric("Rep-count error", figures.gymError, results.gym.mean_abs_error_reps, "TODO(you): data/gym_clips.jsonl (only if the tracker counts reps)"),
];
