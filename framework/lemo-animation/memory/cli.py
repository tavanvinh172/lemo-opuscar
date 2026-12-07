#!/usr/bin/env python3
import argparse
import json
import os
import sqlite3
import subprocess
import sys
from contextlib import closing
from pathlib import Path

from indexer import status, sync, verify
from learning import delete_feedback, prepare, trace_report
from mcp import serve
from operations import TOOLS, invoke
from retrieval import get, search, taxonomy
from seed import seed
from store import ROOT, backup, connect, encode, export_private, import_private, private_output, restore


def arguments(value):
    if value == "-":
        return json.load(sys.stdin)
    return json.loads(value)


def parser():
    cli = argparse.ArgumentParser(description="Lemo Animation persistent production memory")
    cli.add_argument("--db", type=Path, default=Path(os.environ.get("LEMO_MEMORY_DB", ROOT / ".lemo-memory/memory.sqlite")))
    cli.add_argument("--root", type=Path, default=ROOT, help="Repository checkout scope")
    commands = cli.add_subparsers(dest="command", required=True)
    for name in ("init", "sync", "rebuild", "status", "verify", "seed"):
        sub = commands.add_parser(name)
        if name == "verify":
            sub.add_argument("--strict", action="store_true")
    for name in ("backup", "restore", "export", "import"):
        sub = commands.add_parser(name)
        sub.add_argument("path", type=Path)
    sub = commands.add_parser("search")
    sub.add_argument("query")
    sub.add_argument("--kind", default="knowledge")
    sub.add_argument("--anatomy", choices=sorted(taxonomy()["anatomy"]))
    sub.add_argument("--species")
    sub.add_argument("--revision")
    sub.add_argument("--status")
    sub.add_argument("--limit", type=int, default=5)
    sub.add_argument("--offset", type=int, default=0)
    sub = commands.add_parser("get")
    sub.add_argument("id")
    sub = commands.add_parser("prepare")
    sub.add_argument("production")
    sub.add_argument("revision")
    sub.add_argument("query")
    sub.add_argument("--anatomy", choices=sorted(taxonomy()["anatomy"]))
    sub.add_argument("--limit", type=int, default=5)
    sub.add_argument("--output", type=Path)
    sub = commands.add_parser("trace")
    sub.add_argument("id")
    sub = commands.add_parser("call")
    sub.add_argument("tool", choices=sorted(TOOLS))
    sub.add_argument("args", nargs="?", default="{}", type=arguments)
    sub = commands.add_parser("delete-feedback")
    sub.add_argument("id")
    sub = commands.add_parser("mcp")
    sub.add_argument("--write", action="store_true")
    return cli


def run(db, root, args):
    command = args.command
    if command in {"init", "status"}:
        return status(db)
    if command in {"sync", "rebuild"}:
        return sync(db, root, command == "rebuild")
    if command == "verify":
        return verify(db, root)
    if command == "seed":
        return seed(db, root)
    if command == "search":
        return search(db, args.query, (args.kind,), anatomy=args.anatomy, revision=args.revision,
                      species=args.species, status=args.status, limit=args.limit, offset=args.offset)
    if command == "get":
        return get(db, args.id)
    if command == "prepare":
        result = prepare(db, root, args.query, args.production, args.revision, args.anatomy, args.limit)
        if args.output:
            private_output(args.output, lambda temp: temp.write_text(encode(result) + "\n", encoding="utf-8"))
        return result
    if command == "trace":
        return trace_report(db, args.id)
    if command == "call":
        return invoke(db, root, args.tool, args.args)
    if command == "delete-feedback":
        return delete_feedback(db, args.id)
    if command == "backup":
        return backup(db, args.path)
    if command == "restore":
        return restore(db, args.path)
    if command == "export":
        snapshot = export_private(db)
        return private_output(args.path, lambda temp: temp.write_text(encode(snapshot) + "\n", encoding="utf-8"))
    if command == "import":
        return import_private(db, json.loads(args.path.read_text(encoding="utf-8")))
    if command == "mcp":
        serve(db, root, args.write)
        return None
    raise ValueError("Unknown operation")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = parser().parse_args()
    if os.environ.get("LEMO_MEMORY_DISABLED") == "1":
        print("Lemo Memory disabled by process environment", file=sys.stderr)
        return 2
    try:
        with closing(connect(args.db)) as db:
            result = run(db, args.root.resolve(), args)
        if result is not None:
            print(encode(result))
        if args.command == "verify" and (result["integrity_errors"] or
           (args.strict and any(result[key] for key in ("new_sources", "changed_sources", "missing_sources", "stale", "lock_drift", "stale_operational_evidence")))):
            return 1
    except (ValueError, OSError, TypeError, KeyError, sqlite3.Error, subprocess.SubprocessError) as exc:
        print(f"Lemo Memory: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
