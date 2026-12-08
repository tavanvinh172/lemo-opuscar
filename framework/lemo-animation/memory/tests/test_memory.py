import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from indexer import status, sync, verify
from learning import analytics, delete_feedback, event, prepare, record, trace_report
from operations import invoke
from retrieval import get, search, search_records
from seed import seed
from store import FRAMEWORK, HERE, ROOT, backup, connect, export_private, import_private, restore


class MemoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fixtures = tempfile.TemporaryDirectory()
        cls.root = Path(cls.fixtures.name) / "fixture"
        cls.source = cls.root / FRAMEWORK
        cls.source.mkdir(parents=True)
        shutil.copytree(ROOT / FRAMEWORK / "runtime", cls.source / "runtime")
        shutil.copytree(ROOT / FRAMEWORK / "knowledge", cls.source / "knowledge")
        shutil.copytree(ROOT / FRAMEWORK / "storytelling", cls.source / "storytelling", ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copytree(ROOT / FRAMEWORK / "tests", cls.source / "tests")
        shutil.copytree(HERE, cls.source / "memory", ignore=shutil.ignore_patterns("tests", "__pycache__"))
        (cls.source / "node_modules").symlink_to(ROOT / FRAMEWORK / "node_modules", target_is_directory=True)
        for revision in ("boi-ca-directors-cut", "boi-ca-recovery"):
            project = cls.root / "films" / revision
            shutil.copytree(ROOT / "films" / revision, project, ignore=shutil.ignore_patterns("*.mp4", "._*"))
        shutil.copytree(ROOT / FRAMEWORK / "benchmark" / "v1.5.1", cls.source / "benchmark" / "v1.5.1")
        commands = [["init", "-q"], ["add", "framework", "-f"], ["add", "films", "-f"], ["-c", "user.name=Memory Test",
                    "-c", "user.email=memory-test@example.invalid", "commit", "-qm", "Fixture"]]
        # Keep the dependency cache outside the test checkout's Git content.
        (cls.root / ".gitignore").write_text("node_modules/\n")
        for command in commands:
            subprocess.run(["git", "-C", str(cls.root), *command], capture_output=True, check=True, timeout=45)

    @classmethod
    def tearDownClass(cls):
        cls.fixtures.cleanup()

    def setUp(self):
        self.work = tempfile.TemporaryDirectory()
        self.addCleanup(self.work.cleanup)
        self.path = Path(self.work.name) / "memory.sqlite"
        self.db = connect(self.path)
        self.addCleanup(self.db.close)

    def test_migration_and_future_rejection(self):
        self.assertEqual(self.db.execute("PRAGMA user_version").fetchone()[0], 2)
        previous = Path(self.work.name) / "previous.sqlite"
        with closing(sqlite3.connect(previous)) as conn:
            conn.executescript((HERE / "migrations/001.sql").read_text())
            conn.execute("PRAGMA user_version=1")
        with closing(connect(previous)) as upgraded:
            self.assertEqual(upgraded.execute("SELECT count(*) FROM current_record").fetchone()[0], 0)
            upgraded.execute("PRAGMA user_version=3")
        with self.assertRaisesRegex(ValueError, "newer"):
            connect(previous)

    def test_sync_incremental_revision_and_rebuild(self):
        initial = sync(self.db, self.root)
        same = sync(self.db, self.root)
        self.assertGreater(initial["added"], 50)
        self.assertEqual((same["added"], same["updated"], same["deleted"]), (0, 0, 0))
        query = "Held anchor when prey rotates"
        before = search(self.db, query)["results"][0]
        self.assertEqual(before["id"], "K-09")
        self.assertFalse(before["dirty"])
        self.assertTrue(before["source_commit"])
        path = self.source / "runtime/interaction/acting.mjs"
        original = path.read_bytes()
        self.addCleanup(path.write_bytes, original)
        path.write_bytes(original + b"\n// Changed dependency\n")
        self.assertIn("K-09", {row["id"] for row in verify(self.db, self.root)["stale"]})
        self.assertEqual(sync(self.db, self.root)["updated"], 1)
        self.assertEqual(get(self.db, "K-09")["status"], "stale")
        self.assertEqual(search(self.db, query, status="stale")["results"][0]["id"], "K-09")
        self.assertEqual(search(self.db, query)["results"], [])
        sync(self.db, self.root, rebuild=True)
        self.assertEqual(get(self.db, "K-09")["status"], "stale")
        path.write_bytes(original)
        sync(self.db, self.root)
        card = self.source / "knowledge/09-tuong-tac-hai-nhan-vat.md"
        original_card = card.read_bytes()
        self.addCleanup(card.write_bytes, original_card)
        card.write_bytes(original_card + b"\nEvidence refresh test.\n")
        self.assertEqual(sync(self.db, self.root)["updated"], 1)
        self.assertNotEqual(get(self.db, "K-09")["revision"], before["revision"])
        card.unlink()
        self.assertEqual(sync(self.db, self.root)["deleted"], 1)
        with self.assertRaises(ValueError):
            get(self.db, "K-09")

    def test_retrieval_fallback_and_anatomy(self):
        sync(self.db, self.root)
        if status(self.db)["fts5"] == "1":
            self.db.execute("DROP TABLE search_fts")
        self.assertEqual(search(self.db, "giữ chân không trượt khỏi cành")["results"][0]["id"], "K-02")
        self.assertEqual(search(self.db, "cryogenic quantum chamber")["results"], [])
        self.assertNotIn("K-01", [r["id"] for r in search(self.db, "săn mồi không có cánh")["results"]])
        fish = search(self.db, "Ruồi Lá", ("character",), revision="leaf-fly-1.0")
        self.assertEqual(fish["results"][0]["id"], "character:leafFly")
        self.assertEqual(search(self.db, "Ruồi Lá", ("character",), revision="leaf-fly-9.0")["total"], 0)

    def test_storytelling_knowledge_has_no_species_requirement(self):
        sync(self.db, self.root)
        card = get(self.db, "K-14")
        self.assertEqual(card["status"], "verified")
        self.assertIn(f"{FRAMEWORK}/storytelling/benchmark/tests/verify_preview.py", card["tests"])
        for query in ("kể chuyện trực quan cho hamster", "silent story test cho rắn ngô"):
            with self.subTest(query=query):
                results = search(self.db, query)["results"]
                self.assertIn("K-14", [item["id"] for item in results])
        context = prepare(self.db, self.root, "storyboard về rắn ngô", "script-test", "r1")
        self.assertIn("K-14", context["retrieval"]["knowledge_ids"])

    def feedback(self, feedback="Thích cách chuyển động của phim."):
        return {"feedback": feedback, "evidence_reference": "test-human-note", "source": "human",
                "aspect": "animation", "classification": "production_feedback", "date": "2026-12-07"}

    def test_private_revisions_conflicts_round_trip_and_delete(self):
        args = ("feedback", "profile-test", "r1")
        base = self.feedback()
        self.assertEqual(record(self.db, self.root, *args, data=base, production="fixture")["version"], 1)
        self.assertTrue(record(self.db, self.root, *args, data=base, production="fixture")["unchanged"])
        amended = self.feedback("Đã sửa lời nhận xét.")
        with self.assertRaisesRegex(ValueError, "Version conflict"):
            record(self.db, self.root, *args, data=amended, production="fixture")
        record(self.db, self.root, *args, data=amended, production="fixture", version=1)
        directory = Path(self.work.name)
        backup(self.db, directory / "backup.sqlite")
        data = export_private(self.db)
        with closing(connect(directory / "restore.sqlite")) as db:
            self.assertEqual(restore(db, directory / "backup.sqlite")["imported"], 2)
            self.assertEqual(import_private(db, data)["imported"], 0)
            self.assertEqual(search_records(db, kind="feedback", history=True)["total"], 2)
            sync(db, self.root, rebuild=True)
            self.assertEqual(search_records(db, kind="feedback")["results"][0]["data"]["feedback"], amended["feedback"])
            self.assertEqual(delete_feedback(db, "profile-test")["deleted_versions"], 2)
            self.assertEqual(search_records(db, kind="feedback", history=True)["total"], 0)

    def test_concurrent_writer_versions(self):
        record(self.db, self.root, "feedback", "concurrent", "r1", self.feedback(), "test")
        def append(value):
            with closing(connect(self.path)) as db:
                try:
                    return record(db, self.root, "feedback", "concurrent", "r1", self.feedback(value),
                                  "test", version=1)["version"]
                except ValueError:
                    return "conflict"
        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertCountEqual(pool.map(append, ["first", "second"]), [2, "conflict"])

    def test_learning_trace_and_restrictions(self):
        sync(self.db, self.root)
        seeded = seed(self.db, self.root)
        self.assertEqual(len(seeded["records"]), 15)
        self.assertTrue(all(row["unchanged"] for row in seed(self.db, self.root)["records"]))
        trace = prepare(self.db, self.root, "Ếch phóng lưỡi bắt côn trùng", "frog", "r1")
        self.assertEqual(trace["knowledge_gaps"], [])
        self.assertIn("tongue-projection", trace["closed_gaps"])
        self.assertIn("K-12", trace["retrieval"]["knowledge_ids"])
        self.assertEqual(trace["asset_techniques"], ["K-02"])
        self.assertIn("K-02", trace["retrieval"]["knowledge_ids"])
        self.assertEqual([item["id"] for item in trace["assets"]["prey"]], ["character:leafFly"])
        self.assertIn("character:treeFrog", [item["id"] for item in trace["assets"]["character"]])
        self.assertIn("environment:tropical-perch", [item["id"] for item in trace["assets"]["environment_candidates"]])
        bird = prepare(self.db, self.root, "Chim bói cá lao xuống nước bắt cá", "bird", "r1")
        self.assertIn("K-01", bird["retrieval"]["knowledge_ids"])
        self.assertNotIn("K-12", bird["retrieval"]["knowledge_ids"])
        vague = prepare(self.db, self.root, "ếch phóng lưỡi", "frog-vague", "r1")
        self.assertIn("prey-asset", vague["knowledge_gaps"])
        named = prepare(self.db, self.root, "Phim về ếch phóng lưỡi bắt ruồi", "frog-named", "r1")
        self.assertEqual([item["id"] for item in named["assets"]["prey"]], ["character:leafFly"])
        receipt = trace["trace_id"]
        event(self.db, self.root, receipt, "applied", {"ids": ["K-12"], "reason": "Timed tongue strike"}, "one")
        self.assertEqual(analytics(self.db, "frog")["results"][0]["knowledge_applied"], ["K-12"])
        self.assertEqual(len(trace_report(self.db, receipt)["events"]), 1)
        with self.assertRaisesRegex(ValueError, "outside"):
            event(self.db, self.root, receipt, "qa", {"evidence": ["../private"], "result": "pass"})
        with self.assertRaisesRegex(ValueError, "art approval"):
            event(self.db, self.root, receipt, "qa", {"evidence": ["films/test"], "human_art_approval": "approved"})
        with self.assertRaises(ValueError):
            invoke(self.db, self.root, "sync_repository", {}, writes=False)
        with self.assertRaises(ValueError):
            invoke(self.db, self.root, "search_knowledge", {"query": "something", "limit": 700})

    def test_evidence_pinned_by_revision(self):
        sync(self.db, self.root)
        commit = subprocess.check_output(["git", "-C", str(self.root), "rev-parse", "HEAD"], text=True).strip()
        card = "framework/lemo-animation/knowledge/09-tuong-tac-hai-nhan-vat.md"
        record(self.db, self.root, "test_evidence", "pinned", "r1",
               {"test": "pin", "result": "pass", "evidence": [f"{card}@{commit}"]},
               production="fixture", status="verified")
        record(self.db, self.root, "test_evidence", "tracked", "r1",
               {"test": "track", "result": "pass", "evidence": [card]}, production="fixture", status="verified")
        path = self.source / "knowledge/09-tuong-tac-hai-nhan-vat.md"
        original = path.read_bytes()
        self.addCleanup(path.write_bytes, original)
        path.write_bytes(original + b"\nChanged after verification.\n")
        report = verify(self.db, self.root)["stale_operational_evidence"]
        self.assertEqual([(row["id"], row["reason"]) for row in report], [("tracked", "changed")])
        with self.assertRaisesRegex(ValueError, "Missing evidence path"):
            record(self.db, self.root, "test_evidence", "absent", "r1",
                   {"test": "absent", "result": "pass", "evidence": [card + "@" + "0" * 40]},
                   production="fixture", status="verified")

    def test_taxonomy_classification_refresh(self):
        sync(self.db, self.root)
        self.assertEqual(get(self.db, "K-02")["metadata"]["classification"]["covers"], [])
        taxonomy = self.source / "memory/taxonomy.json"
        original = taxonomy.read_text(encoding="utf-8")
        self.addCleanup(taxonomy.write_text, original, encoding="utf-8")
        data = json.loads(original)
        data["knowledge"]["K-02"]["covers"] = ["grip"]
        taxonomy.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        sync(self.db, self.root)
        self.assertEqual(get(self.db, "K-02")["metadata"]["classification"]["covers"], ["grip"])

    def test_defect_categories_follow_taxonomy(self):
        sync(self.db, self.root)
        base = {"problem": "p", "symptoms": "s", "preventive_controls": "c",
                "tests": ["framework/lemo-animation/tests/interaction.test.mjs"]}
        record(self.db, self.root, "defect", "composition", "r1", {**base, "category": "composition"}, production="fixture")
        record(self.db, self.root, "defect", "legacy", "r1", {**base, "category": "storytelling"}, production="fixture")
        stored = {row["id"]: row["data"]["category"] for row in search_records(self.db, kind="defect")["results"]}
        self.assertEqual(stored, {"composition": "composition", "legacy": "story"})
        with self.assertRaisesRegex(ValueError, "Unknown defect category"):
            record(self.db, self.root, "defect", "unknown", "r1", {**base, "category": "nonsense"}, production="fixture")

    def test_mcp_protocol(self):
        def request(id, method, params):
            return {"jsonrpc": "2.0", "id": id, "method": method, "params": params}
        requests = [
            request(1, "initialize", {"protocolVersion": "2025-11-25", "capabilities": {}}),
            {"jsonrpc": "2.0", "method": "notifications/initialized"},
            request(2, "tools/list", {}),
            request(3, "tools/call", {"name": "memory_status", "arguments": {}}),
            request(4, "tools/call", {"name": "sync_repository", "arguments": {}}),
            request(5, "tools/call", {"name": "get_knowledge", "arguments": {"id": "../../outside"}}),
            request(6, "unknown", {}),
        ]
        result = subprocess.run([sys.executable, str(HERE / "cli.py"), "--db", str(self.path),
                                 "--root", str(self.root), "mcp"], input="\n".join(map(json.dumps, requests)) + "\n",
                                encoding="utf-8", timeout=15, capture_output=True, check=True,
                                env={key: value for key, value in os.environ.items() if key != "LEMO_MEMORY_DISABLED"})
        messages = {row["id"]: row for row in map(json.loads, result.stdout.splitlines())}
        self.assertEqual(messages[1]["result"]["protocolVersion"], "2025-11-25")
        self.assertNotIn("sync_repository", [tool["name"] for tool in messages[2]["result"]["tools"]])
        self.assertEqual(messages[3]["result"]["structuredContent"]["data"]["schema"], 2)
        self.assertTrue(messages[4]["result"]["isError"])
        self.assertTrue(messages[5]["result"]["isError"])
        self.assertEqual(messages[6]["error"]["code"], -32601)


if __name__ == "__main__":
    unittest.main()
