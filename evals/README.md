# Eval harness

One command reproduces every number the site's Eval Lab shows:

```
python evals/run.py --dataset data/golden.jsonl
```

(`python3` on macOS.) Python 3.9+, standard library only: no packages, no API key, no network. It prints a
table and writes `results/latest.json`, which the site reads at build time. Re-running it on the same files
gives a byte-identical `results/latest.json`; CI checks that the committed file matches its inputs
(`npm run check:evals`).

## What this harness does and does not do

- It **computes** metrics from files. It does **not** run the RAG pipeline or call the judge model.
- The pipeline and its LLM judge live in the RAG project's own repo. Their real outputs are exported into
  `data/system_outputs.jsonl`, so the numbers here are about the system that was actually built.
- `evals/judge.py` records which judge produced the verdicts (model, prompt version, the prompt itself).
  Until it is filled in, the site does not show the kappa: a kappa is only shown with its judge.
- `evals/baseline_bm25.py` is a real BM25 retriever. It runs here, over `data/corpus.jsonl`.

## Inputs (all in `data/`, all optional)

| File | One row | Used for |
|---|---|---|
| `golden.jsonl` | `{"id","question","expected","difficulty":"easy\|medium\|hard","category","relevant_ids":["p001"]}` | set size, difficulty mix, retrieval metrics |
| `human_labels.jsonl` | `{"id","human":"pass\|fail","mode":"retrieval_miss","note"}` (`mode` on failures) | kappa, failure taxonomy |
| `system_outputs.jsonl` | `{"id","retrieved_ids":[...],"judge":"pass\|fail","faithful":bool,"relevant":bool,"latency_ms":n,"cost":n}` | kappa, retrieval, generation, latency, cost |
| `corpus.jsonl` | `{"id","text"}` | BM25 baseline |
| `baseline_outputs.jsonl` | same shape as `system_outputs.jsonl`, pipeline run with BM25 retrieval | baseline pass rate (optional) |
| `fix.json` | `{"description","metric":"pass_rate\|recall_at_k","before":"outputs_before.jsonl"}` | before/after |
| `run_config.json` | see below | the conditions shown next to every figure |
| `agent_runs.jsonl` | `{"id","task","success":bool,"cost":n}` | agent task success, cost per task |
| `gym_clips.jsonl` | `{"clip","actual_reps":int,"predicted_reps":int,"condition":"low light"}` | rep-count error |

`run_config.json`:

```json
{
  "measured_on": "YYYY-MM-DD",
  "k": 5,
  "golden_selection": "One sentence: how the cases were chosen.",
  "taxonomy_method": "One sentence: e.g. read failures until new modes stopped appearing.",
  "pipeline_version": "git sha or tag of the RAG repo",
  "generation_model": "model id and version",
  "hardware": "where the pipeline ran",
  "currency": "USD or INR",
  "agents": { "model": "...", "conditions": "e.g. 40 tasks, Jan 2027" },
  "gym": { "model": "...", "conditions": "e.g. phone camera, 3 lifters" }
}
```

## How each number is computed

| Figure | Definition | n shown |
|---|---|---|
| Golden set | row count; difficulty and category counts | rows |
| Judge–human agreement | Cohen's kappa, `(p_o − p_e) / (1 − p_e)`, over ids with both a human label and a judge verdict; undefined (not shown) when `p_e = 1` | labelled ids |
| Failure taxonomy | count of `mode` over human `fail` labels, most frequent first | failures |
| Recall@k | mean over golden rows with `relevant_ids` of `|relevant ∩ top-k| / |relevant|` | rows scored |
| Context precision | precision@k: mean of `|relevant ∩ top-k| / k` (not rank-weighted) | rows scored |
| Answer pass rate | share of golden rows the judge passed | judged rows |
| Faithfulness, answer relevance | share of `true` among rows that carry the binary field | rows with the field |
| BM25 baseline | same golden rows, same k, same recall@k and precision@k, BM25 (k1 1.5, b 0.75) over the corpus | rows scored |
| Before/after | the fix's metric on `outputs_before.jsonl` vs `system_outputs.jsonl`, same golden set; shown only when both cover the same n | rows |
| p50 / p95 latency | nearest-rank percentile of `latency_ms` (no interpolation) | queries with a latency |
| Cost per query | mean of `cost` | queries with a cost |
| Agent task success | share of `success: true`; cost per task is the mean of `cost` | tasks |
| Rep-count error | mean absolute error of `predicted_reps − actual_reps`; exact-count rate; conditions of clips that missed | clips |

Similarity metrics such as ROUGE or BERTScore are deliberately not computed: they are not evidence that the
system answers correctly.

## Tests

```
python3 -m unittest discover -s evals/tests
```

The tests use made-up rows in `evals/tests/fixtures/` (labelled synthetic). They check kappa against a
hand-worked example, the percentile and retrieval definitions, BM25 ranking, every block end to end, that no
data gives null (never 0), and that output is byte-identical across runs.
