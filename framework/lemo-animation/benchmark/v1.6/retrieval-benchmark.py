import argparse
import json
import statistics
import sys
from contextlib import closing
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "memory"))

from retrieval import search
from store import connect

METHODS = ("exact", "metadata", "fts", "tags", "relationships", "hybrid")
K = 5


def evaluate(db, cases, method):
    details = []
    for query, expected, options in cases:
        options = dict(options)
        kind = options.pop("kind", "knowledge")
        forbidden = set(options.pop("forbidden", []))
        gaps = set(options.pop("gaps", []))
        closed = set(options.pop("closed", []))
        result = search(db, query, (kind,), method=method, limit=K, **options)
        actual = [item["id"] for item in result["results"]]
        positions = [i + 1 for i, item in enumerate(actual) if item in expected]
        details.append({
            "query": query, "expected": expected, "actual": actual, "hit": bool(positions),
            "recall": len(positions) / len(expected) if expected else None,
            "precision": len(positions) / len(actual) if actual else 0.0,
            "reciprocal_rank": 1 / positions[0] if positions else 0,
            "negative_pass": not actual if not expected else None,
            "wrong_revision": sum(item["revision"] != options["revision"] for item in result["results"]) if "revision" in options else 0,
            "forbidden": sorted(forbidden & set(actual)),
            "gaps_missing": sorted(gaps - set(result["gaps"])),
            "closed_missing": sorted(closed - set(result["closed_gaps"])),
            "latency_ms": result["elapsed_ms"], "context_bytes": result["context_bytes"],
        })
    positive = [row for row in details if row["expected"]]
    latency = sorted(row["latency_ms"] for row in details)
    return {
        "hit_rate": statistics.mean(row["hit"] for row in positive),
        "recall_at_k": statistics.mean(row["recall"] for row in positive),
        "precision_at_k": statistics.mean(row["precision"] for row in positive),
        "mrr": statistics.mean(row["reciprocal_rank"] for row in positive),
        "negative_passes": sum(row["negative_pass"] is True for row in details),
        "negative_count": len(details) - len(positive),
        "wrong_revision_count": sum(row["wrong_revision"] for row in details),
        "forbidden_count": sum(len(row["forbidden"]) for row in details),
        "missing_gap_count": sum(len(row["gaps_missing"]) for row in details),
        "missing_closed_count": sum(len(row["closed_missing"]) for row in details),
        "median_ms": statistics.median(latency), "p95_ms": latency[int(.95 * (len(latency) - 1))],
        "median_context_bytes": statistics.median(row["context_bytes"] for row in details),
        "cases": details,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("db", type=Path)
    args = parser.parse_args()
    cases = json.loads((HERE / "queries.json").read_text(encoding="utf-8"))
    with closing(connect(args.db)) as db:
        report = {method: evaluate(db, cases, method) for method in METHODS}
    print(json.dumps({"k": K, "count": len(cases), "methods": report}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
