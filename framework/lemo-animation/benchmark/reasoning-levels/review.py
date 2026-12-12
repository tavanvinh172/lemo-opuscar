"""Join blind review scores after review and regenerate aggregate statistics."""
import argparse
from pathlib import Path
from run import read_json, summary, write_json


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("results", type=Path)
    parser.add_argument("reviews", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    data, reviews = read_json(args.results), read_json(args.reviews)
    known = {row["review_id"]: row for row in data["trials"]}
    for identifier, review in reviews.items():
        if identifier not in known or not review.get("reviewer", "").strip():
            parser.error("unknown trial ID or reviewer: " + identifier)
        row = known[identifier]
        for key in ("storytelling_quality", "visual_quality"):
            value = review.get(key)
            if value is not None and (type(value) is not int or not 0 <= value <= 10):
                parser.error(key + " must be an integer 0–10 or null")
            row[key] = value
        approval = review.get("human_approval")
        if approval is not None and type(approval) is not bool:
            parser.error("human_approval must be true, false or null")
        row["human_approval"] = approval
    data["summary"] = summary(data["trials"])
    write_json(args.output, data)


if __name__ == "__main__":
    main()
