#!/usr/bin/env python3
"""Run Node tests that do not require a browser, regardless of filename."""

from __future__ import annotations

import argparse
from pathlib import Path
import subprocess
import sys


TEST_SUFFIXES = (".test.mjs", ".test.cjs")
BROWSER_MARKERS = ("playwright", "chromium.launch", "firefox.launch", "webkit.launch")


def discover(roots: list[Path]) -> tuple[list[Path], list[Path]]:
    unit: list[Path] = []
    browser: list[Path] = []
    for root in roots:
        for path in root.rglob("*"):
            if not path.is_file() or not path.name.endswith(TEST_SUFFIXES):
                continue
            text = path.read_text(encoding="utf-8", errors="replace").lower()
            (browser if any(marker in text for marker in BROWSER_MARKERS) else unit).append(path)
    return sorted(set(unit)), sorted(set(browser))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("roots", nargs="*", default=["games", "tools-for-humans", "toys", "experiments"])
    parser.add_argument("--list", action="store_true", help="list classifications without running tests")
    args = parser.parse_args()
    unit, browser = discover([Path(root) for root in args.roots])
    print(f"node-unit-discovery: unit={len(unit)} browser-excluded={len(browser)}")
    if args.list:
        for path in unit:
            print(f"unit\t{path}")
        for path in browser:
            print(f"browser\t{path}")
        return 0
    if not unit:
        print("node-unit-discovery: no unit tests found", file=sys.stderr)
        return 2
    return subprocess.run(["node", "--test", *map(str, unit)], check=False).returncode


if __name__ == "__main__":
    raise SystemExit(main())
