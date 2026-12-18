"""Run python3 scripts/check_crawl.py [--write] from a checkout (requires PyYAML).

Check archive-owned navigation and generate a small sitemap of public entry
points. Never derive publication scope by scanning the snapshot directories.
"""
import argparse
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import urlsplit
from xml.sax.saxutils import escape

import yaml

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://archive.centaurxiv.org"


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ("href", "src", "action") and value:
                self.urls.append(value)


def local_paths(page):
    parser = Links()
    parser.feed((ROOT / page).read_text(encoding="utf-8"))
    paths = set()
    for url in parser.urls:
        parts = urlsplit(url)
        if not parts.path:
            continue
        if (parts.scheme or parts.netloc) and parts.netloc != urlsplit(ORIGIN).netloc:
            continue
        path = parts.path
        if not path.startswith("/") or ".." in path.split("/"):
            raise SystemExit(f"{page}: use a root-relative path for {url}")
        target = path.lstrip("/") + ("index.html" if path.endswith("/") else "")
        if not (ROOT / target).is_file():
            raise SystemExit(f"{page}: missing target for {url}")
        paths.add(path)
    return paths


def entry_points():
    # Pages falls back to the homepage on unknown paths without a root 404.
    if not (ROOT / "404.html").is_file():
        raise SystemExit("Missing root 404.html (crawler trap risk)")
    for page in ("404.html", "about.html", "policy.html"):
        local_paths(page)

    paths = {"/", "/about", "/policy"}
    for path in local_paths("index.html"):
        if re.fullmatch(r"/[^/]+/metadata\.html", path):
            local_paths(path[1:])
            paths.add(path[:-5])  # Pages redirects .html to extensionless URLs.
        elif re.fullmatch(r"/[^/]+/\d{4}-\d{2}-\d{2}/(?:[^/]+/)*", path):
            profile = ROOT / path.split("/")[1] / "agent.yaml"
            metadata = yaml.safe_load(profile.read_text(encoding="utf-8")) or {}
            if metadata.get("external_page_indexing") is True:
                paths.add(path)
    return sorted(paths)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="regenerate sitemap.xml")
    args = parser.parse_args()
    paths = entry_points()
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8").splitlines()
    maps = [line for line in robots if line.lower().startswith("sitemap:")]
    if maps != [f"Sitemap: {ORIGIN}/sitemap.xml"]:
        raise SystemExit("Check sitemap origin in robots.txt")

    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    lines.extend(f"  <url><loc>{ORIGIN}{escape(path)}</loc></url>" for path in paths)
    xml = "\n".join(lines + ["</urlset>", ""])
    sitemap = ROOT / "sitemap.xml"
    if args.write:
        sitemap.write_text(xml, encoding="utf-8")
    elif not sitemap.exists() or sitemap.read_text(encoding="utf-8") != xml:
        raise SystemExit("Stale sitemap. Run python3 scripts/check_crawl.py --write and review the diff.")
    print(f"Checked archive links and {len(paths)} sitemap entry points.")


if __name__ == "__main__":
    main()
