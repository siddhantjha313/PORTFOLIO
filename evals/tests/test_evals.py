"""Tests for the eval harness. Run: python3 -m unittest discover -s evals/tests -t .

Every expected value below was worked out by hand from the synthetic fixtures (evals/tests/fixtures), which
are made-up rows, not measurements.
"""

from __future__ import annotations

import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import run  # noqa: E402
from baseline_bm25 import BM25  # noqa: E402
from metrics import cohens_kappa, percentile, precision_at_k, recall_at_k  # noqa: E402

FIXTURES = HERE / "fixtures"


class Metrics(unittest.TestCase):
    def test_kappa_textbook_example(self) -> None:
        # 50 items: both yes 20, A yes / B no 5, A no / B yes 10, both no 15.
        # p_o = 35/50 = 0.70; p_e = 0.5*0.6 + 0.5*0.4 = 0.50; kappa = 0.20/0.50 = 0.40.
        a = ["y"] * 20 + ["y"] * 5 + ["n"] * 10 + ["n"] * 15
        b = ["y"] * 20 + ["n"] * 5 + ["y"] * 10 + ["n"] * 15
        k = cohens_kappa(a, b)
        self.assertEqual(k, {"kappa": 0.4, "observed": 0.7, "expected": 0.5, "n": 50})

    def test_kappa_perfect_and_undefined(self) -> None:
        self.assertEqual(cohens_kappa(["pass", "fail"], ["pass", "fail"])["kappa"], 1.0)
        self.assertIsNone(cohens_kappa(["pass", "pass"], ["pass", "pass"])["kappa"])  # chance agreement is 1
        self.assertIsNone(cohens_kappa([], []))

    def test_percentile_nearest_rank(self) -> None:
        xs = [100, 200, 300, 400]
        self.assertEqual(percentile(xs, 50), 200)
        self.assertEqual(percentile(xs, 95), 400)
        self.assertIsNone(percentile([], 50))

    def test_recall_and_precision_at_k(self) -> None:
        self.assertEqual(recall_at_k(["a", "b"], ["a", "c", "b"], 2), 0.5)
        self.assertEqual(precision_at_k(["a", "b"], ["a", "c", "b"], 2), 0.5)
        self.assertIsNone(recall_at_k([], ["a"], 2))

    def test_bm25_ranks_the_matching_passage_first(self) -> None:
        index = BM25([{"id": "x", "text": "cats and dogs"}, {"id": "y", "text": "retrieval with faiss"}])
        self.assertEqual(index.search("faiss retrieval", 2), ["y"])
        self.assertEqual(index.search("nothing matches", 2), [])


class Harness(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp)

    def run_on(self, data: Path) -> dict:
        out = self.tmp / "latest.json"
        run.main(["--dataset", str(data / "golden.jsonl"), "--out", str(out)])
        return json.loads(out.read_text())

    def test_every_block_from_the_fixtures(self) -> None:
        r = self.run_on(FIXTURES)
        rag = r["rag"]
        self.assertEqual(rag["golden"]["n"], 4)
        self.assertEqual(rag["golden"]["difficulty"], {"easy": 1, "medium": 1, "hard": 2})
        self.assertEqual(rag["agreement"]["kappa"], 0.5)  # p_o 0.75, p_e 0.5
        self.assertEqual(rag["agreement"]["n_labels"], 4)
        self.assertEqual([m["mode"] for m in rag["taxonomy"]["modes"]], ["retrieval_miss", "wrong_granularity"])
        self.assertEqual(rag["taxonomy"]["modes"][0]["count"], 2)
        self.assertEqual(rag["retrieval"], {"k": 2, "recall_at_k": 0.625, "precision_at_k": 0.375, "n": 4})
        self.assertEqual(rag["generation"]["pass_rate"], 0.5)
        self.assertEqual(rag["generation"]["faithfulness"], 0.6667)
        self.assertEqual(rag["generation"]["faithfulness_n"], 3)
        self.assertEqual(rag["baseline"]["recall_at_k"], 0.625)
        self.assertEqual(rag["fix"]["before"], 0.25)
        self.assertEqual(rag["fix"]["after"], 0.5)
        self.assertEqual(rag["latency_cost"]["p50_ms"], 200)
        self.assertEqual(rag["latency_cost"]["p95_ms"], 400)
        self.assertEqual(rag["latency_cost"]["cost_per_query"], 0.003)
        self.assertEqual(r["agents"]["success_rate"], 0.5)
        self.assertEqual(r["gym"]["mean_abs_error_reps"], 1.0)
        self.assertEqual(r["gym"]["failure_conditions"], [{"condition": "low light", "clips": 2}])

    def test_no_data_means_null_never_zero(self) -> None:
        data = self.tmp / "data"
        data.mkdir()
        r = self.run_on(data)
        self.assertIsNone(r["rag"]["golden"]["n"])
        self.assertIsNone(r["rag"]["agreement"]["kappa"])
        self.assertIsNone(r["rag"]["retrieval"]["recall_at_k"])
        self.assertIsNone(r["rag"]["latency_cost"]["p50_ms"])
        self.assertIsNone(r["agents"]["success_rate"])
        self.assertIsNone(r["gym"]["mean_abs_error_reps"])
        self.assertEqual(r["rag"]["taxonomy"]["modes"], [])

    def test_same_data_gives_a_byte_identical_file(self) -> None:
        a, b = self.tmp / "a.json", self.tmp / "b.json"
        run.main(["--dataset", str(FIXTURES / "golden.jsonl"), "--out", str(a)])
        run.main(["--dataset", str(FIXTURES / "golden.jsonl"), "--out", str(b)])
        self.assertEqual(a.read_bytes(), b.read_bytes())

    def test_bad_labels_are_rejected(self) -> None:
        data = self.tmp / "data"
        data.mkdir()
        (data / "golden.jsonl").write_text('{"id":"x","question":"q"}\n')
        (data / "human_labels.jsonl").write_text('{"id":"x","human":"maybe"}\n')
        with self.assertRaises(SystemExit):
            run.build(data / "golden.jsonl")


if __name__ == "__main__":
    unittest.main()
