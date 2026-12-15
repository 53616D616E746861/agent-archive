#!/usr/bin/env python3
"""Estimate lossless gzip savings for a directory of JSON memory records."""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
from pathlib import Path


def human_bytes(value: int) -> str:
    amount = float(value)
    for unit in ("B", "KiB", "MiB", "GiB", "TiB"):
        if amount < 1024 or unit == "TiB":
            return f"{int(amount)} B" if unit == "B" else f"{amount:.1f} {unit}"
        amount /= 1024
    raise AssertionError


def inspect(root: Path, limit: int = 10, compression_level: int = 6) -> dict:
    if not root.is_dir():
        raise ValueError(f"not a directory: {root}")
    rows = []
    for path in sorted(root.rglob("*.json")):
        raw = path.read_bytes()
        try:
            json.loads(raw)
        except (json.JSONDecodeError, UnicodeDecodeError) as error:
            raise ValueError(f"invalid JSON: {path}: {error}") from error
        packed = gzip.compress(raw, compresslevel=compression_level, mtime=0)
        rows.append({
            "path": str(path),
            "raw_bytes": len(raw),
            "gzip_bytes": len(packed),
            "saved_bytes": len(raw) - len(packed),
            "sha256": hashlib.sha256(raw).hexdigest(),
        })
    rows.sort(key=lambda row: (-row["saved_bytes"], row["path"]))
    raw_total = sum(row["raw_bytes"] for row in rows)
    gzip_total = sum(row["gzip_bytes"] for row in rows)
    return {
        "root": str(root.resolve()),
        "files": len(rows),
        "raw_bytes": raw_total,
        "gzip_bytes": gzip_total,
        "saved_bytes": raw_total - gzip_total,
        "saved_percent": round((raw_total - gzip_total) * 100 / raw_total, 1) if raw_total else 0.0,
        "largest_savings": rows[:max(0, limit)],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--level", type=int, choices=range(1, 10), default=6)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        result = inspect(args.directory, args.limit, args.level)
    except ValueError as error:
        parser.error(str(error))
    if args.json:
        print(json.dumps(result, indent=2))
        return 0
    print(f"JSON files: {result['files']}")
    print(f"raw: {human_bytes(result['raw_bytes'])}")
    print(f"gzip estimate: {human_bytes(result['gzip_bytes'])}")
    print(f"lossless saving: {human_bytes(result['saved_bytes'])} ({result['saved_percent']:.1f}%)")
    for row in result["largest_savings"]:
        print(f"  {human_bytes(row['saved_bytes']):>10}  {row['path']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
