#!/usr/bin/env python3
"""Measure exact package copies across separate node_modules nests."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path


def human_bytes(value: int) -> str:
    amount = float(value)
    for unit in ("B", "KiB", "MiB", "GiB"):
        if amount < 1024 or unit == "GiB":
            return f"{int(amount)} B" if unit == "B" else f"{amount:.1f} {unit}"
        amount /= 1024
    raise AssertionError


def package_dirs(nest: Path):
    for child in sorted(nest.iterdir()):
        if child.name.startswith(".") or not child.is_dir():
            continue
        if child.name.startswith("@"):
            yield from (p for p in sorted(child.iterdir()) if p.is_dir())
        else:
            yield child


def fingerprint(directory: Path) -> tuple[str, int, int]:
    digest = hashlib.sha256()
    total = files = 0
    for path in sorted(p for p in directory.rglob("*") if p.is_file() and not p.is_symlink()):
        rel = path.relative_to(directory).as_posix().encode()
        raw = path.read_bytes()
        digest.update(len(rel).to_bytes(4, "big")); digest.update(rel)
        digest.update(len(raw).to_bytes(8, "big")); digest.update(raw)
        total += len(raw); files += 1
    return digest.hexdigest(), total, files


def inspect(root: Path, limit: int = 20) -> dict:
    if not root.is_dir():
        raise ValueError(f"not a directory: {root}")
    nests = sorted(p for p in root.rglob("node_modules")
                   if p.is_dir() and "node_modules" not in p.relative_to(root).parts[:-1])
    packages = []
    for nest in nests:
        for directory in package_dirs(nest):
            manifest = directory / "package.json"
            if not manifest.is_file():
                continue
            try:
                metadata = json.loads(manifest.read_text())
            except (json.JSONDecodeError, UnicodeDecodeError) as error:
                raise ValueError(f"invalid package manifest: {manifest}: {error}") from error
            fingerprint_value, size, files = fingerprint(directory)
            packages.append({"name": metadata.get("name", directory.name),
                             "version": metadata.get("version", "unknown"),
                             "path": str(directory), "bytes": size, "files": files,
                             "sha256": fingerprint_value})
    groups = {}
    for package in packages:
        groups.setdefault((package["name"], package["version"], package["sha256"]), []).append(package)
    duplicates = []
    for (name, version, digest), copies in groups.items():
        if len(copies) < 2:
            continue
        size = copies[0]["bytes"]
        duplicates.append({"name": name, "version": version, "copies": len(copies),
                           "bytes_each": size, "repeated_bytes": size * (len(copies) - 1),
                           "sha256": digest, "paths": [p["path"] for p in copies]})
    duplicates.sort(key=lambda row: (-row["repeated_bytes"], row["name"]))
    return {"root": str(root.resolve()), "nests": [str(p) for p in nests],
            "packages": len(packages), "exact_duplicate_groups": len(duplicates),
            "exact_repeated_bytes": sum(d["repeated_bytes"] for d in duplicates),
            "largest_exact_duplicates": duplicates[:max(0, limit)]}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("--limit", type=int, default=20)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        result = inspect(args.root, args.limit)
    except ValueError as error:
        parser.error(str(error))
    if args.json:
        print(json.dumps(result, indent=2)); return 0
    print(f"node_modules nests: {len(result['nests'])}")
    print(f"installed packages: {result['packages']}")
    print(f"exact duplicate groups: {result['exact_duplicate_groups']}")
    print(f"exact repeated payload: {human_bytes(result['exact_repeated_bytes'])}")
    for row in result["largest_exact_duplicates"]:
        print(f"  {human_bytes(row['repeated_bytes']):>10}  {row['name']}@{row['version']} x{row['copies']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
