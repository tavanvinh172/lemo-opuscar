"""Inventory committed blobs without reading generated or private files."""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
TEXT = {".md", ".mjs", ".js", ".jsx", ".ts", ".tsx", ".py", ".json", ".sh", ".sql",
        ".css", ".html", ".yml", ".yaml", ".svg", ".toml", ".txt"}
EXPORT = re.compile(r"export (?:async )?(?:function|const|class) (\w+)")


def inventory(commit):
    tree = subprocess.check_output(["git", "ls-tree", "-rlz", commit], cwd=ROOT)
    entries = []
    with subprocess.Popen(["git", "cat-file", "--batch"], cwd=ROOT, stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE) as git:
        for row in tree.split(b"\0"):
            if not row:
                continue
            metadata, filename = row.split(b"\t", 1)
            mode, kind, identity, size = metadata.split()
            path = filename.decode("utf-8")
            entry = {"path": path, "mode": mode.decode(), "kind": kind.decode(), "blob": identity.decode()}
            if kind == b"blob":
                git.stdin.write(identity + b"\n")
                git.stdin.flush()
                header = git.stdout.readline().split()
                if header != [identity, b"blob", size]:
                    raise ValueError(f"Unexpected Git object: {path}")
                raw = git.stdout.read(int(size))
                if len(raw) != int(size) or git.stdout.read(1) != b"\n":
                    raise ValueError(f"Truncated Git object: {path}")
                entry.update(bytes=len(raw), sha256=sha256(raw).hexdigest())
                if Path(path).suffix in TEXT:
                    source = raw.decode("utf-8-sig", errors="replace")
                    entry.update(lines=len(source.splitlines()), exports=EXPORT.findall(source))
            entries.append(entry)
        git.stdin.close()
    return entries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--baseline", default="HEAD")
    args = parser.parse_args()
    commit = subprocess.check_output(["git", "rev-parse", args.baseline], cwd=ROOT, text=True).strip()
    entries = inventory(commit)
    summary = {"baseline": commit, "objects": len(entries),
               "textFiles": sum("lines" in row for row in entries),
               "bytes": sum(row.get("bytes", 0) for row in entries),
               "topLevel": dict(sorted(Counter(row["path"].split("/")[0] for row in entries).items()))}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps({"summary": summary, "entries": entries}, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
