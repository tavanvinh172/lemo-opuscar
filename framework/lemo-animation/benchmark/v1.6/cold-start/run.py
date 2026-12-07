"""Prepare undefined briefs on a fresh index to measure cold-start retrieval.

The index is built from the repository only: no operational records, no film-specific history and
no rules written for these briefs. Seeded v1.5.1 learning records are included because they are
part of the shipped memory, not part of any brief.
"""
import argparse
import json
import sys
import tempfile
from contextlib import closing
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "memory"))

from indexer import sync  # noqa: E402
from learning import prepare  # noqa: E402
from seed import seed  # noqa: E402
from store import ROOT, connect  # noqa: E402


def measure(db, root, briefs):
    results = []
    for index, brief in enumerate(briefs):
        trace = prepare(db, root, brief["brief"], f"cold-start-{index + 1}", f"cold-start-{index + 1}")
        results.append({
            "id": brief["id"],
            "brief": brief["brief"],
            "anatomy": trace["anatomy"],
            "knowledge": [item["id"] for item in trace["knowledge"]],
            "asset_techniques": trace["asset_techniques"],
            "assets": {kind: [item["id"] for item in items]
                       for kind, items in trace["assets"].items() if isinstance(items, list)},
            "knowledge_gaps": trace["knowledge_gaps"],
            "closed_gaps": trace["closed_gaps"],
            "preventive_controls": [item["id"] for item in trace["preventive_controls"]],
            "related_experiences": [item["id"] for item in trace["related_experiences"]],
            "tests": trace["tests"],
            "retrieval": trace["retrieval"],
        })
    return results


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    briefs = json.loads((HERE / "briefs.json").read_text(encoding="utf-8"))
    with tempfile.TemporaryDirectory() as work:
        with closing(connect(Path(work) / "cold-start.sqlite")) as db:
            index = sync(db, ROOT)
            seeded = seed(db, ROOT)
            report = {"index": index, "seeded_records": len(seeded["records"]), "briefs": measure(db, ROOT, briefs)}
    rendered = json.dumps(report, ensure_ascii=False, indent=2)
    if args.output:
        if args.output.exists():
            raise SystemExit("Output already exists")
        args.output.write_text(rendered + "\n", encoding="utf-8")
    print(rendered)


if __name__ == "__main__":
    main()
