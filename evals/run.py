#!/usr/bin/env python3
"""Eval harness: one command, prints a table, writes results/latest.json (what the site reads at build time).

    python evals/run.py --dataset data/golden.jsonl

Inputs live next to the dataset (see evals/README.md for every format). Each is optional: a missing input
leaves its figures null, and the site shows "Not measured yet" for those figures alone. Nothing here calls a
model or the network, and nothing is estimated: every number is computed from the files, so anyone who clones
the repo and runs this command gets exactly the numbers the site shows.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path
from typing import Dict, List, Optional

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import judge  # noqa: E402
import taxonomy  # noqa: E402
from baseline_bm25 import BM25  # noqa: E402
from metrics import cohens_kappa, mean, percentile, precision_at_k, rate, recall_at_k  # noqa: E402

ROOT = HERE.parent
SCHEMA = 1
DIFFICULTIES = ("easy", "medium", "hard")


# ---------------------------------------------------------------- loading


def read_jsonl(path: Path) -> List[dict]:
    if not path.exists():
        return []
    rows = []
    for i, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if line.strip():
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError as e:
                raise SystemExit(f"{path}:{i}: not valid JSON ({e.msg})")
    return rows


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def rel(path: Path) -> str:
    try:
        return path.resolve().relative_to(ROOT).as_posix()
    except ValueError:
        return path.as_posix()


def sha256(path: Path) -> Optional[str]:
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None


def by_id(rows: List[dict]) -> Dict[str, dict]:
    return {str(r["id"]): r for r in rows if "id" in r}


def validate_golden(rows: List[dict]) -> None:
    for r in rows:
        if not r.get("id") or not r.get("question"):
            raise SystemExit(f"golden row needs id and question: {r}")
        d = r.get("difficulty")
        if d is not None and d not in DIFFICULTIES:
            raise SystemExit(f"{r['id']}: difficulty must be one of {DIFFICULTIES}, got {d!r}")


def validate_labels(rows: List[dict]) -> None:
    for r in rows:
        if r.get("human") not in ("pass", "fail"):
            raise SystemExit(f"{r.get('id')}: human label must be pass or fail, got {r.get('human')!r}")


# ---------------------------------------------------------------- blocks


def retrieval(golden: List[dict], outputs: Dict[str, dict], k: Optional[int]) -> dict:
    """recall@k and precision@k of the pipeline's retrieved ids against golden relevant_ids."""
    rec, prec = [], []
    if k:
        for g in golden:
            o = outputs.get(str(g["id"]))
            rel_ids = g.get("relevant_ids") or []
            if o is None or not rel_ids or "retrieved_ids" not in o:
                continue
            rec.append(recall_at_k(rel_ids, o["retrieved_ids"], k))
            prec.append(precision_at_k(rel_ids, o["retrieved_ids"], k))
    return {"k": k, "recall_at_k": mean(rec), "precision_at_k": mean(prec), "n": len(rec) or None}


def generation(golden: List[dict], outputs: Dict[str, dict]) -> dict:
    """Binary pass rates: the judge verdict, and the optional per-criterion verdicts."""
    rows = [outputs[str(g["id"])] for g in golden if str(g["id"]) in outputs]
    judged = [r["judge"] == "pass" for r in rows if r.get("judge") in judge.VERDICTS]
    faithful = [bool(r["faithful"]) for r in rows if isinstance(r.get("faithful"), bool)]
    relevant = [bool(r["relevant"]) for r in rows if isinstance(r.get("relevant"), bool)]
    return {
        "pass_rate": rate(judged),
        "n": len(judged) or None,
        "faithfulness": rate(faithful),
        "faithfulness_n": len(faithful) or None,
        "answer_relevance": rate(relevant),
        "answer_relevance_n": len(relevant) or None,
    }


def bm25_baseline(golden: List[dict], corpus: List[dict], k: Optional[int], outputs: Dict[str, dict]) -> dict:
    """BM25-only retrieval on the same golden set and k; optionally the pipeline's pass rate with BM25 context."""
    out = {"name": "BM25", "recall_at_k": None, "precision_at_k": None, "n": None, "pass_rate": None, "pass_n": None}
    if corpus and k:
        index = BM25(corpus)
        rec, prec = [], []
        for g in golden:
            rel_ids = g.get("relevant_ids") or []
            if not rel_ids:
                continue
            hits = index.search(str(g["question"]), k)
            rec.append(recall_at_k(rel_ids, hits, k))
            prec.append(precision_at_k(rel_ids, hits, k))
        out.update(recall_at_k=mean(rec), precision_at_k=mean(prec), n=len(rec) or None)
    if outputs:
        gen = generation(golden, outputs)
        out.update(pass_rate=gen["pass_rate"], pass_n=gen["n"])
    return out


def latency_cost(golden: List[dict], outputs: Dict[str, dict]) -> dict:
    rows = [outputs[str(g["id"])] for g in golden if str(g["id"]) in outputs]
    lat = [float(r["latency_ms"]) for r in rows if isinstance(r.get("latency_ms"), (int, float))]
    cost = [float(r["cost"]) for r in rows if isinstance(r.get("cost"), (int, float))]
    return {
        "p50_ms": percentile(lat, 50),
        "p95_ms": percentile(lat, 95),
        "latency_n": len(lat) or None,
        "cost_per_query": mean(cost),
        "cost_n": len(cost) or None,
    }


def before_after(data: Path, golden: List[dict], after: Dict[str, dict], k: Optional[int]) -> dict:
    """One fix and its measured delta, on the same golden set and metric."""
    fix = read_json(data / "fix.json")
    out = {"description": fix.get("description"), "metric": fix.get("metric"), "before": None, "after": None, "n": None}
    if not fix.get("before") or fix.get("metric") not in ("pass_rate", "recall_at_k"):
        return out
    before = by_id(read_jsonl(data / fix["before"]))
    if not before or not after:
        return out
    if fix["metric"] == "pass_rate":
        b, a = generation(golden, before), generation(golden, after)
        out.update(before=b["pass_rate"], after=a["pass_rate"], n=a["n"] if a["n"] == b["n"] else None)
    else:
        b, a = retrieval(golden, before, k), retrieval(golden, after, k)
        out.update(before=b["recall_at_k"], after=a["recall_at_k"], n=a["n"] if a["n"] == b["n"] else None)
    return out


def agents_block(data: Path, cfg: dict) -> dict:
    runs = read_jsonl(data / "agent_runs.jsonl")
    ok = [bool(r["success"]) for r in runs if isinstance(r.get("success"), bool)]
    cost = [float(r["cost"]) for r in runs if isinstance(r.get("cost"), (int, float))]
    return {
        "success_rate": rate(ok),
        "n_tasks": len(ok) or None,
        "cost_per_task": mean(cost),
        "cost_n": len(cost) or None,
        "model": cfg.get("model"),
        "conditions": cfg.get("conditions"),
    }


def gym_block(data: Path, cfg: dict) -> dict:
    clips = [
        c
        for c in read_jsonl(data / "gym_clips.jsonl")
        if isinstance(c.get("actual_reps"), int) and isinstance(c.get("predicted_reps"), int)
    ]
    errors = [abs(c["predicted_reps"] - c["actual_reps"]) for c in clips]
    failing = Counter(str(c.get("condition") or "unspecified") for c, e in zip(clips, errors) if e > 0)
    return {
        "mean_abs_error_reps": mean(errors),
        "exact_rate": rate(e == 0 for e in errors),
        "n_clips": len(clips) or None,
        "failure_conditions": [{"condition": k, "clips": v} for k, v in sorted(failing.items(), key=lambda kv: (-kv[1], kv[0]))],
        "model": cfg.get("model"),
        "conditions": cfg.get("conditions"),
    }


# ---------------------------------------------------------------- main


def build(dataset: Path) -> dict:
    data = dataset.parent
    cfg = read_json(data / "run_config.json")
    golden = read_jsonl(dataset)
    validate_golden(golden)
    labels = read_jsonl(data / "human_labels.jsonl")
    validate_labels(labels)
    outputs = by_id(read_jsonl(data / "system_outputs.jsonl"))
    corpus = read_jsonl(data / "corpus.jsonl")
    baseline_outputs = by_id(read_jsonl(data / "baseline_outputs.jsonl"))
    k = cfg.get("k") if isinstance(cfg.get("k"), int) and cfg.get("k") > 0 else None

    verdicts = judge.verdicts(list(outputs.values()))
    paired = [(r["human"], verdicts[str(r["id"])]) for r in labels if str(r["id"]) in verdicts]
    agreement = cohens_kappa([h for h, _ in paired], [j for _, j in paired])

    inputs = [dataset] + [
        data / f
        for f in (
            "human_labels.jsonl",
            "system_outputs.jsonl",
            "corpus.jsonl",
            "baseline_outputs.jsonl",
            "fix.json",
            "run_config.json",
            "agent_runs.jsonl",
            "gym_clips.jsonl",
        )
    ]
    fix = read_json(data / "fix.json")
    if fix.get("before"):
        inputs.append(data / fix["before"])

    return {
        "schema": SCHEMA,
        "command": f"python evals/run.py --dataset {rel(dataset)}",
        "inputs": {rel(p): sha256(p) for p in inputs},
        "measured_on": cfg.get("measured_on"),
        "rag": {
            "golden": {
                "n": len(golden) or None,
                "difficulty": {d: sum(1 for g in golden if g.get("difficulty") == d) for d in DIFFICULTIES} if golden else None,
                "categories": dict(sorted(Counter(str(g["category"]) for g in golden if g.get("category")).items())) or None,
                "selection": cfg.get("golden_selection"),
            },
            "agreement": {
                "kappa": agreement["kappa"] if agreement else None,
                "observed_agreement": agreement["observed"] if agreement else None,
                "n_labels": agreement["n"] if agreement else None,
                "judge": judge.identity(),
            },
            "taxonomy": {
                "modes": taxonomy.count_modes(labels),
                "n_failures": sum(1 for r in labels if r["human"] == "fail") or None,
                "method": cfg.get("taxonomy_method"),
            },
            "retrieval": retrieval(golden, outputs, k),
            "generation": generation(golden, outputs),
            "baseline": bm25_baseline(golden, corpus, k, baseline_outputs),
            "fix": before_after(data, golden, outputs, k),
            "latency_cost": {
                **latency_cost(golden, outputs),
                "currency": cfg.get("currency"),
                "model": cfg.get("generation_model"),
                "hardware": cfg.get("hardware"),
            },
            "pipeline_version": cfg.get("pipeline_version"),
        },
        "agents": agents_block(data, cfg.get("agents") or {}),
        "gym": gym_block(data, cfg.get("gym") or {}),
    }


def show(x: object) -> str:
    return "—" if x is None else str(x)


def table(r: dict) -> str:
    rag = r["rag"]
    rows = [
        ("Golden set size", rag["golden"]["n"], ""),
        ("Judge-human kappa", rag["agreement"]["kappa"], f"n={show(rag['agreement']['n_labels'])} labels"),
        ("Recall@k (pipeline)", rag["retrieval"]["recall_at_k"], f"k={show(rag['retrieval']['k'])}, n={show(rag['retrieval']['n'])}"),
        ("Recall@k (BM25)", rag["baseline"]["recall_at_k"], f"n={show(rag['baseline']['n'])}"),
        ("Answer pass rate (judge)", rag["generation"]["pass_rate"], f"n={show(rag['generation']['n'])}"),
        ("p50 / p95 latency ms", f"{show(rag['latency_cost']['p50_ms'])} / {show(rag['latency_cost']['p95_ms'])}", f"n={show(rag['latency_cost']['latency_n'])}"),
        ("Agent task success", r["agents"]["success_rate"], f"n={show(r['agents']['n_tasks'])} tasks"),
        ("Gym rep-count MAE", r["gym"]["mean_abs_error_reps"], f"n={show(r['gym']['n_clips'])} clips"),
    ]
    w = max(len(a) for a, _, _ in rows)
    return "\n".join(f"{a.ljust(w)}  {show(b):>12}  {c}" for a, b, c in rows)


def main(argv: Optional[List[str]] = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--dataset", type=Path, required=True, help="golden set, e.g. data/golden.jsonl")
    ap.add_argument("--out", type=Path, default=ROOT / "results" / "latest.json")
    args = ap.parse_args(argv)

    result = build(args.dataset)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(table(result))
    print(f"\nwrote {rel(args.out)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
