import json
import re
import uuid

from indexer import SECRET, git
from retrieval import ASSETS, analyze, get, search, search_records
from store import digest, encode, scoped, timestamp, transaction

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
CATEGORIES = set("anatomy silhouette geometry rigging animation contact rendering material lighting environment camera "
                 "storytelling performance workflow".split())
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
    for path in paths:
        if not isinstance(path, str) or not path.startswith(("framework/lemo-animation/", "films/")):
            raise ValueError("Evidence path outside framework or film scopes")
        target = scoped(root, path)
        if target.is_file():
            snapshots[path] = digest(target)
        elif must_exist:
            raise ValueError(f"Missing evidence path: {path}")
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
    if kind == "defect" and data["category"] not in CATEGORIES:
        raise ValueError("Unknown defect category")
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
            if not all(scoped(root, path).is_file() and digest(scoped(root, path)) == checksum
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


def prepare(db, root, query, production, revision, anatomy=None, limit=5):
    identifier(production)
    identifier(revision)
    if not db.execute("SELECT value FROM setting WHERE key='head'").fetchone():
        raise ValueError("Run memory sync before preparing a production")
    km = search(db, query, anatomy=anatomy, limit=limit)
    assets = {}
    for kind in ("character", "behavior", "environment", "utility", "prop"):
        asset_filter = anatomy if kind == "character" else None
        assets[kind] = search(db, query, (kind,), anatomy=asset_filter, limit=limit)["results"]
    gaps = list(km["gaps"])
    if "tongue-projection" in gaps or "arthropod" in km["anatomy"]:
        assets["prey"] = search(db, "Ruồi Lá", ("character",), limit=2)["results"]
    if "amphibian" in gaps:
        assets["character"] = [item for item in assets["character"]
                               if "amphibian" in item.get("classification", {}).get("anatomy", [])]
        assets["environment_candidates"] = search(db, "tropical forest mangrove", ("environment",), limit=3)["results"]
    if assets["character"]:
        for item in assets["character"][:2]:
            known = get(db, "revision:" + item["revision"])["relationships"]
            assets["behavior"].extend(get(db, edge["target"]) for edge in known if edge["relation"] == "supports_behavior"
                                      and edge["target"].rsplit(":", 1)[-1] in {"fly", "dive", "hover", "perch"})
        assets["behavior"] = list({row["id"]: row for row in assets["behavior"]}.values())[:12]
    if not assets["character"] and km["anatomy"]:
        gaps.append("compatible-character")
    experiences = search_records(db, query, "experience", limit=limit)["results"]
    controls = preventive(db, query, limit)["results"]
    relevant_knowledge = {item["id"] for item in km["results"]}
    refs = search(db, query, ("visual_reference", "production"), limit=4)["results"]
    if "avian" in km["anatomy"] or "tongue-projection" in gaps:
        for ident in ("production:boi-ca-directors-cut", "production:ca-cung-thu",
                      "file:framework/lemo-animation/benchmark/directors-cut/README.md"):
            try:
                item = get(db, ident)
            except ValueError:
                continue
            refs.append({key: item[key] for key in ("id", "title", "path", "revision", "status")})
    tests = sorted({test for item in km["results"] for test in item.get("tests", [])} |
                   {test for item in controls for test in item["tests"]})
    trace = {
        "trace_id": uuid.uuid4().hex, "created": timestamp(), "production": production, "revision": revision,
        "source_commit": git(root, "rev-parse", "HEAD").strip(),
        "index_commit": db.execute("SELECT value FROM setting WHERE key='head'").fetchone()[0],
        "query": query, "anatomy": km["anatomy"], "knowledge": km["results"], "assets": assets,
        "related_experiences": [{k: item[k] for k in ("id", "revision", "status")} |
                                {"problem": item["data"]["problem"], "constraints": item["data"]["constraints"]}
                                for item in experiences],
        "preventive_controls": controls, "tests": tests, "knowledge_gaps": sorted(set(gaps)),
        "visual_references": list({r["id"]: r for r in refs}.values()),
        "private_feedback_available": db.execute("SELECT EXISTS(SELECT 1 FROM current_record WHERE kind='feedback')").fetchone()[0] == 1,
        "retrieval": {"knowledge_ids": sorted(relevant_knowledge), "elapsed_ms": km["elapsed_ms"],
                      "context_bytes": km["context_bytes"]},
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
