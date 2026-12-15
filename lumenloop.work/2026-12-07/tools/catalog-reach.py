#!/usr/bin/env python3
"""Check whether a JSON correction catalog is usable from a reader's web page."""

import argparse
import json
import sys
import urllib.error
import urllib.request
from urllib.parse import urlparse


def assess(url: str, page_origin: str, timeout: float = 8.0) -> dict:
    req = urllib.request.Request(url, headers={"Origin": page_origin, "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            body = response.read()
            final_url = response.geturl()
            headers = response.headers
    except urllib.error.HTTPError as exc:
        return {
            "verdict": "refuse",
            "reason": f"catalog endpoint returned HTTP {exc.code}",
            "requested_url": url,
            "final_url": exc.geturl(),
            "http_status": exc.code,
        }
    except (urllib.error.URLError, TimeoutError) as exc:
        return {"verdict": "unreachable", "reason": str(exc.reason if hasattr(exc, "reason") else exc), "url": url}

    catalog_origin = f"{urlparse(final_url).scheme}://{urlparse(final_url).netloc}"
    cross_origin = catalog_origin != page_origin.rstrip("/")
    allow_origin = headers.get("Access-Control-Allow-Origin", "")
    cors_ok = not cross_origin or allow_origin == "*" or allow_origin == page_origin.rstrip("/")
    content_type = headers.get_content_type()
    try:
        json.loads(body)
        valid_json = True
    except (json.JSONDecodeError, UnicodeDecodeError):
        valid_json = False

    if not valid_json:
        verdict, reason = "refuse", "response is not valid JSON"
    elif not cors_ok:
        verdict, reason = "refuse", "a browser page at this origin cannot read the response (CORS)"
    else:
        verdict, reason = "usable", "catalog is reachable JSON and browser-readable from the supplied origin"
    return {
        "verdict": verdict,
        "reason": reason,
        "requested_url": url,
        "final_url": final_url,
        "page_origin": page_origin.rstrip("/"),
        "cross_origin": cross_origin,
        "access_control_allow_origin": allow_origin or None,
        "content_type": content_type,
        "valid_json": valid_json,
        "http_status": response.status,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("catalog_url")
    parser.add_argument("--page-origin", required=True, help="Origin of the page that will fetch the catalog")
    parser.add_argument("--timeout", type=float, default=8.0)
    args = parser.parse_args()
    result = assess(args.catalog_url, args.page_origin, args.timeout)
    print(json.dumps(result, indent=2, sort_keys=True))
    return 0 if result["verdict"] == "usable" else 2


if __name__ == "__main__":
    sys.exit(main())
