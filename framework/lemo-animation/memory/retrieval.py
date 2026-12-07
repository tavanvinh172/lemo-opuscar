import json
import sqlite3
import time
from collections import Counter

from indexer import fold, load_taxonomy, stale_knowledge, words
from store import encode

STOP = set("a an and at better can create for from how in is of on or the to with way use using what no not without "
           "tao lam giu tren cho cua va cach de bang co cho khi trong khong mot nhung nhieu giam cai thien tu".split())
KNOWLEDGE = ("knowledge",)
ASSETS = ("character", "behavior", "environment", "prop", "model", "rig", "utility", "material", "vfx", "camera", "shader")
PRIVATE = ("experience", "defect", "feedback", "production_result", "test_evidence", "proposal")


def taxonomy():
    return load_taxonomy()


def phrase(query, alias):
    return " " + " ".join(words(alias)) + " " in query


def analyze(query):
    norm = " " + " ".join(words(query)) + " "
    data = taxonomy()
    anatomy = [key for key, aliases in data["anatomy"].items() if any(phrase(norm, alias) for alias in aliases)]
    excluded = [key for key, phrases in data.get("negations", {}).items() if any(phrase(norm, item) for item in phrases)]
    anatomy = [key for key in anatomy if key not in excluded]
    gaps = [key for key, aliases in data["gaps"].items() if any(phrase(norm, alias) for alias in aliases)]
    return norm, anatomy, excluded, gaps


def topic_scores(norm, anatomy, excluded):
    scores = Counter()
    wanted = set(anatomy)
    for topic in taxonomy()["topics"]:
        scope = set(topic["anatomy"])
        if scope & set(excluded) or (scope and wanted and not scope & wanted):
            continue
        matches = [alias for alias in topic["aliases"] if phrase(norm, alias)]
        if matches:
            for index, ident in enumerate(topic["knowledge"]):
                scores[ident] += max(5, 20 - index * 5) + min(6, 2 * max(map(lambda s: len(words(s)), matches)))
    return scores


def match_fts(db, terms):
    if not terms:
        return {}
    expression = " OR ".join('"' + term + '"' for term in terms)
    try:
        hits = db.execute("SELECT id,bm25(search_fts,0,3,1) AS rank FROM search_fts WHERE search_fts MATCH ? "
                          "ORDER BY rank LIMIT 150", (expression,))
        return {row["id"]: pos for pos, row in enumerate(hits)}
    except sqlite3.OperationalError as exc:
        if "no such table" in str(exc) or "no such module" in str(exc):
            return {}
        raise


def project(row, stale=False, detail=False):
    meta = json.loads(row["metadata"])
    result = {"id": row["id"], "kind": row["kind"], "title": row["title"], "path": row["path"],
              "revision": row["revision"] or (row["checksum"][:12] if row["dirty"] else row["commit_sha"]),
              "status": "stale" if stale else row["status"], "source_commit": row["commit_sha"],
              "checksum": row["checksum"], "dirty": bool(row["dirty"])}
    if row["kind"] == "knowledge":
        for key, bound in (("summary", 280), ("limitations", 250), ("license_and_source", 250),
                           ("apis", 8), ("tests", 4), ("examples", 3), ("source_paths", 4), ("research_ids", 6), ("references", 6)):
            result[key] = meta.get(key, [])[:bound]
    if row["kind"] in ASSETS + ("character_revision", "production"):
        for key in ("species", "classification", "behaviors", "hasLandmarks", "implementation", "anchors", "theme",
                    "profile", "environment", "cast"):
            if key in meta:
                result[key] = meta[key]
    if detail:
        result["metadata"] = meta
        result["excerpt"] = row["body"][:5000]
    return result


def covered_gaps(db, stale):
    covered = set()
    for row in db.execute("SELECT id,metadata FROM entry WHERE kind='knowledge'"):
        if row["id"] not in stale:
            covered.update(json.loads(row["metadata"]).get("classification", {}).get("covers", []))
    return covered


def search(db, query, kinds=KNOWLEDGE, *, anatomy=None, species=None, revision=None, status=None, limit=5, offset=0,
           method="hybrid"):
    if not isinstance(query, str) or not 1 <= len(query.strip()) <= 500:
        raise ValueError("Query must contain 1–500 characters")
    if type(limit) is not int or type(offset) is not int or not 1 <= limit <= 25 or not 0 <= offset <= 5000:
        raise ValueError("limit must be 1–25 and offset 0–5000")
    if method not in {"hybrid", "exact", "metadata", "fts", "tags", "relationships"}:
        raise ValueError("Unknown retrieval method")
    if anatomy and anatomy not in taxonomy()["anatomy"]:
        raise ValueError("Unknown anatomy")
    started = time.perf_counter()
    config = taxonomy()["retrieval"]
    norm, inferred, excluded, probed = analyze(query)
    if anatomy:
        inferred = [anatomy]
    terms = list(dict.fromkeys(token for token in words(query) if len(token) > 1 and token not in STOP))[:30]
    topics = topic_scores(norm, inferred, excluded)
    fts = match_fts(db, terms) if method in {"hybrid", "fts"} else {}
    related = set()
    if topics and method in {"hybrid", "relationships"}:
        ids = tuple(topics)
        markers = ','.join('?' for _ in ids)
        related = {r[0] for r in db.execute(f"SELECT target FROM link WHERE origin IN ({markers}) AND relation<>'references'", ids)}
    stale = stale_knowledge(db)
    gaps = [key for key in probed if key not in covered_gaps(db, stale)]
    matches = []
    markers = ','.join('?' for _ in kinds)
    for row in db.execute(f"SELECT entry.*, source.checksum, source.commit_sha, source.dirty FROM entry JOIN source USING(path) "
                          f"WHERE kind IN ({markers})", kinds):
        ident = row["id"]
        rstatus = "stale" if ident in stale else row["status"]
        active_revision = row["revision"] or (row["checksum"][:12] if row["dirty"] else row["commit_sha"])
        if (revision and active_revision != revision) or (status and rstatus != status) or (not status and rstatus == "stale"):
            continue
        meta = json.loads(row["metadata"])
        classification = meta.get("classification", {})
        scopes = set(classification.get("anatomy", []))
        if scopes & set(excluded):
            continue
        # Assets are filtered by anatomy; knowledge cards describe transferable techniques and only
        # gain a score bonus from the anatomy they were measured on.
        if row["kind"] != "knowledge" and ((anatomy and scopes and anatomy not in scopes)
                                           or (scopes and inferred and not scopes & set(inferred))):
            continue
        if species and row["kind"] in {"character", "character_revision", "behavior"} and fold(species) not in fold(meta.get("species", "")):
            continue
        aliases = classification.get("aliases", [])
        generic = set(classification.get("generic", ())) | set(config["generic_aliases"])
        name_tokens = set(words(" ".join([ident, row["title"], meta.get("species", ""), *aliases])))
        exact = norm.strip() in {" ".join(words(item)) for item in [ident, row["title"], *aliases]}
        in_name = set(terms) & name_tokens
        in_body = set(terms) & set(words(row["body"][:42000]))
        named = any(phrase(norm, alias) for alias in aliases if alias not in generic)
        semantic = topics.get(ident, 0)
        rank = fts.get(ident)
        lexical = len(in_name) >= 2 or (len(terms) > 0 and len(in_body) >= max(2, (len(terms) + 1) // 2))
        if row["kind"] == "knowledge" and method == "hybrid" and not (exact or semantic):
            # In topic-bearing requests, unrelated card mentions are weak evidence.
            # For new topics, require a distinctive shared title or API token.
            api_tokens = set(words(" ".join(meta.get("apis", []))))
            anchors = set(terms) & (name_tokens | api_tokens)
            lexical = (not topics and lexical and any(len(token) >= config["distinctive_token_length"] for token in anchors))
        if method == "exact":
            score = 100 if exact else 0
        elif method == "metadata":
            score = 4 * len(in_name) + (20 if named or exact else 0)
            if not exact and not named and not in_name:
                score = 0
        elif method == "tags":
            score = semantic or (16 if scopes & set(inferred) else 0)
        elif method == "relationships":
            score = 18 if ident in related else 0
        elif method == "fts":
            score = max(1, 20 - rank / 10) if rank is not None and lexical else 0
        else:
            score = semantic + (12 if ident in related else 0)
            if exact or named or lexical:
                score += (80 if exact else 0) + (23 if named else 0) + 4 * len(in_name) + len(in_body)
                score += 4 / (1 + rank) if rank is not None else 0
                if scopes & set(inferred):
                    score += 4
            elif scopes & set(inferred) and row["kind"] == "character":
                score += 7
        if score:
            matches.append((score, ident, row))
    matches.sort(key=lambda result: (-result[0], result[1]))
    selected = []
    for score, ident, row in matches[offset:offset + limit]:
        selected.append(result_item(db, row, ident in stale, score))
    return {"results": selected, "total": len(matches), "next_offset": offset + limit if len(matches) > offset + limit else None,
            "anatomy": inferred, "gaps": gaps, "closed_gaps": sorted(set(probed) - set(gaps)),
            "elapsed_ms": round((time.perf_counter() - started) * 1000, 3),
            "context_bytes": len(encode(selected).encode("utf-8"))}


def result_item(db, row, stale, score):
    item = project(row, stale)
    item["score"] = round(score, 3)
    if row["kind"] == "knowledge":
        item["related_defects"] = [r["id"] for r in db.execute("SELECT id FROM current_record WHERE kind='defect' "
                                   "AND EXISTS(SELECT 1 FROM json_each(data, '$.knowledge_ids') WHERE value=?) "
                                   "ORDER BY id LIMIT 4", (row["id"],))]
    return item


def cards(db, ids):
    """Project named knowledge cards in the same shape as search results."""
    stale = stale_knowledge(db)
    results = []
    for ident in ids:
        row = db.execute("SELECT entry.*, source.checksum, source.commit_sha, source.dirty FROM entry JOIN source USING(path) "
                         "WHERE id=? AND kind='knowledge'", (ident,)).fetchone()
        if row is not None:
            results.append(result_item(db, row, ident in stale, 0))
    return results


def get(db, ident):
    row = db.execute("SELECT entry.*,source.checksum,source.commit_sha,source.dirty FROM entry JOIN source USING(path) "
                     "WHERE id=?", (ident,)).fetchone()
    if row is None:
        raise ValueError("Unknown indexed ID")
    result = project(row, ident in stale_knowledge(db), detail=True)
    result["relationships"] = [dict(row) for row in db.execute(
        "SELECT l.*,e.kind AS target_kind FROM link l JOIN entry e ON e.id=l.target "
        "WHERE origin=? OR target=? ORDER BY relation,origin,target LIMIT 25", (ident, ident))]
    return result


def search_records(db, query="", kind=None, production=None, limit=10, offset=0, history=False):
    if type(limit) is not int or type(offset) is not int or not 1 <= limit <= 25 or not 0 <= offset <= 5000:
        raise ValueError("Invalid pagination")
    if kind is not None and kind not in PRIVATE:
        raise ValueError("Unknown record kind")
    terms = set(words(query)) - STOP
    norm, anatomy, excluded, gaps = analyze(query)
    topics = topic_scores(norm, anatomy, excluded)
    table = "record" if history else "current_record"
    matching = []
    for row in db.execute(f"SELECT * FROM {table} WHERE (? IS NULL OR kind=?) AND (? IS NULL OR production=?) "
                          "ORDER BY created DESC,id,version DESC", (kind, kind, production, production)):
        row = dict(row)
        data = json.loads(row.pop("data"))
        tokens = set(words(encode(data) + " " + row["id"]))
        links = set(data.get("knowledge_ids", []))
        score = len(tokens & terms) + 4 * len(links & topics.keys())
        if not terms or score:
            matching.append((score, {**row, "data": data}))
    matching.sort(key=lambda item: -item[0])
    return {"results": [item[1] for item in matching[offset:offset + limit]], "total": len(matching),
            "next_offset": offset + limit if len(matching) > offset + limit else None}
