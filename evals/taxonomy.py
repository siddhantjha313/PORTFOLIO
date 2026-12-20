"""Failure taxonomy: named failure modes with counts, from your hand labels.

Method (OWNER-INPUTS item 4): read the failing answers, name the recurring modes, and keep reading until new
modes stop appearing. Record the mode on each failing row of data/human_labels.jsonl:

    {"id": "g014", "human": "fail", "mode": "retrieval_miss", "note": "optional"}

Modes are whatever you name them; the harness only counts them. Optional one-line descriptions go below and
are shown on the site next to the count.
"""

from __future__ import annotations

from collections import Counter
from typing import Dict, List

# Optional: mode -> one-line description, e.g. "retrieval_miss": "the right passage was not retrieved".
DESCRIPTIONS: Dict[str, str] = {}


def count_modes(labels: List[dict]) -> List[dict]:
    """Failure modes of the human-labelled failures, most frequent first (ties alphabetical)."""
    counts = Counter(str(r["mode"]) for r in labels if r.get("human") == "fail" and r.get("mode"))
    return [
        {"mode": m, "count": c, "description": DESCRIPTIONS.get(m)}
        for m, c in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))
    ]
