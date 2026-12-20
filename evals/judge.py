"""The LLM judge: its identity and its verdicts.

This harness does NOT call a model. The judge that the site says was validated is the one in your RAG
pipeline, so its verdicts are exported from that pipeline into data/system_outputs.jsonl (field "judge":
"pass" | "fail"). Writing a new judge here would validate a different judge than the one you built.

Paste the real prompt and its version below so the exact judge behind every number is versioned in the repo.
Until then the site shows the kappa as "Not measured yet": a kappa is only shown with its judge.
"""

from __future__ import annotations

from typing import Dict, List

# TODO(you): the judge model and version, exactly as used, e.g. the API model id.
JUDGE_MODEL = ""

# TODO(you): bump this whenever the prompt below changes; results record which version produced them.
PROMPT_VERSION = ""

# TODO(you): paste the judge prompt your pipeline actually uses. Binary verdict: pass or fail.
PROMPT = """
"""

VERDICTS = ("pass", "fail")


def identity() -> Dict[str, object]:
    """What the results file records about the judge. Empty fields become null (shown as "To confirm")."""
    return {
        "model": JUDGE_MODEL.strip() or None,
        "prompt_version": PROMPT_VERSION.strip() or None,
        "prompt_in_repo": bool(PROMPT.strip()),
    }


def verdicts(outputs: List[dict]) -> Dict[str, str]:
    """id -> judge verdict, from the exported pipeline outputs. Rejects anything that is not pass/fail."""
    out: Dict[str, str] = {}
    for row in outputs:
        v = row.get("judge")
        if v is None:
            continue
        if v not in VERDICTS:
            raise ValueError(f"{row.get('id')}: judge verdict must be pass or fail, got {v!r}")
        out[str(row["id"])] = v
    return out
