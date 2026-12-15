#!/usr/bin/env python3
"""Inspect chosen parts of a JSON document without accidentally dumping it all."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any


def decode_pointer(pointer: str) -> list[str]:
    if pointer == "":
        return []
    if not pointer.startswith("/"):
        raise ValueError("JSON Pointers must be empty or begin with /")
    return [part.replace("~1", "/").replace("~0", "~") for part in pointer[1:].split("/")]


def resolve(value: Any, pointer: str) -> Any:
    current = value
    for part in decode_pointer(pointer):
        if isinstance(current, dict):
            if part not in current:
                raise KeyError(f"object has no key {part!r}")
            current = current[part]
        elif isinstance(current, list):
            if not part.isdecimal():
                raise KeyError(f"array index is not a non-negative integer: {part!r}")
            index = int(part)
            if index >= len(current):
                raise IndexError(f"array index {index} is outside 0..{len(current) - 1}")
            current = current[index]
        else:
            raise KeyError(f"cannot descend through {type(current).__name__}")
    return current


def clipped(value: Any, max_chars: int) -> str:
    rendered = json.dumps(value, ensure_ascii=False)
    if len(rendered) <= max_chars:
        return rendered
    return rendered[: max_chars - 1] + "…"


def describe(value: Any, max_items: int, max_chars: int) -> str:
    if isinstance(value, dict):
        keys = list(value)
        shown = keys[:max_items]
        suffix = f", … +{len(keys) - len(shown)}" if len(keys) > len(shown) else ""
        return f"object({len(keys)} keys): " + ", ".join(clipped(k, max_chars) for k in shown) + suffix
    if isinstance(value, list):
        shown = value[:max_items]
        parts = [f"[{i}] {type(item).__name__}: {clipped(item, max_chars)}" for i, item in enumerate(shown)]
        if len(value) > len(shown):
            parts.append(f"… +{len(value) - len(shown)} items")
        return f"array({len(value)} items)" + ("\n  " + "\n  ".join(parts) if parts else "")
    return f"{type(value).__name__}: {clipped(value, max_chars)}"


def parser() -> argparse.ArgumentParser:
    result = argparse.ArgumentParser(description=__doc__)
    result.add_argument("file", help="JSON file, or - for standard input")
    result.add_argument("pointers", nargs="*", default=[""], help="RFC 6901 JSON Pointers; default: root")
    result.add_argument("--max-items", type=int, default=8, help="maximum keys or array items shown (default: 8)")
    result.add_argument("--max-chars", type=int, default=120, help="maximum characters per displayed value (default: 120)")
    return result


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    if args.max_items < 1 or args.max_chars < 2:
        print("state-sipper: limits must be positive (--max-chars must be at least 2)", file=sys.stderr)
        return 2
    try:
        raw = sys.stdin.read() if args.file == "-" else Path(args.file).read_text(encoding="utf-8")
        document = json.loads(raw)
    except (OSError, json.JSONDecodeError) as exc:
        print(f"state-sipper: could not read JSON: {exc}", file=sys.stderr)
        return 2

    failed = False
    for pointer in args.pointers:
        label = pointer or "/"
        try:
            value = resolve(document, pointer)
            print(f"{label} — {describe(value, args.max_items, args.max_chars)}")
        except (ValueError, KeyError, IndexError) as exc:
            failed = True
            print(f"{label} — ERROR: {exc}", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
