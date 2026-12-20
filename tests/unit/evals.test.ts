import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvalResults } from "@/components/evals/EvalResults";
import { evalFigures, results, type EvalResults as Results } from "@/data/evals";

// UI-2027 §1.2/§1.3: every figure comes from results/latest.json, is shown only with its n and conditions,
// and a missing input hides that figure alone.

/** A results object with every input present. Values are arbitrary test numbers, not measurements. */
function full(): Results {
  return {
    schema: 1,
    command: "python evals/run.py --dataset data/golden.jsonl",
    inputs: {},
    measured_on: "2027-01-01",
    rag: {
      golden: { n: 80, difficulty: { easy: 30, medium: 30, hard: 20 }, categories: null, selection: "test" },
      agreement: { kappa: 0.5, observed_agreement: 0.75, n_labels: 100, judge: { model: "m", prompt_version: "v1", prompt_in_repo: true } },
      taxonomy: { modes: [{ mode: "retrieval_miss", count: 3, description: null }], n_failures: 3, method: "test" },
      retrieval: { k: 5, recall_at_k: 0.625, precision_at_k: 0.375, n: 80 },
      generation: { pass_rate: 0.5, n: 80, faithfulness: null, faithfulness_n: null, answer_relevance: null, answer_relevance_n: null },
      baseline: { name: "BM25", recall_at_k: 0.5, precision_at_k: 0.3, n: 80, pass_rate: null, pass_n: null },
      fix: { description: "test fix", metric: "pass_rate", before: 0.25, after: 0.5, n: 80 },
      latency_cost: { p50_ms: 200, p95_ms: 400, latency_n: 80, cost_per_query: 0.003, cost_n: 80, currency: "USD", model: "g", hardware: "h" },
      pipeline_version: null,
    },
    agents: { success_rate: 0.5, n_tasks: 10, cost_per_task: 0.02, cost_n: 10, model: "a", conditions: null },
    gym: { mean_abs_error_reps: 1, exact_rate: 0.5, n_clips: 4, failure_conditions: [], model: "p", conditions: null },
  };
}

describe("results/latest.json", () => {
  it("is schema 1 and was produced from data/, never from the synthetic test fixtures", () => {
    expect(results.schema).toBe(1);
    expect(results.command).toBe("python evals/run.py --dataset data/golden.jsonl");
    for (const path of Object.keys(results.inputs)) {
      expect(path.startsWith("data/"), path).toBe(true);
      expect(path).not.toMatch(/fixtures/);
    }
  });
});

describe("evalFigures", () => {
  it("shows every figure with its n and conditions when all inputs exist", () => {
    const f = evalFigures(full());
    expect(f.kappa).toEqual({ value: "0.50", n: "n = 100 hand-labelled answers", conditions: ["judge: m (prompt v1)"], missing: [] });
    expect(f.recall.value).toBe("62.5%");
    expect(f.recall.conditions).toEqual(["k: 5"]);
    expect(f.p95.value).toBe("400 ms");
    expect(f.cost.value).toBe("$0.003");
    expect(f.fix.value).toBe("+25 pts (25% → 50%)");
    for (const fig of Object.values(f)) {
      if (fig && typeof fig === "object" && fig.value !== null) {
        expect(fig.n, JSON.stringify(fig)).toMatch(/^n = \d+/);
        expect(fig.conditions.length, JSON.stringify(fig)).toBeGreaterThan(0);
      }
    }
  });

  it("hides only the figures whose conditions are missing (no judge: no kappa, recall still shown)", () => {
    const r = full();
    r.rag.agreement.judge.model = null;
    const f = evalFigures(r);
    expect(f.kappa.value).toBeNull();
    expect(f.kappa.missing).toContain("judge model and version");
    expect(f.passRate.value).toBeNull(); // a judge pass rate also needs the judge
    expect(f.recall.value).toBe("62.5%");
  });

  it("never shows a value without its n", () => {
    const r = full();
    r.rag.retrieval.n = null;
    expect(evalFigures(r).recall.value).toBeNull();
  });

  it("shows nothing measured for the committed results, and says what each figure needs", () => {
    const f = evalFigures(results);
    for (const [name, fig] of Object.entries(f)) {
      if (!fig || typeof fig !== "object") continue;
      expect(fig.value, name).toBeNull();
      expect(fig.missing.length, name).toBeGreaterThan(0);
    }
  });
});

describe("Eval Lab panel", () => {
  const text = renderToStaticMarkup(createElement(EvalResults))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  it("renders no number at all while nothing is measured", () => {
    expect(text).not.toMatch(/\d+(\.\d+)?\s?%|\d+ ms|[$₹]\s?\d|\b0\.\d+\b/);
  });

  it("shows the exact reproduce command", () => {
    expect(text).toContain("python evals/run.py --dataset data/golden.jsonl");
  });

  it("names what is missing instead of a number", () => {
    expect(text).toContain("Not measured yet");
    expect(text).toContain("Needs:");
  });
});
