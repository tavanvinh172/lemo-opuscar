import hashlib
import json
import os
import posixpath
import re
import sqlite3
import subprocess
import unicodedata
from collections import Counter
from functools import lru_cache
from pathlib import Path, PurePosixPath

from store import BASELINE, FRAMEWORK, HERE, digest, encode, evidence_digest, integrity, scoped, transaction

INDEX_FORMAT = "1"
TEXT = {".md", ".mjs", ".js", ".jsx", ".py", ".csv", ".json", ".txt", ".glsl"}
MEDIA = {".glb", ".gltf", ".blend", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".wav", ".mov"}
FILM_MANIFESTS = {"production.json", "checkpoint.json", "benchmark.json", "production-lock.json", "source-lock.json", "art-checkpoint.json"}
ROOT_DOCS = {"AGENTS.md", "CLAUDE.md", "DIRECTOR.md", "TECHNIQUE.md", "LICENSE", "REUSE.toml"}
SENSITIVE_NAMES = {"credentials", "credential", "secrets", "secret", "token", "tokens", "api-keys"}
EXCLUDED = {"node_modules", "__pycache__", "tmp", "scratch", ".lemo-memory", "voices"}
PATH_PATTERN = re.compile(r'(?:(?:\.\./)+|(?<![\w/])(?:runtime|tests|tools|examples|films|benchmark|framework)/)[\w./-]+\.[a-zA-Z0-9]+')
SECRET = re.compile(
    r'(?:sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{18,}|gh[pousr]_[A-Za-z0-9_]{15,}|'
    r'AKIA[A-Z0-9]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|'
    r'\b(?:api[_-]?key|password|client[_-]?secret|access[_-]?token)\s*[:=]\s*["\'][^"\'\s]{12,}["\'])',
    re.I,
)


def fold(text):
    return "".join(ch for ch in unicodedata.normalize("NFKD", text.lower().replace("đ", "d"))
                   if not unicodedata.combining(ch))


@lru_cache(maxsize=4)
def _taxonomy(base, mtime):
    return json.loads((Path(base) / "taxonomy.json").read_text(encoding="utf-8"))


def load_taxonomy(root=None):
    base = Path(root) / FRAMEWORK / "memory" if root is not None else HERE
    return _taxonomy(str(base), (base / "taxonomy.json").stat().st_mtime_ns)


def words(text):
    return re.findall(r"[^\W_]+", fold(text), flags=re.UNICODE)


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args], timeout=45).decode("utf-8", errors="replace")


def provenance(root):
    head = git(root, "rev-parse", "HEAD").strip()
    dirty = set(git(root, "diff", "HEAD", "--name-only", "-z").split("\0"))
    commits = {}
    commit = None
    for part in git(root, "log", "--format=%x01%H", "--name-only", "-z", "--", FRAMEWORK, "films", *sorted(ROOT_DOCS)).split("\0"):
        piece = part.strip("\n")
        if piece.startswith("\x01"):
            commit = piece[1:]
        elif piece and commit:
            commits.setdefault(piece, commit)
    return head, dirty, commits


def source_paths(root):
    tracked = set(git(root, "ls-files", "-z", "--", "films").split("\0"))
    known_films = {str(PurePosixPath(p).parent) for p in tracked if PurePosixPath(p).name in FILM_MANIFESTS}
    known_films = sorted(known_films, key=lambda p: p.count("/"))
    scopes = [root / FRAMEWORK]
    films = root / "films"
    if films.is_dir():
        for project in films.iterdir():
            relative = project.relative_to(root).as_posix()
            if (project / "production.json").is_file() or (project / "checkpoint.json").is_file() or any(
                path == relative or path.startswith(relative + "/") for path in known_films
            ):
                scopes.append(project)
    yield from (name for name in sorted(ROOT_DOCS) if (root / name).is_file())
    for scope in scopes:
        for directory, dirs, files in os.walk(scope):
            dirs[:] = sorted(d for d in dirs if d not in EXCLUDED and not d.startswith("."))
            for name in sorted(files):
                path = Path(directory) / name
                if (name.startswith(".") or path.suffix.lower() not in TEXT | MEDIA or name == "package-lock.json"
                        or path.stem.lower() in SENSITIVE_NAMES):
                    continue
                rel = path.relative_to(root).as_posix()
                inside_framework = rel.startswith(FRAMEWORK + "/")
                if inside_framework and rel.startswith(FRAMEWORK + "/memory/"):
                    continue
                if not inside_framework and rel not in tracked and not (
                    Path(rel).parent == scope.relative_to(root)
                    or name in FILM_MANIFESTS
                    or (path.suffix.lower() in MEDIA and path.is_relative_to(scope / "out"))
                    or name.startswith(("QA", "POST-PRODUCTION", "PRODUCTION_LOG", "visual-review", "geometry-qa", "media", "frames"))
                ):
                    continue
                try:
                    resolved = scoped(root, rel)
                except ValueError:
                    continue
                if resolved.is_file():
                    yield rel


def kind_for(path, data):
    p = PurePosixPath(path)
    name = p.name.lower()
    if data.get("schema", "").startswith("lemo-source-lock/"):
        return "lock"
    if data.get("schema", "").startswith("lemo-production/"):
        return "production"
    if name == "character.json":
        return "character_manifest"
    if "/knowledge/" in path and re.match(r"\d\d-", name):
        return "knowledge"
    if name == "skill.md":
        return "skill"
    if name.startswith("production_log"):
        return "production_log"
    if name.startswith(("post-production", "retrospective", "learning")):
        return "retrospective"
    if name.startswith(("qa", "geometry-qa", "visual-review", "review", "art-checkpoint", "media.", "frames.")):
        return "qa"
    if "transfer-matrix" in name:
        return "transfer"
    if name in {"research.md", "proof.md"}:
        return "research"
    if name == "references.md" or path == f"{FRAMEWORK}/benchmark/directors-cut/README.md":
        return "visual_reference"
    if name.startswith("regression"):
        return "regression"
    if "/tests/" in path:
        return "test"
    if "/tools/" in path or "/standards/" in path:
        return "tool" if "/tools/" in path else "standard"
    if re.search(r"(?:quality|standard|bible|workflow)", name) or path in ROOT_DOCS:
        return "standard"
    if p.suffix.lower() in MEDIA:
        return "media"
    if "/runtime/" in path:
        if p.suffix == ".glsl":
            return "shader"
        if "/vfx/" in path:
            return "vfx"
        if "/interaction/" in path:
            return "utility"
        if "material" in name:
            return "material"
        return "runtime"
    return "document"


def references(path, body):
    result = set()
    for raw in PATH_PATTERN.findall(body):
        if raw.startswith("../"):
            relative = posixpath.normpath(posixpath.join(posixpath.dirname(path), raw))
        elif raw.startswith(("framework/", "films/")):
            relative = raw
        else:
            relative = f"{FRAMEWORK}/{raw}"
        if relative.startswith((FRAMEWORK + "/", "films/")) and "node_modules/" not in relative:
            result.add(relative)
    return sorted(result)


def data_for(path, body):
    if path.endswith(".json") and body:
        try:
            data = json.loads(body)
        except ValueError:
            return {}
        if isinstance(data, dict):
            if not isinstance(data.get("schema", ""), str):
                data.pop("schema", None)
            return data
    return {}


def file_entry(path, body, data, root=None):
    name = PurePosixPath(path).name
    kind = kind_for(path, data)
    title = next(iter(re.findall(r"^#\s+(.+)$", body, re.M)), None) or data.get("title") or name
    revision = data.get("revision")
    metadata = {"provenance": "extracted", "references": references(path, body)}
    entry_id = "file:" + path
    status = "indexed"
    if kind == "knowledge":
        entry_id = "K-" + name[:2]
        headings = re.split(r"^##\s+", body, flags=re.M)[1:]
        sections = {fold(part.split("\n", 1)[0]): part.partition("\n")[2].strip() for part in headings}
        metadata["classification"] = load_taxonomy(root)["knowledge"].get(entry_id, {})
        metadata["summary"] = sections.get("van de", "")[:400]
        metadata["limitations"] = sections.get("loi thuong gap", "")[:900]
        metadata["license_and_source"] = sections.get("nguon va license", "")[:600]
        metadata["apis"] = list(dict.fromkeys(re.findall(r"`([A-Za-z_$][\w.$]*)\s*(?:\(|`)", sections.get("api va module", body))))[:45]
        metadata["tests"] = [ref for ref in metadata["references"] if "/tests/" in ref]
        metadata["source_paths"] = [ref for ref in metadata["references"] if "/runtime/" in ref]
        metadata["research_ids"] = sorted(set(re.findall(r"\b[A-Z]\d{2}\b", metadata["license_and_source"])))
        metadata["examples"] = [ref for ref in metadata["references"] if "/examples/" in ref or ref.startswith("films/")]
        status = "verified" if metadata["tests"] and metadata["license_and_source"] else "candidate"
    if kind == "transfer":
        sources = []
        for line in body.splitlines():
            if not re.match(r"^\| [A-Z]\d{2} \|", line):
                continue
            columns = [column.strip().strip("`") for column in line.strip("|").split("|")]
            if len(columns) == 8 and re.fullmatch(r"[0-9a-f]{7,40}", columns[4]):
                sources.append(dict(zip(("id", "technique", "repository", "stars", "commit", "license", "source_path", "api"), columns)))
        metadata["research_sources"] = sources
    if kind == "production":
        slug = PurePosixPath(path).parent.name
        entry_id = "production:" + slug
        metadata.update({key: data[key] for key in ("cast", "environment", "environmentAssets", "profile",
                       "shots", "scenes", "render", "visualEvidence", "narration", "audio") if key in data})
    if kind == "lock":
        metadata.update({key: data[key] for key in ("entry", "characters", "environment", "files", "fingerprint") if key in data})
    if kind in {"qa", "regression", "character_manifest"}:
        metadata.update({key: data[key] for key in ("schema", "status", "scope", "approval", "technicalPass", "agentReview",
                       "humanArtApproval", "human", "render", "duration", "durationSeconds") if key in data})
    if isinstance(revision, (int, float)):
        revision = str(revision)
    return (entry_id, kind, str(title), path, revision if isinstance(revision, str) else None, status, body, encode(metadata))


def catalog_entries(root):
    catalog = json.loads(subprocess.check_output(["node", str(root / FRAMEWORK / "memory/catalog.mjs")], timeout=30))
    out = []
    edges = []
    taxonomy = load_taxonomy(root)
    def add(identifier, kind, title, path, metadata):
        out.append((identifier, kind, title, f"{FRAMEWORK}/{path}", metadata.get("revision"),
                    "indexed", "", encode({"provenance": "extracted", **metadata})))
    for key, item in catalog["characters"].items():
        actor = "character:" + key
        manifest = "runtime/characters/revisions.json"
        item["classification"] = taxonomy["characters"].get(key, {})
        add(actor, "character", item["name"], manifest, item)
        revision = "revision:" + item["revision"]
        add(revision, "character_revision", item["revision"], manifest, item)
        edges.append((actor, "has_revision", revision))
        for field, kind in (("modelRevision", "model"), ("rigRevision", "rig")):
            target = kind + ":" + item[field]
            add(target, kind, item[field], manifest, {"revision": item[field], "implementation": item["implementation"]})
            edges.append((revision, "uses_" + kind, target))
        for behavior in item["behaviors"]:
            target = f"behavior:{key}:{behavior}"
            add(target, "behavior", behavior, "runtime/characters/catalog.mjs",
                {"character": key, "revision": item["behaviorRevision"], "species": item["species"],
                 "classification": item["classification"]})
            edges.append((revision, "supports_behavior", target))
    for group, kind, path in (
        ("environments", "environment", "runtime/environments/catalog.mjs"),
        ("props", "prop", "runtime/environments/catalog.mjs"),
        ("lighting", "lighting", "runtime/art/presets.mjs"),
        ("cameras", "camera", "runtime/cameras.mjs"),
        ("profiles", "profile", "runtime/film/profiles.mjs"),
        ("runtime", "runtime_revision", "runtime/revisions.mjs"),
    ):
        for key, item in catalog[group].items():
            if not isinstance(item, dict):
                item = {"revision" if group == "runtime" else "description": item}
            if kind == "environment":
                item["classification"] = {"aliases": taxonomy.get("environments", {}).get(key, [])}
            add(kind + ":" + key, kind, item.get("label", key), path, item)
    return out, edges


def historical_entries(db, catalog):
    current = {row[0] for row in catalog}
    evidence = {}
    links = []
    for row in db.execute("SELECT id,path,metadata FROM entry WHERE kind IN ('lock','transfer') ORDER BY path"):
        metadata = json.loads(row["metadata"])
        if row["id"].endswith("TRANSFER-MATRIX.md"):
            for item in metadata.get("research_sources", []):
                ident = "research:" + item["id"]
                evidence[ident] = (ident, "research_source", item["technique"], row["path"], item["commit"],
                                   "indexed", "", encode({"provenance": "extracted", **item}))
            continue
        for actor in metadata.get("characters", []):
            if not isinstance(actor, dict) or not isinstance(actor.get("revision"), str) or not actor.get("id"):
                continue
            ident = "revision:" + actor["revision"]
            if ident not in current:
                evidence.setdefault(ident, (ident, "character_revision", actor["revision"], row["path"],
                    actor["revision"], "historical", "", encode({"provenance": "production_lock", **actor})))
            links.append(("character:" + actor["id"], "has_revision", ident))
            links.append((row["id"], "locks_character_revision", ident))
        environment = metadata.get("environment")
        if isinstance(environment, dict) and isinstance(environment.get("revision"), str) and environment.get("id"):
            ident = "environment_revision:" + environment["revision"]
            evidence.setdefault(ident, (ident, "environment_revision", environment["revision"], row["path"],
                environment["revision"], "historical", "", encode({"provenance": "production_lock", **environment})))
            links.append(("environment:" + environment["id"], "has_revision", ident))
            links.append((row["id"], "locks_environment_revision", ident))
    return list(evidence.values()), links


def historical_checksum(root, commit, path):
    result = subprocess.run(["git", "-C", str(root), "show", f"{commit}:{path}"],
                            capture_output=True, timeout=15, check=False)
    return hashlib.sha256(result.stdout).hexdigest() if result.returncode == 0 else None


def sync(db, root, rebuild=False):
    head, dirty, commits = provenance(root)
    files = sorted(set(source_paths(root)))
    baseline_available = subprocess.run(["git", "-C", str(root), "cat-file", "-e", BASELINE + "^{commit}"],
                                        capture_output=True, timeout=15).returncode == 0
    historical = {}
    if baseline_available:
        tracked_baseline_changes = set(git(root, "diff", BASELINE, "HEAD", "--name-only", "-z").split("\0"))
    else:
        tracked_baseline_changes = set()
    with transaction(db):
        format_record = db.execute("SELECT value FROM setting WHERE key='index_format'").fetchone()
        rebuild = rebuild or format_record is None or format_record["value"] != INDEX_FORMAT
        prior = {row["path"]: row for row in db.execute("SELECT * FROM source")}
        if rebuild:
            prior_dependencies = {(r["origin"], r["path"]): r["checksum"]
                                  for r in db.execute("SELECT * FROM dependency")}
            db.execute("DELETE FROM source")
        else:
            prior_dependencies = {}
        counts = Counter()
        for path in files:
            location = scoped(root, path)
            checksum = digest(location)
            old = prior.get(path)
            if old and old["checksum"] == checksum and not rebuild:
                current_commit = commits.get(path)
                current_dirty = int(path in dirty or current_commit is None)
                if old["commit_sha"] != current_commit or old["dirty"] != current_dirty:
                    db.execute("UPDATE source SET commit_sha=?,dirty=? WHERE path=?", (current_commit, current_dirty, path))
                continue
            body = ""
            if location.suffix.lower() in TEXT and location.stat().st_size <= 1024 * 1024:
                body = SECRET.sub("[redacted]", location.read_text(encoding="utf-8-sig", errors="replace"))
            data = data_for(path, body)
            db.execute("INSERT INTO source VALUES (?,?,?,?) ON CONFLICT(path) DO UPDATE SET checksum=excluded.checksum,"
                       " commit_sha=excluded.commit_sha, dirty=excluded.dirty",
                       (path, checksum, commits.get(path), int(path in dirty or path not in commits)))
            db.execute("DELETE FROM entry WHERE path=? AND kind NOT IN ('character','character_revision','behavior','model','rig',"
                       "'environment','environment_revision','prop','lighting','camera','profile','runtime_revision','research_source')", (path,))
            row = file_entry(path, body, data, root)
            db.execute("INSERT INTO entry VALUES (?,?,?,?,?,?,?,?)", row)
            counts["updated" if old else "added"] += 1
            for ref in json.loads(row[-1])["references"]:
                if row[1] in {"knowledge", "test", "research", "document"}:
                    try:
                        target = scoped(root, ref)
                    except ValueError:
                        continue
                    previous = prior_dependencies.get((row[0], ref), ...)
                    if previous is not ... and old and old["checksum"] == checksum:
                        value = previous
                    else:
                        value = digest(target) if target.is_file() else None
                        # Fresh indexes retain the expected revision of unchanged baseline cards.
                        if (row[1] == "knowledge" and old is None and path not in dirty and baseline_available
                                and path not in tracked_baseline_changes and "/runtime/" in ref
                                and (ref in tracked_baseline_changes or ref in dirty)):
                            if ref not in historical:
                                historical[ref] = historical_checksum(root, BASELINE, ref)
                            if historical[ref] is not None:
                                value = historical[ref]
                    db.execute("INSERT INTO dependency VALUES (?,?,?)", (row[0], ref, value))
        removed = set(prior) - set(files)
        db.executemany("DELETE FROM source WHERE path=?", ((p,) for p in removed))
        rows, edges = catalog_entries(root)
        historical_rows, historical_edges = historical_entries(db, rows)
        rows.extend(historical_rows)
        edges.extend(historical_edges)
        expected_catalog = {row[0] for row in rows}
        for row in rows:
            db.execute("INSERT INTO entry VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET "
                       "title=excluded.title, path=excluded.path, revision=excluded.revision, status=excluded.status, metadata=excluded.metadata "
                       "WHERE entry.title<>excluded.title OR entry.path<>excluded.path OR "
                       "entry.revision IS NOT excluded.revision OR entry.status<>excluded.status OR entry.metadata<>excluded.metadata", row)
        for row in db.execute("SELECT id FROM entry WHERE id NOT LIKE 'file:%' AND id NOT LIKE 'K-%' AND id NOT LIKE 'production:%'").fetchall():
            if row["id"] not in expected_catalog:
                db.execute("DELETE FROM entry WHERE id=?", (row["id"],))
        desired = set(edges)
        entries = {row["id"]: row for row in db.execute("SELECT id, kind, path, metadata FROM entry")}
        by_path = {row["path"]: row["id"] for row in entries.values() if row["id"].startswith(("file:", "K-", "production:"))}
        for ident, row in entries.items():
            metadata = json.loads(row["metadata"])
            for ref in metadata.get("references", []):
                if ref in by_path and by_path[ref] != ident:
                    desired.add((ident, "references", by_path[ref]))
            if row["kind"] == "knowledge":
                for source in metadata.get("research_ids", []):
                    desired.add((ident, "references_research", "research:" + source))
            if row["kind"] == "production":
                for actor in metadata.get("cast", []):
                    if isinstance(actor, dict):
                        desired.add((ident, "uses_character_revision", f"revision:{actor.get('baseline')}"))
                desired.add((ident, "uses_environment", "environment:" + str(metadata.get("environment"))))
        taxonomy = load_taxonomy(root)
        # Taxonomy owns knowledge classification; refresh it even when the card file is unchanged.
        for row in db.execute("SELECT id,metadata FROM entry WHERE kind='knowledge'").fetchall():
            metadata = json.loads(row["metadata"])
            classification = taxonomy["knowledge"].get(row["id"], {})
            if metadata.get("classification") != classification:
                metadata["classification"] = classification
                db.execute("UPDATE entry SET metadata=? WHERE id=?", (encode(metadata), row["id"]))
        desired.update(tuple(edge) for edge in taxonomy.get("relationships", []))
        desired = {edge for edge in desired if edge[0] in entries and edge[2] in entries}
        existing = {tuple(row) for row in db.execute("SELECT * FROM link")}
        db.executemany("DELETE FROM link WHERE origin=? AND relation=? AND target=?", sorted(existing - desired))
        db.executemany("INSERT INTO link VALUES (?,?,?)", sorted(desired - existing))
        fts = update_fts(db)
        db.executemany("INSERT INTO setting VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                       [("head", head), ("baseline", BASELINE), ("fts5", str(int(fts))), ("index_format", INDEX_FORMAT)])
    return {"head": head, "baseline": BASELINE, "added": counts["added"], "updated": counts["updated"],
            "deleted": len(removed), "sources": len(files), "entries": len(entries), "fts5": fts}


def update_fts(db):
    try:
        db.execute("CREATE VIRTUAL TABLE IF NOT EXISTS search_fts USING fts5(id UNINDEXED,title,body,tokenize='unicode61 remove_diacritics 2')")
        db.execute("SELECT id FROM search_fts LIMIT 1").fetchone()
    except sqlite3.OperationalError as exc:
        if "no such module" in str(exc):
            return False
        raise
    desired = {r["id"]: (fold(r["title"]), fold(r["body"] + " " + r["metadata"]))
               for r in db.execute("SELECT id,title,body,metadata FROM entry WHERE kind IN "
                                   "('knowledge','character','behavior','environment','visual_reference','research',"
                                   "'production','standard','qa','utility','vfx','prop')")}
    # FTS shadow tables remain private. One row per indexed stable ID.
    previous = {r["id"]: (r["title"], r["body"]) for r in db.execute("SELECT id,title,body FROM search_fts")}
    changes = {key for key in desired.keys() | previous.keys() if desired.get(key) != previous.get(key)}
    db.executemany("DELETE FROM search_fts WHERE id=?", ((key,) for key in sorted(changes & previous.keys())))
    db.executemany("INSERT INTO search_fts VALUES (?,?,?)",
                   ((key, *desired[key]) for key in sorted(changes & desired.keys())))
    return True


def status(db):
    return {**dict(db.execute("SELECT key,value FROM setting")), "schema": db.execute("PRAGMA user_version").fetchone()[0],
            "sources": db.execute("SELECT count(*) FROM source").fetchone()[0],
            "entries": dict(db.execute("SELECT kind,count(*) FROM entry GROUP BY kind")),
            "private_records": dict(db.execute("SELECT kind,count(*) FROM current_record GROUP BY kind"))}


def verify(db, root):
    changed, missing, stale, drift = [], [], [], []
    sources = {row["path"]: row["checksum"] for row in db.execute("SELECT * FROM source")}
    current = {}
    def checksum(path):
        if path not in current:
            try:
                location = scoped(root, path)
                current[path] = digest(location) if location.is_file() else None
            except ValueError:
                current[path] = None
        return current[path]
    for path, prior in sources.items():
        value = checksum(path)
        if value != prior:
            (missing if value is None else changed).append(path)
    for row in db.execute("SELECT origin,path,checksum FROM dependency ORDER BY origin,path"):
        value = checksum(row["path"])
        if value != row["checksum"]:
            stale.append({"id": row["origin"], "path": row["path"], "reason": "source changed" if value else "missing"})
    active = dict(db.execute("SELECT substr(id,11),revision FROM entry WHERE kind='character'"))
    active_envs = dict(db.execute("SELECT substr(id,13),revision FROM entry WHERE kind='environment'"))
    for row in db.execute("SELECT id,metadata FROM entry WHERE kind='lock'"):
        metadata = json.loads(row["metadata"])
        for asset in metadata.get("files", []):
            if isinstance(asset, dict) and asset.get("path") and asset.get("sha256") and checksum(asset["path"]) != asset["sha256"]:
                drift.append({"lock": row["id"], "path": asset["path"], "reason": "lock checksum mismatch or missing"})
        for asset in metadata.get("characters", []):
            if active.get(asset["id"]) != asset["revision"]:
                drift.append({"lock": row["id"], "asset": asset["id"], "locked_revision": asset["revision"],
                              "current_revision": active.get(asset["id"])})
        environment = metadata.get("environment")
        if isinstance(environment, dict) and active_envs.get(environment.get("id")) != environment.get("revision"):
            drift.append({"lock": row["id"], "asset": environment.get("id"), "locked_revision": environment.get("revision"),
                          "current_revision": active_envs.get(environment.get("id"))})
    stale_experiences = []
    for row in db.execute("SELECT id, revision, data FROM current_record WHERE status='verified' "
                          "AND kind IN ('experience','defect','test_evidence')"):
        for path, expected in json.loads(row["data"]).get("evidence_sha256", {}).items():
            value = evidence_digest(root, path)
            if value != expected:
                stale_experiences.append({"id": row["id"], "revision": row["revision"], "path": path,
                                          "reason": "changed" if value else "missing"})
    return {"integrity_errors": integrity(db), "stale_operational_evidence": stale_experiences, "new_sources": sorted(set(source_paths(root)) - sources.keys()),
            "changed_sources": sorted(changed), "missing_sources": sorted(missing), "stale": stale, "lock_drift": drift,
            "unresolved_references": [dict(row) for row in db.execute(
                "SELECT origin,path FROM dependency WHERE checksum IS NULL ORDER BY origin,path")]}


def stale_knowledge(db):
    rows = db.execute("SELECT dependency.origin, dependency.path, dependency.checksum, source.checksum AS actual "
                      "FROM dependency JOIN entry ON entry.id=dependency.origin LEFT JOIN source USING(path) "
                      "WHERE entry.kind='knowledge' AND dependency.checksum IS NOT NULL")
    return {row["origin"] for row in rows if row["actual"] != row["checksum"]}
