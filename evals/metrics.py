"""Metric functions for the eval harness. Standard library only, deterministic, no network.

Every function returns None when its input is empty, so a missing measurement is never shown as 0.
"""

from __future__ import annotations

import math
from typing import Iterable, Optional, Sequence


def cohens_kappa(a: Sequence[str], b: Sequence[str]) -> Optional[dict]:
    """Cohen's kappa between two raters over the same items (any label set, e.g. pass/fail).

    Returns {"kappa", "observed", "expected", "n"} or None if there are no items. kappa is None when the
    chance agreement is 1 (both raters used a single identical label), where kappa is undefined.
    """
    if len(a) != len(b):
        raise ValueError("raters must label the same items")
    n = len(a)
    if n == 0:
        return None
    labels = sorted(set(a) | set(b))
    observed = sum(1 for x, y in zip(a, b) if x == y) / n
    expected = sum((a.count(lbl) / n) * (b.count(lbl) / n) for lbl in labels)
    kappa = None if math.isclose(expected, 1.0) else (observed - expected) / (1 - expected)
    return {"kappa": _r(kappa), "observed": _r(observed), "expected": _r(expected), "n": n}


def percentile(values: Iterable[float], p: float) -> Optional[float]:
    """Nearest-rank percentile (no interpolation): the smallest value with at least p% of values <= it."""
    xs = sorted(values)
    if not xs:
        return None
    rank = max(1, math.ceil(p / 100 * len(xs)))
    return xs[rank - 1]


def mean(values: Iterable[float]) -> Optional[float]:
    xs = list(values)
    return _r(sum(xs) / len(xs)) if xs else None


def rate(flags: Iterable[bool]) -> Optional[float]:
    """Share of True values, or None for no values."""
    xs = list(flags)
    return _r(sum(1 for x in xs if x) / len(xs)) if xs else None


def recall_at_k(relevant: Sequence[str], retrieved: Sequence[str], k: int) -> Optional[float]:
    """|relevant ∩ top-k retrieved| / |relevant|. None when the item has no relevant ids."""
    if not relevant:
        return None
    top = set(retrieved[:k])
    return len(set(relevant) & top) / len(set(relevant))


def precision_at_k(relevant: Sequence[str], retrieved: Sequence[str], k: int) -> Optional[float]:
    """|relevant ∩ top-k retrieved| / k: the share of the context window that is relevant."""
    if not relevant or k <= 0:
        return None
    return len(set(relevant) & set(retrieved[:k])) / k


def _r(x: Optional[float]) -> Optional[float]:
    """Round for stable JSON output (re-running on the same data gives a byte-identical file)."""
    return None if x is None else round(x, 4)
