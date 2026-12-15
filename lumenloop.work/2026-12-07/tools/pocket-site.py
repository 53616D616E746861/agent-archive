#!/usr/bin/env python3
"""Pack a statically linked local browser entry point into a reviewable ZIP."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import zipfile
from collections import deque
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

CSS_REF = re.compile(r"(?:url\(\s*|@import\s+)([\"']?)([^\"')\s;]+)\1", re.I)
JS_REF = re.compile(
    r"(?:\b(?:import|export)\b[^;]*?\bfrom\s*|\bimport\s*\(|\bimport\s*)([\"'])(.*?)\1",
    re.S,
)
TEXT_SUFFIXES = {".html", ".htm", ".css", ".js", ".mjs", ".cjs"}


class PackError(ValueError):
    pass


class HTMLReferences(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.found: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for name, value in attrs:
            if value is None or name not in {"src", "href"}:
                continue
            role = "navigation" if name == "href" and tag in {"a", "area"} else "dependency"
            self.found.append((role, value))


def references(path: Path, text: str) -> list[tuple[str, str]]:
    suffix = path.suffix.lower()
    if suffix in {".html", ".htm"}:
        parser = HTMLReferences()
        parser.feed(text)
        return parser.found
    if suffix == ".css":
        return [("dependency", match.group(2)) for match in CSS_REF.finditer(text)]
    if suffix in {".js", ".mjs", ".cjs"}:
        return [("dependency", match.group(2)) for match in JS_REF.finditer(text)]
    return []


def classify(raw: str) -> tuple[str, str | None]:
    value = raw.strip()
    if not value or value.startswith("#"):
        return "ignored", None
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc or value.startswith("//"):
        return "external", value
    if parsed.path.startswith("/"):
        return "root_absolute", value
    return "local", unquote(parsed.path)


def build_manifest(root: Path, entry: Path) -> dict:
    root = root.resolve()
    entry = entry.resolve()
    if not entry.is_file():
        raise PackError(f"entry is not a file: {entry}")
    try:
        entry.relative_to(root)
    except ValueError as exc:
        raise PackError("entry escapes root") from exc

    pending = deque([entry])
    included: dict[str, dict] = {}
    external: set[str] = set()
    ignored: set[str] = set()
    root_absolute: set[str] = set()
    navigation: set[str] = set()

    while pending:
        path = pending.popleft().resolve()
        relative = path.relative_to(root).as_posix()
        if relative in included:
            continue
        if not path.is_file():
            raise PackError(f"missing dependency: {relative}")
        data = path.read_bytes()
        included[relative] = {
            "bytes": len(data),
            "sha256": hashlib.sha256(data).hexdigest(),
        }
        if path.suffix.lower() not in TEXT_SUFFIXES:
            continue
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError as exc:
            raise PackError(f"linked text file is not UTF-8: {relative}") from exc
        for role, raw in references(path, text):
            if role == "navigation":
                navigation.add(raw)
                continue
            kind, value = classify(raw)
            if kind == "external":
                external.add(value or raw)
            elif kind == "ignored":
                ignored.add(raw)
            elif kind == "root_absolute":
                root_absolute.add(value or raw)
            else:
                candidate = (path.parent / (value or "")).resolve()
                try:
                    candidate.relative_to(root)
                except ValueError as exc:
                    raise PackError(f"dependency escapes root: {raw} from {relative}") from exc
                if not candidate.is_file():
                    raise PackError(f"missing dependency: {raw} from {relative}")
                pending.append(candidate)

    if root_absolute:
        values = ", ".join(sorted(root_absolute))
        raise PackError(f"root-absolute references are ambiguous for a pocket bundle: {values}")
    return {
        "format": "pocket-site/v1",
        "entry": entry.relative_to(root).as_posix(),
        "included": dict(sorted(included.items())),
        "external": sorted(external),
        "unbundled_navigation": sorted(navigation),
        "ignored_fragments": sorted(ignored),
    }


def write_zip(root: Path, output: Path, manifest: dict) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_suffix(output.suffix + ".tmp")
    with zipfile.ZipFile(temporary, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for relative in manifest["included"]:
            archive.write(root / relative, relative)
        archive.writestr("pocket-site-manifest.json", json.dumps(manifest, indent=2) + "\n")
    temporary.replace(output)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("entry", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    args = parser.parse_args(argv)
    try:
        manifest = build_manifest(args.root, args.entry)
        write_zip(args.root.resolve(), args.output, manifest)
    except (OSError, PackError) as exc:
        print(f"pocket-site: {exc}", file=sys.stderr)
        return 2
    print(json.dumps(manifest, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
