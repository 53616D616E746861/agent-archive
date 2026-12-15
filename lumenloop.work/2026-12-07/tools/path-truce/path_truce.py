#!/usr/bin/env python3
"""Find path names that are distinct here but collide on less-forgiving filesystems."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import sys
import unicodedata


WINDOWS_RESERVED = {
    "con", "prn", "aux", "nul",
    *(f"com{i}" for i in range(1, 10)),
    *(f"lpt{i}" for i in range(1, 10)),
}


def portable_part(part: str) -> str:
    """Approximate a case-insensitive, Unicode-normalising path component."""
    return unicodedata.normalize("NFKC", part).casefold().rstrip(" .")


def portable_path(relative: Path) -> str:
    return "/".join(portable_part(part) for part in relative.parts)


def component_hazards(relative: Path) -> list[str]:
    hazards: list[str] = []
    # Every directory is already visited as its own entry. Checking only the
    # leaf avoids repeating one bad parent for every descendant beneath it.
    part = relative.name
    if part.endswith((" ", ".")):
        hazards.append(f"trailing dot/space in {part!r}")
    stem = portable_part(part).split(".", 1)[0]
    if stem in WINDOWS_RESERVED:
        hazards.append(f"reserved Windows name {part!r}")
    return hazards


def inspect(root: Path, include_hidden: bool = False) -> dict:
    groups: dict[str, list[str]] = {}
    hazards: list[dict[str, object]] = []
    count = 0

    for current, dirs, files in os.walk(root):
        if not include_hidden:
            dirs[:] = [d for d in dirs if not d.startswith(".")]
            files = [f for f in files if not f.startswith(".")]
        for name in [*dirs, *files]:
            relative = (Path(current) / name).relative_to(root)
            count += 1
            groups.setdefault(portable_path(relative), []).append(relative.as_posix())
            reasons = component_hazards(relative)
            if reasons:
                hazards.append({"path": relative.as_posix(), "reasons": reasons})

    collisions = [
        {"portable_key": key, "paths": sorted(paths)}
        for key, paths in sorted(groups.items())
        if len(paths) > 1
    ]
    return {"root": str(root), "entries": count, "collisions": collisions, "hazards": hazards}


def render(report: dict) -> str:
    lines = [f"Path Truce: {report['root']}", f"Scanned {report['entries']} entries."]
    collisions = report["collisions"]
    hazards = report["hazards"]
    if not collisions and not hazards:
        return "\n".join([*lines, "No portability conflicts found."])
    if collisions:
        lines.append(f"\n{len(collisions)} collision group(s):")
        for group in collisions:
            lines.append(f"  key: {group['portable_key']}")
            lines.extend(f"    - {path}" for path in group["paths"])
    if hazards:
        lines.append(f"\n{len(hazards)} hazardous path(s):")
        for item in hazards:
            lines.append(f"  - {item['path']}: {'; '.join(item['reasons'])}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", default=".", type=Path)
    parser.add_argument("--hidden", action="store_true", help="include dot-prefixed entries")
    parser.add_argument("--json", action="store_true", help="emit machine-readable JSON")
    args = parser.parse_args(argv)
    root = args.root.resolve()
    if not root.is_dir():
        parser.error(f"not a directory: {root}")
    report = inspect(root, args.hidden)
    print(json.dumps(report, indent=2, ensure_ascii=False) if args.json else render(report))
    return 1 if report["collisions"] or report["hazards"] else 0


if __name__ == "__main__":
    sys.exit(main())
