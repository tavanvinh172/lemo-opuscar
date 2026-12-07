import json
import re
import uuid

from indexer import SECRET, git
from retrieval import cards, get, search, search_records, taxonomy
from store import encode, evidence_digest, timestamp, transaction

STATUSES = {"draft", "candidate", "experimental", "verified", "deprecated", "superseded", "rejected"}
KINDS = {
    "experience": {"problem", "context", "symptoms", "root_cause", "attempted_solutions", "rejected_solutions",
                   "successful_solution", "evidence", "source_files", "apis", "tests", "species", "constraints",
                   "date", "superseded_by"},
    "defect": {"category", "problem", "symptoms", "preventive_controls", "tests"},
    "feedback": {"feedback", "evidence_reference", "source", "aspect", "classification", "date"},
    "production_result": {"summary", "evidence", "metrics"},
    "test_evidence": {"test", "result", "evidence"},
    "proposal": {"problem", "scope", "evidence", "proposed_changes"},
}
SCOPES = {"film-specific", "species-specific", "reusable", "framework-level"}
STAGES = {"decision", "applied", "excluded", "defect", "qa", "result", "consolidation", "metric"}
COUNTERS = {"revisions", "defects", "repeated_defects", "user_interventions", "reused_assets", "reused_techniques",
            "retrieved_knowledge", "applied_knowledge", "incorrect_knowledge_usage", "verified_experiences",
            "tests_passed", "tests_total", "first_pass_accepted", "eligible_first_pass_reviews", "new_session_success"}
DURATIONS = {"production", "research", "modeling", "rigging", "animation", "environment_design", "render", "qa", "time_saved"}
TIMING_SCOPES = {"film", "framework_research", "new_technique"}


def identifier(value):
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9:._/-]{0,159}", value):
        raise ValueError("Invalid ID or revision")
    return value


def defect_category(value):
    data = taxonomy()
    if value in data["defect_categories"]:
        return value
    if value in data["defect_category_aliases"]:
        return data["defect_category_aliases"][value]
    raise ValueError("Unknown defect category")


def check_data(data):
    rendered = encode(data)
    if not isinstance(data, dict) or len(rendered) > 32000:
        raise ValueError("Expected a JSON object below 32,000 characters")
    if SECRET.search(rendered.replace(chr(92) + '"', '"')):
        raise ValueError("Credentials are forbidden in memory")
    if re.search(r'"(?:api[_-]?key|credentials?|password|private[_-]?key|access[_-]?token)"\s*:', rendered, re.I):
        raise ValueError("Credentials are forbidden in memory")
    if re.search(r'"(?:human[_-]?art[_-]?approval|approval[_-]?decision)"\s*:', rendered, re.I):
        raise ValueError("Only the official review may issue art approval")



def check_paths(root, paths, must_exist=False):
    if not isinstance(paths, list) or len(paths) > 30:
        raise ValueError("Expected a bounded list of repository-relative paths")
    snapshots = {}
    for reference in paths:
        base = reference.rpartition("@")[0] or reference if isinstance(reference, str) else ""
        if not base.startswith(("framework/lemo-animation/", "films/")):
            raise ValueError("Evidence path outside framework or film scopes")
        value = evidence_digest(root, reference)
        if value:
            snapshots[reference] = value
        elif must_exist:
            raise ValueError(f"Missing evidence path: {reference}")
    return snapshots


def validate_metrics(metrics):
    if not isinstance(metrics, dict):
        raise ValueError("Expected metrics object")
    if metrics.get("scope") not in TIMING_SCOPES:
        raise ValueError("Metrics must specify film, framework_research or new_technique scope")
    for field, value in metrics.items():
        if field == "scope":
            continue
        if field == "complexity" and isinstance(value, str) and value.strip():
            continue
        if field == "visual_approval" and value == "pending":
            continue
        if field in COUNTERS and type(value) is int and value >= 0:
            continue
        if field.endswith("_seconds") and field[:-8] in DURATIONS and type(value) in (int, float) and value >= 0:
            continue
        raise ValueError(f"Invalid metric: {field}")


def record(db, root, kind, id, revision, data, production=None, status="candidate", version=None):
    identifier(id)
    identifier(revision)
    if production is not None:
        identifier(production)
    check_data(data)
    if kind not in KINDS or status not in STATUSES:
        raise ValueError("Unknown kind or verification status")
    missing = KINDS[kind] - data.keys()
    if missing:
        raise ValueError("Missing fields: " + ", ".join(sorted(missing)))
    if kind == "defect":
        data = {**data, "category": defect_category(data["category"])}
    if kind in {"experience", "defect", "feedback", "production_result", "test_evidence"} and not production:
        raise ValueError("Production ID is required")
    if kind == "feedback":
        classes = {"explicit_preference", "inferred_preference", "production_feedback", "pending_approval"}
        if data["classification"] not in classes or data["source"] not in {"human", "agent"}:
            raise ValueError("Record scoped feedback only; Human Art Approval belongs in the official review")
        if (data["classification"] == "inferred_preference") != (data["source"] == "agent"):
            raise ValueError("Mark agent inference as inferred preference")
        if any(not isinstance(data[field], str) or not data[field].strip()
               for field in ("feedback", "evidence_reference", "aspect", "date")):
            raise ValueError("Feedback needs a quote, source reference, aspect and date")
    if kind == "proposal" and (status == "verified" or data["scope"] not in SCOPES):
        raise ValueError("A proposal must have a valid scope and cannot publish verified knowledge")
    if kind == "production_result":
        validate_metrics(data["metrics"])
    if kind == "test_evidence" and data["result"] not in {"pass", "fail", "pending"}:
        raise ValueError("Test result must be pass, fail or pending")
    if status == "superseded" and not data.get("superseded_by"):
        raise ValueError("Supersession requires a successor ID")
    snapshots = {}
    for key in ("evidence", "source_files", "tests"):
        if key in data:
            snapshots.update(check_paths(root, data[key], status == "verified"))
    if status == "verified" and not snapshots:
        raise ValueError("Verification requires repository evidence")
    if kind == "test_evidence" and status == "verified" and data["result"] != "pass":
        raise ValueError("Only passing test evidence can be verified")
    payload = encode({**data, "evidence_sha256": snapshots})
    with transaction(db):
        prior = db.execute("SELECT * FROM current_record WHERE id=?", (id,)).fetchone()
        if prior and (prior["kind"] != kind or prior["production"] != production):
            raise ValueError("Record identity and production are immutable")
        if prior and prior["revision"] == revision and prior["status"] == status and prior["data"] == payload:
            return {"id": id, "version": prior["version"], "unchanged": True}
        latest = prior["version"] if prior else 0
        if (prior or version is not None) and (type(version) is not int or version != latest):
            raise ValueError(f"Version conflict: expected version={latest}")
        if status == "verified" and kind in {"experience", "defect"}:
            proof = db.execute("SELECT * FROM current_record WHERE id=? AND kind='test_evidence' AND status='verified'",
                               (data.get("test_evidence_id"),)).fetchone()
            if (not proof or proof["revision"] != revision or proof["production"] != production or not data.get("tests")
                    or not data.get("evidence") or not data.get("root_cause")):
                raise ValueError("Verification requires same-revision passing test evidence, root cause, tests and evidence files")
            proof_data = json.loads(proof["data"])
            if not all(evidence_digest(root, path) == checksum
                       for path, checksum in proof_data["evidence_sha256"].items()):
                raise ValueError("Test evidence has changed")
            if kind == "experience" and not data["successful_solution"]:
                raise ValueError("Verified experience requires a successful solution")
            if kind == "defect" and not data.get("corrective_action"):
                raise ValueError("Verified defect requires a corrective action")
        if data.get("superseded_by"):
            successor = db.execute("SELECT id FROM current_record WHERE id=? AND kind=?", (data["superseded_by"], kind)).fetchone()
            if successor is None or successor["id"] == id:
                raise ValueError("Supersession requires another existing record of the same kind")
        for conflict_id in data.get("conflicts_with", []):
            conflict = db.execute("SELECT id FROM current_record WHERE id=? AND kind=?", (conflict_id, kind)).fetchone()
            if conflict is None or conflict_id == id or not data.get("constraints"):
                raise ValueError("Conflict references require another same-kind record and an applicability constraint")
        if data.get("recurrence_of"):
            original = db.execute("SELECT id FROM current_record WHERE id=? AND kind='defect'", (data["recurrence_of"],)).fetchone()
            if original is None or original["id"] == id or kind != "defect":
                raise ValueError("Recurrence requires a different defect ID")
        db.execute("INSERT INTO record VALUES (?,?,?,?,?,?,?,?)",
                   (id, latest + 1, kind, production, revision, status, timestamp(), payload))
    return {"id": id, "version": latest + 1, "unchanged": False}


def delete_feedback(db, id):
    with transaction(db):
        deleted = db.execute("DELETE FROM record WHERE id=? AND kind='feedback'", (identifier(id),)).rowcount
    if deleted:
        db.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    return {"deleted_versions": deleted}


def preventive(db, query, limit=5):
    relevant = search_records(db, query, "defect", limit=limit)
    return {"results": [{
        "id": row["id"], "revision": row["revision"], "status": row["status"],
        "category": row["data"]["category"], "symptoms": row["data"]["symptoms"],
        "controls": row["data"]["preventive_controls"], "tests": row["data"]["tests"],
        "recurrence_of": row["data"].get("recurrence_of"),
    } for row in relevant["results"]]}


def follow(db, ident, relation, seen):
    found = []
    for row in db.execute("SELECT origin,target FROM link WHERE relation=? AND (origin=? OR target=?) "
                          "ORDER BY origin,target", (relation, ident, ident)):
        other = row["target"] if row["origin"] == ident else row["origin"]
        if other in seen:
            continue
        seen.add(other)
        try:
            item = get(db, other)
        except ValueError:
            continue
        found.append({key: item[key] for key in ("id", "title", "path", "revision", "status")})
    return found


def prepare(db, root, query, production, revision, anatomy=None, limit=5):
    identifier(production)
    identifier(revision)
    if not db.execute("SELECT value FROM setting WHERE key='head'").fetchone():
        raise ValueError("Run memory sync before preparing a production")
    data = taxonomy()
    compatibility = data["compatibility"]
    km = search(db, query, anatomy=anatomy, limit=limit)
    assets = {}
    for kind in ("character", "behavior", "environment", "utility", "prop"):
        asset_filter = anatomy if kind == "character" else None
        assets[kind] = search(db, query, (kind,), anatomy=asset_filter, limit=limit)["results"]
    gaps = list(km["gaps"])
    inferred = set(km["anatomy"])
    prey_anatomy = []
    for key in sorted(inferred & set(compatibility["prey_by_anatomy"])):
        prey_anatomy.extend(compatibility["prey_by_anatomy"][key])
    prey = []
    for target in dict.fromkeys(prey_anatomy):
        # Only prey the brief actually names; incidental token overlap is not a candidate.
        prey.extend(item for item in search(db, query, ("character",), anatomy=target, method="metadata",
                                            limit=compatibility["prey_limit"])["results"]
                    if item["score"] >= compatibility["prey_min_score"])
    if prey:
        assets["prey"] = list({item["id"]: item for item in prey}.values())[:compatibility["prey_limit"]]
    elif prey_anatomy:
        gaps.append("prey-asset")
    hints = [compatibility["environment_hints"][key] for key in sorted(inferred & set(compatibility["environment_hints"]))]
    if hints:
        assets["environment_candidates"] = search(db, " ".join(hints), ("environment",),
                                                  limit=compatibility["environment_limit"])["results"]
    if assets["character"]:
        for item in assets["character"][:2]:
            try:
                known = get(db, "revision:" + item["revision"])["relationships"]
            except ValueError:
                continue
            assets["behavior"].extend(get(db, edge["target"]) for edge in known if edge["relation"] == "supports_behavior")
        assets["behavior"] = list({row["id"]: row for row in assets["behavior"]}.values())[:compatibility["behavior_limit"]]
    if not assets["character"] and km["anatomy"]:
        gaps.append("compatible-character")
    # Selected assets declare the techniques they are built on; the brief need not name them.
    asset_techniques = []
    origins = [item["id"] for item in assets["character"] + assets["behavior"]]
    for origin in origins:
        targets = [row["target"] for row in db.execute(
            "SELECT target FROM link WHERE origin=? AND relation='uses_technique' ORDER BY target", (origin,))]
        asset_techniques.extend(cards(db, [target for target in targets if target not in {item["id"] for item in km["results"]}
                                           and target not in {item["id"] for item in asset_techniques}]))
    knowledge = km["results"] + asset_techniques
    experiences = search_records(db, query, "experience", limit=limit)["results"]
    controls = preventive(db, query, limit)["results"]
    relevant_knowledge = {item["id"] for item in knowledge}
    refs = search(db, query, ("visual_reference", "production"), limit=4)["results"]
    seen = {item["id"] for item in refs}
    for ident in sorted(relevant_knowledge):
        for demonstrated in follow(db, ident, "demonstrated_in", seen):
            refs.append(demonstrated)
            refs.extend(follow(db, demonstrated["id"], "visual_reference", seen))
    tests = sorted({test for item in knowledge for test in item.get("tests", [])} |
                   {test for item in controls for test in item["tests"]})
    trace = {
        "trace_id": uuid.uuid4().hex, "created": timestamp(), "production": production, "revision": revision,
        "source_commit": git(root, "rev-parse", "HEAD").strip(),
        "index_commit": db.execute("SELECT value FROM setting WHERE key='head'").fetchone()[0],
        "query": query, "anatomy": km["anatomy"], "knowledge": knowledge, "assets": assets,
        "asset_techniques": [item["id"] for item in asset_techniques],
        "related_experiences": [{k: item[k] for k in ("id", "revision", "status")} |
                                {"problem": item["data"]["problem"], "constraints": item["data"]["constraints"]}
                                for item in experiences],
        "preventive_controls": controls, "tests": tests, "knowledge_gaps": sorted(set(gaps)),
        "closed_gaps": km.get("closed_gaps", []),
        "visual_references": list({r["id"]: r for r in refs}.values()),
        "private_feedback_available": db.execute("SELECT EXISTS(SELECT 1 FROM current_record WHERE kind='feedback')").fetchone()[0] == 1,
        "retrieval": {"knowledge_ids": sorted(relevant_knowledge), "elapsed_ms": km["elapsed_ms"],
                      "context_bytes": km["context_bytes"] + sum(len(encode(item)) for item in asset_techniques)},
    }
    # Private feedback stays in the profile rather than being copied into a committable receipt.
    with transaction(db):
        db.execute("INSERT INTO trace VALUES (?,?,?,?,?)",
                   (trace["trace_id"], production, revision, trace["created"], encode(trace)))
    return trace


def event(db, root, trace_id, stage, data, id=None):
    identifier(trace_id)
    if stage not in STAGES:
        raise ValueError("Unknown production stage")
    check_data(data)
    id = identifier(id or uuid.uuid4().hex)
    if stage in {"applied", "excluded"}:
        if not data.get("ids") or not isinstance(data["ids"], list) or not data.get("reason"):
            raise ValueError("Usage decisions need IDs and a reason")
        for ref in data["ids"]:
            identifier(ref)
    if stage == "metric":
        validate_metrics(data)
    if stage in {"qa", "result", "consolidation"} and not data.get("evidence"):
        raise ValueError("This stage requires evidence paths")
    if stage == "consolidation" and data.get("scope") not in SCOPES:
        raise ValueError("Consolidation requires a valid scope")
    if stage == "qa" and set(data) - {"result", "tests", "evidence", "notes", "gate"}:
        raise ValueError("QA activity cannot issue art approval")
    if "evidence" in data:
        data = {**data, "evidence_sha256": check_paths(root, data["evidence"], True)}
    with transaction(db):
        prior = db.execute("SELECT * FROM event WHERE id=?", (id,)).fetchone()
        if prior:
            if (prior["trace_id"], prior["stage"], prior["data"]) == (trace_id, stage, encode(data)):
                return {"id": id, "unchanged": True}
            raise ValueError("Event ID already used")
        exists = db.execute("SELECT id FROM trace WHERE id=?", (trace_id,)).fetchone()
        if not exists:
            raise ValueError("Unknown production trace")
        db.execute("INSERT INTO event VALUES (?,?,?,?,?)", (id, trace_id, stage, timestamp(), encode(data)))
    return {"id": id, "unchanged": False}


def trace_report(db, trace_id):
    trace = db.execute("SELECT data FROM trace WHERE id=?", (identifier(trace_id),)).fetchone()
    if not trace:
        raise ValueError("Unknown production trace")
    return {**json.loads(trace["data"]), "events": [
        {**dict(row), "data": json.loads(row["data"])}
        for row in db.execute("SELECT * FROM event WHERE trace_id=? ORDER BY created,id", (trace_id,))
    ]}


def analytics(db, production=None, limit=10, offset=0):
    rows = db.execute("SELECT id FROM trace WHERE (? IS NULL OR production=?) ORDER BY created DESC LIMIT ? OFFSET ?",
                      (production, production, limit + 1, offset)).fetchall()
    results = []
    for row in rows[:limit]:
        trace = trace_report(db, row["id"])
        selected = set(trace["retrieval"]["knowledge_ids"])
        applied = {ident for entry in trace["events"] if entry["stage"] == "applied"
                   for ident in entry["data"]["ids"]}
        records = db.execute("SELECT id,kind,status,data FROM current_record WHERE production=? AND revision=?",
                             (trace["production"], trace["revision"])).fetchall()
        defects = [json.loads(r["data"]) for r in records if r["kind"] == "defect"]
        results.append({
            "trace_id": row["id"], "production": trace["production"], "revision": trace["revision"],
            "knowledge_retrieved": sorted(selected), "knowledge_applied": sorted(applied & selected),
            "knowledge_application_rate": len(applied & selected) / len(selected) if selected else None,
            "assets_applied": sorted(ident for ident in applied if ident.startswith(("character:", "revision:", "environment:"))),
            "recorded_defects": len(defects), "repeated_defects": sum(bool(d.get("recurrence_of")) for d in defects),
            "verified_experiences": sum(r["kind"] == "experience" and r["status"] == "verified" for r in records),
            "retrieval": trace["retrieval"], "measured": [e["data"] for e in trace["events"] if e["stage"] == "metric"],
            "qa": [e["data"] for e in trace["events"] if e["stage"] == "qa"],
        })
    return {"results": results, "next_offset": offset + limit if len(rows) > limit else None}
