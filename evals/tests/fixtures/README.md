# Synthetic test fixtures — not measurements

Made-up rows that exercise `evals/run.py` in `evals/tests/test_evals.py`. They are not data from any real
system, the site never reads them, and `results/latest.json` must never be produced from them
(`tests/unit/evals.test.ts` fails if it is).
