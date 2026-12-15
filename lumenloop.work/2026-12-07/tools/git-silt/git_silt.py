#!/usr/bin/env python3
"""Measure loose Git objects and separate reachable history from removable silt."""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path


def git(repo: Path, *args: str, input_text: str | None = None) -> str:
    result = subprocess.run(
        ["git", "-C", str(repo), *args], input=input_text, text=True,
        stdout=subprocess.PIPE, stderr=subprocess.PIPE,
    )
    if result.returncode:
        raise RuntimeError(result.stderr.strip() or "git command failed")
    return result.stdout


def human_bytes(value: int) -> str:
    amount = float(value)
    for unit in ("B", "KiB", "MiB", "GiB", "TiB"):
        if amount < 1024 or unit == "TiB":
            return f"{int(amount)} B" if unit == "B" else f"{amount:.1f} {unit}"
        amount /= 1024
    raise AssertionError


def inspect(repo: Path, limit: int = 10) -> dict:
    common = Path(git(repo, "rev-parse", "--git-common-dir").strip())
    if not common.is_absolute():
        common = (repo / common).resolve()
    object_dir = common / "objects"
    loose: list[tuple[str, Path]] = []
    garbage: list[dict] = []
    for directory in sorted(object_dir.glob("[0-9a-f][0-9a-f]")):
        for path in sorted(directory.iterdir()):
            if len(path.name) == 38 and all(c in "0123456789abcdef" for c in path.name):
                loose.append((directory.name + path.name, path))
            elif path.is_file():
                garbage.append({"path": str(path), "disk_bytes": path.stat().st_size})

    reachable = {
        line.split(" ", 1)[0]
        for line in git(repo, "rev-list", "--objects", "--all", "--reflog").splitlines()
        if line
    }
    details: list[dict] = []
    if loose:
        spec = "%(objectname) %(objecttype) %(objectsize) %(objectsize:disk)"
        output = git(repo, "cat-file", f"--batch-check={spec}",
                     input_text="".join(oid + "\n" for oid, _ in loose))
        paths = {oid: path for oid, path in loose}
        for line in output.splitlines():
            oid, kind, logical, disk = line.split()
            details.append({
                "oid": oid, "type": kind, "logical_bytes": int(logical),
                "disk_bytes": int(disk), "reachable": oid in reachable,
                "object_path": str(paths[oid]),
            })
    details.sort(key=lambda item: (-item["disk_bytes"], item["oid"]))
    unreachable = [item for item in details if not item["reachable"]]
    return {
        "repository": str(repo.resolve()),
        "loose_objects": len(details),
        "loose_disk_bytes": sum(x["disk_bytes"] for x in details),
        "loose_logical_bytes": sum(x["logical_bytes"] for x in details),
        "unreachable_loose_objects": len(unreachable),
        "unreachable_loose_disk_bytes": sum(x["disk_bytes"] for x in unreachable),
        "garbage": garbage,
        "largest": details[:max(0, limit)],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repository", nargs="?", type=Path, default=Path("."))
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        result = inspect(args.repository, args.limit)
    except RuntimeError as error:
        parser.error(str(error))
    if args.json:
        print(json.dumps(result, indent=2))
        return 0
    print(f"loose objects: {result['loose_objects']} ({human_bytes(result['loose_disk_bytes'])} on disk)")
    print(f"unreachable loose: {result['unreachable_loose_objects']} "
          f"({human_bytes(result['unreachable_loose_disk_bytes'])} on disk)")
    if result["garbage"]:
        print(f"non-object files: {len(result['garbage'])}")
    for item in result["largest"]:
        state = "reachable" if item["reachable"] else "unreachable"
        print(f"  {human_bytes(item['disk_bytes']):>10}  {item['type']:<6} {state:<11} {item['oid']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
