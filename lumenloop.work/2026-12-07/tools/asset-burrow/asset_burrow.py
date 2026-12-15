#!/usr/bin/env python3
"""Find heavyweight files and repeated build-tree payloads without dependencies."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def inspect(roots: list[Path], limit: int = 10) -> dict:
    resolved = [root.resolve() for root in roots]
    if len(set(resolved)) != len(resolved):
        raise ValueError("each root must identify a different directory")
    files = []
    by_relative: dict[str, list[dict]] = {}
    for root in roots:
        for path in sorted(p for p in root.rglob("*") if p.is_file()):
            item = {"root": str(root), "relative": path.relative_to(root).as_posix(),
                    "bytes": path.stat().st_size, "path": str(path)}
            files.append(item)
            by_relative.setdefault(item["relative"], []).append(item)

    duplicates = []
    for relative, candidates in sorted(by_relative.items()):
        if len(candidates) < 2 or len({c["bytes"] for c in candidates}) != 1:
            continue
        hashes = {digest(Path(c["path"])) for c in candidates}
        if len(hashes) == 1:
            duplicates.append({"relative": relative, "bytes_each": candidates[0]["bytes"],
                               "copies": len(candidates), "wasted_bytes":
                               candidates[0]["bytes"] * (len(candidates) - 1)})
    return {
        "roots": [{"path": str(r), "bytes": sum(f["bytes"] for f in files if f["root"] == str(r)),
                   "files": sum(f["root"] == str(r) for f in files)} for r in roots],
        "largest": sorted(files, key=lambda x: (-x["bytes"], x["path"]))[:limit],
        "identical_relative_files": duplicates,
        "duplicate_bytes": sum(d["wasted_bytes"] for d in duplicates),
    }


def human_bytes(value: int) -> str:
    units = ["B", "KiB", "MiB", "GiB"]
    amount = float(value)
    for unit in units:
        if amount < 1024 or unit == units[-1]:
            return f"{amount:.1f} {unit}" if unit != "B" else f"{int(amount)} B"
        amount /= 1024
    raise AssertionError


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("roots", nargs="+", type=Path)
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    missing = [str(r) for r in args.roots if not r.is_dir()]
    if missing:
        parser.error("not a directory: " + ", ".join(missing))
    try:
        result = inspect(args.roots, max(0, args.limit))
    except ValueError as error:
        parser.error(str(error))
    if args.json:
        print(json.dumps(result, indent=2))
        return 0
    for root in result["roots"]:
        print(f"{root['path']}: {root['files']} files, {human_bytes(root['bytes'])}")
    print(f"identical relative-path payload: {human_bytes(result['duplicate_bytes'])}")
    for item in result["largest"]:
        print(f"  {human_bytes(item['bytes']):>10}  {item['path']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
