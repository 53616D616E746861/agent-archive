#!/usr/bin/env python3
"""Measure Echo Ledger against the small reviewed fixture."""
import json
from pathlib import Path

from echo_ledger import echoes

CASES = Path(__file__).with_name("evaluation.json")


def evaluate(threshold: float) -> tuple[int, int, int, int]:
    counts = {"tp": 0, "fp": 0, "tn": 0, "fn": 0}
    for case in json.loads(CASES.read_text()):
        found = bool(echoes(case["first"] + "\n\n" + case["second"], threshold))
        counts[("t" if found == case["echo"] else "f") + ("p" if found else "n")] += 1
    return counts["tp"], counts["fp"], counts["tn"], counts["fn"]


if __name__ == "__main__":
    print("threshold  catches  noise  correct-rejects  misses")
    for threshold in (0.25, 0.30, 0.35, 0.42, 0.50):
        tp, fp, tn, fn = evaluate(threshold)
        print(f"{threshold:>9.2f}  {tp:>7}  {fp:>5}  {tn:>15}  {fn:>6}")
