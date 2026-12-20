"""No-LLM retrieval baseline: Okapi BM25 over your corpus (data/corpus.jsonl).

Runs on the same golden set as the full pipeline and is scored with the same retrieval metrics
(recall@k, precision@k), so the comparison on the site is like for like.

Corpus format, one passage per line:  {"id": "p001", "text": "..."}
"""

from __future__ import annotations

import math
import re
from collections import Counter
from typing import Dict, List, Sequence

TOKEN = re.compile(r"[a-z0-9]+")


def tokenize(text: str) -> List[str]:
    return TOKEN.findall(text.lower())


class BM25:
    """Okapi BM25 with the usual defaults (k1=1.5, b=0.75). Ties break by passage id, so runs are stable."""

    def __init__(self, passages: Sequence[dict], k1: float = 1.5, b: float = 0.75) -> None:
        self.ids = [str(p["id"]) for p in passages]
        self.docs = [Counter(tokenize(str(p["text"]))) for p in passages]
        self.lengths = [sum(d.values()) for d in self.docs]
        self.avg_len = (sum(self.lengths) / len(self.lengths)) if self.lengths else 0.0
        self.k1, self.b = k1, b
        df: Dict[str, int] = Counter()
        for d in self.docs:
            df.update(d.keys())
        n = len(self.docs)
        self.idf = {t: math.log(1 + (n - f + 0.5) / (f + 0.5)) for t, f in df.items()}

    def score(self, query: str, i: int) -> float:
        doc, length = self.docs[i], self.lengths[i]
        s = 0.0
        for t in set(tokenize(query)):
            f = doc.get(t, 0)
            if not f:
                continue
            norm = f + self.k1 * (1 - self.b + self.b * length / (self.avg_len or 1))
            s += self.idf.get(t, 0.0) * f * (self.k1 + 1) / norm
        return s

    def search(self, query: str, k: int) -> List[str]:
        scored = [(self.score(query, i), self.ids[i]) for i in range(len(self.ids))]
        scored.sort(key=lambda x: (-x[0], x[1]))
        return [pid for s, pid in scored[:k] if s > 0]
