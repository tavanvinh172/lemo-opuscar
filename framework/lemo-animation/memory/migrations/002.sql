CREATE VIEW current_record AS
SELECT r.* FROM record r
WHERE r.version = (SELECT max(previous.version) FROM record previous WHERE previous.id = r.id);
CREATE INDEX record_kind_status ON record(kind, status);
