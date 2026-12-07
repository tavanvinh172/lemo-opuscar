CREATE TABLE source (
  path TEXT PRIMARY KEY, checksum TEXT NOT NULL, commit_sha TEXT, dirty INTEGER NOT NULL CHECK(dirty IN (0,1))
);
CREATE TABLE entry (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL,
  path TEXT NOT NULL REFERENCES source ON DELETE CASCADE, revision TEXT, status TEXT NOT NULL,
  body TEXT NOT NULL, metadata TEXT NOT NULL CHECK(json_valid(metadata))
);
CREATE INDEX entry_kind_revision ON entry(kind, revision);
CREATE INDEX entry_path ON entry(path);
CREATE TABLE link (
  origin TEXT REFERENCES entry ON DELETE CASCADE,
  relation TEXT NOT NULL, target TEXT REFERENCES entry ON DELETE CASCADE,
  PRIMARY KEY(origin, relation, target)
) WITHOUT ROWID;
CREATE INDEX link_target ON link(target, relation);
CREATE TABLE dependency (
  origin TEXT REFERENCES entry ON DELETE CASCADE,
  path TEXT NOT NULL, checksum TEXT, PRIMARY KEY(origin, path)
) WITHOUT ROWID;
CREATE INDEX dependency_path ON dependency(path);
CREATE TABLE setting (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE record (
  id TEXT NOT NULL, version INTEGER NOT NULL CHECK(version > 0), kind TEXT NOT NULL,
  production TEXT, revision TEXT NOT NULL, status TEXT NOT NULL, created TEXT NOT NULL,
  data TEXT NOT NULL CHECK(json_valid(data)), PRIMARY KEY(id, version)
);
CREATE INDEX record_production ON record(production, kind);
CREATE TABLE trace (
  id TEXT PRIMARY KEY, production TEXT NOT NULL, revision TEXT NOT NULL, created TEXT NOT NULL,
  data TEXT NOT NULL CHECK(json_valid(data))
);
CREATE INDEX trace_production ON trace(production, revision);
CREATE TABLE event (
  id TEXT PRIMARY KEY, trace_id TEXT NOT NULL REFERENCES trace,
  stage TEXT NOT NULL, created TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data))
);
CREATE INDEX event_trace ON event(trace_id, created);
