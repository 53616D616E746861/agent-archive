#!/usr/bin/env python3
"""Show a bounded, useful map of a noisy Git worktree."""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import subprocess
import sys


def parse_porcelain(raw: bytes) -> list[tuple[str, str]]:
    """Return (XY, path) pairs from `git status --porcelain=v1 -z`."""
    fields = raw.split(b"\0")
    out: list[tuple[str, str]] = []
    i = 0
    while i < len(fields) and fields[i]:
        field = fields[i]
        if len(field) < 4 or field[2:3] != b" ":
            raise ValueError("unexpected porcelain record")
        status = field[:2].decode("ascii", "replace")
        path = os.fsdecode(field[3:])
        out.append((status, path))
        i += 1
        if "R" in status or "C" in status:
            i += 1  # v1 -z follows the destination with the source path
    return out


def section(path: str) -> str:
    head = Path(path).parts
    return head[0] if len(head) > 1 else "(root)"


def mtime(root: Path, path: str) -> float:
    try:
        return (root / path).stat().st_mtime
    except OSError:
        return -1


def untracked_group(path: str) -> str:
    """Collapse files into a useful project-sized unit without hiding root files."""
    parts = Path(path).parts
    if len(parts) <= 1:
        return path
    if len(parts) == 2:
        return f"{parts[0]}/{parts[1]}"
    return f"{parts[0]}/{parts[1]}/"


def ranked_untracked_groups(
    entries: list[tuple[str, str]], root: Path, limit: int, order: str = "newest"
) -> list[tuple[str, int, str]]:
    groups: dict[str, list[str]] = {}
    for status, path in entries:
        if status == "??":
            groups.setdefault(untracked_group(path), []).append(path)
    ranked = []
    for group, paths in groups.items():
        latest = max(paths, key=lambda path: (mtime(root, path), path))
        ranked.append((group, len(paths), latest))
    direction = -1 if order == "newest" else 1
    return sorted(ranked, key=lambda item: (direction * mtime(root, item[2]), item[0]))[:limit]


def exclude_untracked_prefixes(
    entries: list[tuple[str, str]], prefixes: list[str]
) -> tuple[list[tuple[str, str]], int]:
    """Exclude matching untracked paths while never hiding tracked changes."""
    normalized = [prefix.strip("/") for prefix in prefixes if prefix.strip("/")]
    kept: list[tuple[str, str]] = []
    excluded = 0
    for status, path in entries:
        matches = status == "??" and any(
            path == prefix or path.startswith(prefix + "/") for prefix in normalized
        )
        if matches:
            excluded += 1
        else:
            kept.append((status, path))
    return kept, excluded


def render(entries: list[tuple[str, str]], root: Path, untracked_limit: int, order: str = "newest") -> str:
    tracked = [(s, p) for s, p in entries if s != "??"]
    untracked = [(s, p) for s, p in entries if s == "??"]
    counts: dict[str, list[int]] = {}
    for status, path in entries:
        bucket = counts.setdefault(section(path), [0, 0])
        bucket[1 if status == "??" else 0] += 1

    lines = [f"Worktree: {len(tracked)} tracked, {len(untracked)} untracked", "", "By area (tracked / untracked):"]
    for area, (t_count, u_count) in sorted(counts.items(), key=lambda item: (-(sum(item[1])), item[0])):
        lines.append(f"  {area}: {t_count} / {u_count}")

    if tracked:
        lines.extend(["", "Tracked changes:"])
        lines.extend(f"  {status} {path}" for status, path in tracked)

    if untracked:
        ranked = ranked_untracked_groups(untracked, root, untracked_limit, order)
        total_groups = len({untracked_group(path) for _, path in untracked})
        heading = order.capitalize()
        lines.extend(["", f"{heading} untracked groups ({len(ranked)} of {total_groups}; {len(untracked)} files total):"])
        for group, count, latest in ranked:
            suffix = f" ({count} files; latest {latest})" if count > 1 else ""
            lines.append(f"  {group}{suffix}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--untracked",
        "--limit",
        dest="untracked",
        type=int,
        default=12,
        metavar="GROUPS",
        help="number of ranked untracked groups to show (default: 12)",
    )
    parser.add_argument(
        "--order",
        choices=("newest", "oldest"),
        default="newest",
        help="rank untracked groups by their newest member (default: newest)",
    )
    parser.add_argument(
        "--exclude-untracked",
        action="append",
        default=[],
        metavar="PREFIX",
        help="omit untracked paths at PREFIX (repeatable; tracked changes are never hidden)",
    )
    args = parser.parse_args()
    if args.untracked < 0:
        parser.error("--untracked must be non-negative")
    try:
        root = Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip())
        raw = subprocess.check_output(["git", "status", "--porcelain=v1", "-z", "--untracked-files=all"], cwd=root)
        entries, excluded = exclude_untracked_prefixes(parse_porcelain(raw), args.exclude_untracked)
        print(render(entries, root, args.untracked, args.order))
        if excluded:
            prefixes = ", ".join(prefix.strip("/") for prefix in args.exclude_untracked if prefix.strip("/"))
            print(f"\nExcluded {excluded} untracked paths by prefix: {prefixes}")
    except (subprocess.CalledProcessError, ValueError) as exc:
        print(f"worktree-compass: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
