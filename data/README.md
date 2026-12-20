# data/ — your eval inputs

Everything the Eval Lab shows is computed from the files in this folder by
`python evals/run.py --dataset data/golden.jsonl`. Formats and the meaning of every field are in
[`evals/README.md`](../evals/README.md). A missing file is fine: its figures stay "Not measured yet" on the
site, which is honest. Never type a number into the site by hand.

| File | What it is | Status |
|---|---|---|
| `golden.jsonl` | 50–100 questions with expected answers, difficulty, category, relevant passage ids | TODO(you): golden set (OWNER-INPUTS item 2) |
| `human_labels.jsonl` | Your pass/fail label for each answer, plus the failure mode on failures | TODO(you): 100 hand labels + failure modes (items 3, 4) |
| `system_outputs.jsonl` | Exported from your real RAG pipeline: retrieved ids, judge verdict, latency, cost | TODO(you): export from the real pipeline |
| `corpus.jsonl` | The passages your pipeline retrieves from (for the BM25 baseline) | TODO(you): corpus export (item 5) |
| `baseline_outputs.jsonl` | Optional: your pipeline run with BM25 retrieval, judged | optional |
| `fix.json` + `outputs_before.jsonl` | One fix and the outputs from before it | TODO(you): one before/after fix |
| `run_config.json` | k, models and versions, hardware, currency, date, how the golden set was chosen | TODO(you): run conditions (item 6) |
| `agent_runs.jsonl` | JobSeeker + JobSubmitter tasks: success, cost | TODO(you): agent task log |
| `gym_clips.jsonl` | Gym Tracker clips: actual vs predicted reps, condition | TODO(you): rep-count clips (only if the tracker counts reps) |

Synthetic rows used by the harness's own tests live in `evals/tests/fixtures/`. They are not data and must
never be copied here.
