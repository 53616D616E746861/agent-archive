#!/usr/bin/env python3
"""Find or hard-link exact duplicate files in an immutable archive tree."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
from collections import defaultdict
from pathlib import Path


def digest(path: Path) -> bytes:
    h = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            h.update(chunk)
    return h.digest()


def scan(root: Path) -> tuple[list[tuple[Path, list[Path]]], dict[str, int]]:
    by_size: dict[int, list[Path]] = defaultdict(list)
    files = 0
    logical = 0
    for path in sorted(root.rglob("*")):
        if path.is_symlink() or not path.is_file():
            continue
        size = path.stat().st_size
        files += 1
        logical += size
        if size:
            by_size[size].append(path)

    groups: list[tuple[Path, list[Path]]] = []
    reclaimable = 0
    for size, candidates in by_size.items():
        if len(candidates) < 2:
            continue
        by_hash: dict[bytes, list[Path]] = defaultdict(list)
        for path in candidates:
            by_hash[digest(path)].append(path)
        for matches in by_hash.values():
            # Existing hard links already share storage and need no action.
            by_inode: dict[tuple[int, int], list[Path]] = defaultdict(list)
            for path in matches:
                st = path.stat()
                by_inode[(st.st_dev, st.st_ino)].append(path)
            if len(by_inode) > 1:
                canonical = matches[0]
                replacements = [paths[0] for paths in list(by_inode.values())[1:]]
                groups.append((canonical, replacements))
                reclaimable += size * len(replacements)
    return groups, {"files": files, "logical_bytes": logical, "reclaimable_bytes": reclaimable}


def weave(groups: list[tuple[Path, list[Path]]]) -> int:
    linked = 0
    for canonical, replacements in groups:
        for target in replacements:
            if canonical.stat().st_dev != target.stat().st_dev:
                continue
            temporary = target.with_name(target.name + ".archive-weave-tmp")
            try:
                os.link(canonical, temporary)
                os.replace(temporary, target)
                linked += 1
            finally:
                temporary.unlink(missing_ok=True)
    return linked


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("--apply", action="store_true", help="replace duplicates with hard links")
    args = parser.parse_args()
    root = args.root.resolve()
    if not root.is_dir():
        parser.error(f"not a directory: {root}")
    groups, summary = scan(root)
    summary.update({"groups": len(groups), "mode": "apply" if args.apply else "audit", "linked": 0})
    if args.apply:
        summary["linked"] = weave(groups)
    print(json.dumps(summary, indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
