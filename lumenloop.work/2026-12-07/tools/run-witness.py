#!/usr/bin/env python3
"""Run a command and emit a small receipt that distinguishes silence from failure."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def receipt(command: list[str], timeout: float, label: str | None = None) -> dict:
    started = time.monotonic()
    base = {"schema": "run-witness/v1", "label": label}
    try:
        result = subprocess.run(command, capture_output=True, timeout=timeout, check=False)
    except FileNotFoundError:
        return {**base, "status": "spawn_failed", "duration_ms": round((time.monotonic()-started)*1000),
                "error": "command_not_found"}
    except subprocess.TimeoutExpired as exc:
        out, err = exc.stdout or b"", exc.stderr or b""
        return {**base, "status": "timed_out", "duration_ms": round((time.monotonic()-started)*1000),
                "stdout_bytes": len(out), "stderr_bytes": len(err),
                "stdout_sha256": digest(out), "stderr_sha256": digest(err)}
    return {**base, "status": "exited", "exit_code": result.returncode,
            "duration_ms": round((time.monotonic()-started)*1000),
            "stdout_bytes": len(result.stdout), "stderr_bytes": len(result.stderr),
            "stdout_sha256": digest(result.stdout), "stderr_sha256": digest(result.stderr)}


def write_receipt(path: Path, result: dict) -> None:
    """Atomically replace a receipt so readers never observe partial JSON."""
    payload = (json.dumps(result, sort_keys=True) + "\n").encode()
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix=f".{path.name}.",
                                     mode="wb", delete=False) as handle:
        temporary = Path(handle.name)
        try:
            handle.write(payload)
            handle.flush()
            os.fsync(handle.fileno())
        except BaseException:
            temporary.unlink(missing_ok=True)
            raise
    try:
        os.replace(temporary, path)
    except BaseException:
        temporary.unlink(missing_ok=True)
        raise


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--timeout", type=float, default=30)
    parser.add_argument("--label", help="safe name for the check; command arguments are never recorded")
    parser.add_argument("--receipt", type=Path,
                        help="atomically replace this file with the JSON receipt")
    parser.add_argument("command", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    command = args.command[1:] if args.command[:1] == ["--"] else args.command
    if not command or args.timeout <= 0:
        parser.error("provide a command and a positive --timeout")
    result = receipt(command, args.timeout, args.label)
    if args.receipt:
        write_receipt(args.receipt, result)
    else:
        print(json.dumps(result, sort_keys=True))
    return 0 if result["status"] == "exited" and result["exit_code"] == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
