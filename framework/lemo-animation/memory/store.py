import hashlib
import json
import os
import re
import sqlite3
import subprocess
import tempfile
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FRAMEWORK = "framework/lemo-animation"
BASELINE = "fc764d6caa82aac308b5a066fd24dbb9c8dbdeab"
SCHEMA = 2
BACKUP_FORMAT = "lemo-memory/1"
PRIVATE_TABLES = {
    "record": ("id", "version", "kind", "production", "revision", "status", "created", "data"),
    "trace": ("id", "production", "revision", "created", "data"),
    "event": ("id", "trace_id", "stage", "created", "data"),
}


def encode(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, allow_nan=False)


def timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


def digest(path):
    with path.open("rb") as stream:
        h = hashlib.sha256()
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
        return h.hexdigest()


def scoped(root, relative):
    if not isinstance(relative, str) or not relative or "\\" in relative or ":" in relative:
        raise ValueError("Expected a repository-relative POSIX path")
    path = PurePosixPath(relative)
    if path.is_absolute() or ".." in path.parts:
        raise ValueError("Path leaves repository scope")
    if not path.parts or any(p.startswith(".") or p in {"node_modules", "__pycache__"} for p in path.parts):
        raise ValueError("Path is outside the indexed source scope")
    result = root.joinpath(*path.parts)
    if not result.resolve().is_relative_to(root.resolve()):
        raise ValueError("Symlink leaves repository scope")
    return result


def evidence_digest(root, reference):
    """Digest evidence by content, either in the working tree or pinned as path@commit."""
    if not isinstance(reference, str) or not reference:
        raise ValueError("Expected an evidence reference")
    path, separator, commit = reference.rpartition("@")
    if separator and re.fullmatch(r"[0-9a-f]{7,40}", commit):
        if not path.startswith((FRAMEWORK + "/", "films/")):
            raise ValueError("Evidence path outside framework or film scopes")
        result = subprocess.run(["git", "-C", str(root), "show", f"{commit}:{path}"],
                                capture_output=True, timeout=15, check=False)
        return hashlib.sha256(result.stdout).hexdigest() if result.returncode == 0 else None
    target = scoped(root, reference)
    return digest(target) if target.is_file() else None


@contextmanager
def transaction(db):
    db.execute("BEGIN IMMEDIATE")
    try:
        yield
        db.commit()
    except BaseException:
        db.rollback()
        raise


def connect(path):
    path = Path(path).expanduser().resolve()
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    fd = os.open(path, os.O_CREAT | os.O_RDWR, 0o600)
    os.close(fd)
    db = sqlite3.connect(path, timeout=10, isolation_level=None)
    db.row_factory = sqlite3.Row
    try:
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("PRAGMA secure_delete=ON")
        with transaction(db):
            version = db.execute("PRAGMA user_version").fetchone()[0]
            if version > SCHEMA:
                raise ValueError(f"Database schema {version} requires a newer Lemo Memory")
            for number in range(version + 1, SCHEMA + 1):
                script = (HERE / "migrations" / f"{number:03}.sql").read_text()
                for statement in script.split(";"):
                    if statement.strip():
                        db.execute(statement)
                db.execute(f"PRAGMA user_version={number}")
        if db.execute("PRAGMA journal_mode").fetchone()[0] != "wal":
            db.execute("PRAGMA journal_mode=WAL")
        return db
    except BaseException:
        db.close()
        raise


def integrity(db):
    errors = [row[0] for row in db.execute("PRAGMA integrity_check") if row[0] != "ok"]
    errors.extend(tuple(row) for row in db.execute("PRAGMA foreign_key_check"))
    return errors


def export_private(db):
    db.execute("BEGIN")
    try:
        return {"format": BACKUP_FORMAT, "schema": SCHEMA, **{
            table: [dict(row) for row in db.execute(f"SELECT * FROM {table} ORDER BY {','.join(columns[:2])}")]
            for table, columns in PRIVATE_TABLES.items()
        }}
    finally:
        db.rollback()


def import_private(db, snapshot):
    if not isinstance(snapshot, dict) or snapshot.get("format") != BACKUP_FORMAT or snapshot.get("schema") not in (1, SCHEMA):
        raise ValueError("Unsupported memory export version")
    inserted = 0
    with transaction(db):
        for table, columns in PRIVATE_TABLES.items():
            rows = snapshot.get(table)
            if not isinstance(rows, list):
                raise ValueError(f"Missing table {table}")
            keys = columns[:2] if table == "record" else columns[:1]
            condition = " AND ".join(f"{key}=?" for key in keys)
            for row in rows:
                if not isinstance(row, dict) or set(row) != set(columns):
                    raise ValueError(f"Invalid row in {table}")
                if not isinstance(json.loads(row["data"]), dict):
                    raise ValueError(f"Invalid data in {table}")
                existing = db.execute(f"SELECT * FROM {table} WHERE {condition}", [row[key] for key in keys]).fetchone()
                if existing is not None:
                    if dict(existing) != row:
                        raise ValueError(f"Conflicting revisions in {table}: {row['id']}")
                    continue
                db.execute(f"INSERT INTO {table} VALUES ({','.join('?' for _ in columns)})", [row[column] for column in columns])
                inserted += 1
    return {"imported": inserted}


def private_output(path, writer):
    path = Path(path).expanduser().resolve()
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    if path.exists():
        raise ValueError("Output already exists")
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix=".lemo-", delete=False) as item:
        temp = Path(item.name)
    try:
        writer(temp)
        descriptor = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        os.close(descriptor)
        try:
            os.replace(temp, path)
        except OSError:
            path.unlink(missing_ok=True)
            raise
    finally:
        temp.unlink(missing_ok=True)
    return {"path": str(path)}


def backup(db, path):
    def write(temp):
        copy = sqlite3.connect(temp)
        try:
            db.backup(copy)
            copy.execute("PRAGMA journal_mode=DELETE")
            if integrity(copy):
                raise ValueError("Backup failed SQLite integrity check")
        finally:
            copy.close()
            for suffix in ("-wal", "-shm", "-journal"):
                temp.with_name(temp.name + suffix).unlink(missing_ok=True)
    return private_output(path, write)


def restore(db, path):
    path = Path(path).expanduser().resolve(strict=True)
    source = sqlite3.connect(path.as_uri() + "?mode=ro&immutable=1", uri=True)
    source.row_factory = sqlite3.Row
    try:
        version = source.execute("PRAGMA user_version").fetchone()[0]
        if version not in (1, SCHEMA) or integrity(source):
            raise ValueError("Incompatible or invalid Lemo backup")
        return import_private(db, export_private(source))
    finally:
        source.close()
