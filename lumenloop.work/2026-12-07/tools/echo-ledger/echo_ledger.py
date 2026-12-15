#!/usr/bin/env python3
"""Find claim-like sentences that may need to be revised together."""
from __future__ import annotations

import argparse
import re
from dataclasses import dataclass
from pathlib import Path

WORDS = re.compile(r"[a-z0-9]+(?:'[a-z]+)?", re.I)
SENTENCE_END = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9])")
STOP = set("a an and are as at be been but by for from had has have he her hers him his i if in into is it its me my no not of on or our ours she so than that the their theirs them they this to was we were what when where which who will with you your yours".split())


def term(word: str) -> str:
    """Apply a deliberately small, inspectable English suffix normalisation."""
    word = word.lower()
    if len(word) > 5 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 4 and word.endswith("s") and not word.endswith("ss"):
        word = word[:-1]
    if len(word) > 6 and word.endswith("ing"):
        word = word[:-3]
        if len(word) > 3 and word[-1] == word[-2]:
            word = word[:-1]
        return word
    if len(word) > 5 and word.endswith("ed"):
        word = word[:-2]
        if len(word) > 3 and word[-1] == word[-2]:
            word = word[:-1]
        return word
    return word


@dataclass(frozen=True)
class Sentence:
    line: int
    text: str
    terms: frozenset[str]


def sentences(text: str) -> list[Sentence]:
    found: list[Sentence] = []
    in_fence = False
    for line_no, raw in enumerate(text.splitlines(), 1):
        if re.match(r"^\s{0,3}(`{3,}|~{3,})", raw):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        line = re.sub(r"^\s{0,3}(?:#{1,6}|[-*+] |\d+[.)] )\s*", "", raw).strip()
        if not line:
            continue
        for part in SENTENCE_END.split(line):
            clean = re.sub(r"\[([^]]+)]\([^)]*\)", r"\1", part).strip()
            terms = frozenset(term(w) for w in WORDS.findall(clean) if len(w) > 2 and w.lower() not in STOP)
            if len(terms) >= 4:
                found.append(Sentence(line_no, clean, terms))
    return found


def similarity(a: Sentence, b: Sentence) -> float:
    return len(a.terms & b.terms) / len(a.terms | b.terms)


def echoes(text: str, threshold: float = 0.30) -> list[tuple[float, Sentence, Sentence]]:
    items = sentences(text)
    pairs = []
    for index, first in enumerate(items):
        for second in items[index + 1:]:
            if first.line == second.line:
                continue
            score = similarity(first, second)
            if score >= threshold:
                pairs.append((score, first, second))
    return sorted(pairs, key=lambda pair: (-pair[0], pair[1].line, pair[2].line))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("document", type=Path)
    parser.add_argument("--threshold", type=float, default=0.30)
    args = parser.parse_args()
    if not 0 < args.threshold <= 1:
        parser.error("--threshold must be greater than 0 and at most 1")
    pairs = echoes(args.document.read_text(encoding="utf-8"), args.threshold)
    if not pairs:
        print("No claim echoes found.")
        return 0
    for score, first, second in pairs:
        print(f"{score:.0%} echo · lines {first.line} ↔ {second.line}")
        print(f"  {first.text}")
        print(f"  {second.text}\n")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
