#!/usr/bin/env python3
"""Keep an append-only text log beneath a byte budget, retaining its newest lines."""

from __future__ import annotations

import argparse
import os
from pathlib import Path


def bound_log(path: Path, max_bytes: int, keep_bytes: int) -> bool:
    if keep_bytes <= 0 or max_bytes < keep_bytes:
        raise ValueError("require 0 < keep_bytes <= max_bytes")
    try:
        size = path.stat().st_size
    except FileNotFoundError:
        return False
    if size <= max_bytes:
        return False

    with path.open("rb") as source:
        source.seek(max(0, size - keep_bytes))
        tail = source.read()
    if size > keep_bytes:
        newline = tail.find(b"\n")
        tail = tail[newline + 1 :] if newline >= 0 else b""

    temporary = path.with_name(f".{path.name}.bounded-{os.getpid()}")
    try:
        temporary.write_bytes(tail)
        os.chmod(temporary, path.stat().st_mode)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", type=Path)
    parser.add_argument("--max-bytes", type=int, default=5 * 1024 * 1024)
    parser.add_argument("--keep-bytes", type=int, default=1024 * 1024)
    args = parser.parse_args()
    bound_log(args.path, args.max_bytes, args.keep_bytes)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
