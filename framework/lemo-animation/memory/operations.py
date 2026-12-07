from indexer import status, sync, verify
from learning import KINDS, STAGES, analytics, event, prepare, preventive, record, trace_report
from retrieval import ASSETS, get, search, search_records, taxonomy


def string(length=500):
    return {"type": "string", "minLength": 1, "maxLength": length}


def choice(values):
    return {"type": "string", "enum": sorted(values)}


def number(low, high):
    return {"type": "integer", "minimum": low, "maximum": high}


PAGING = {"limit": number(1, 25), "offset": number(0, 5000)}
QUERY = {"query": string(), **PAGING}
FILTERS = {"anatomy": choice(taxonomy()["anatomy"]), "species": string(150),
           "status": choice({"indexed", "historical", "candidate", "verified", "stale", "experimental", "draft", "deprecated", "rejected", "superseded"}),
           "revision": string(160)}
IDENTITY = {"id": string(160)}
RECORD_FILTER = {"query": string(), "production": string(160), "history": {"type": "boolean"}, **PAGING}
STRUCTURED = {"type": "object"}
TOOLS = {}


def add(name, description, properties, required, handler, writes=False):
    TOOLS[name] = ({
        "name": name, "description": description,
        "inputSchema": {"type": "object", "properties": properties, "required": required, "additionalProperties": False},
        "outputSchema": {"type": "object", "properties": {"data": {"type": "object"}},
                         "required": ["data"], "additionalProperties": False},
        "annotations": {"readOnlyHint": not writes, "destructiveHint": False, "openWorldHint": False},
    }, handler)


def search_tool(name, description, kinds):
    add(name, description, {**QUERY, **FILTERS}, ["query"],
        lambda db, root, **args: search(db, kinds=kinds, **args))


def related_tests(db, root, id):
    item = get(db, id)
    tests = set(item["metadata"].get("tests", []))
    for edge in item["relationships"]:
        if edge["target_kind"] == "test":
            tests.add(edge["target"].removeprefix("file:"))
        if edge["relation"] in {"uses_technique", "demonstrated_in"}:
            other = edge["target"] if edge["origin"] == id else edge["origin"]
            tests.update(get(db, other)["metadata"].get("tests", []))
    return {"id": id, "tests": sorted(tests)[:25]}


def record_search_tool(name, description, kind):
    add(name, description, RECORD_FILTER, [],
        lambda db, root, **args: search_records(db, kind=kind, **args))


search_tool("search_knowledge", "Rank evidence-bearing technical knowledge cards in Vietnamese or English.", ("knowledge",))
search_tool("find_characters", "Find catalog characters with anatomy, behavior and active revision.", ("character",))
search_tool("find_behaviors", "Find catalog behaviors and character compatibility.", ("behavior",))
search_tool("find_environments", "Find environments and contact anchors.", ("environment", "prop"))
search_tool("find_techniques", "Find cards and reusable runtime assets.", ("knowledge", *ASSETS))
search_tool("get_visual_references", "Find film references and QA material for visual comparison.", ("visual_reference", "production"))
search_tool("get_production_history", "Find indexed production manifests, QA and retrospectives.", ("production", "qa", "retrospective", "production_log"))
add("get_knowledge", "Read one indexed card or reference with provenance, API, links and a bounded excerpt.",
    IDENTITY, ["id"], lambda db, root, id: get(db, id))
add("get_asset_revision", "Get a catalog revision by its indexed ID, including related model and rig.",
    IDENTITY, ["id"], lambda db, root, id: get(db, id if ":" in id else "revision:" + id))
add("get_related_tests", "Get tests referenced by an indexed knowledge or asset ID.", IDENTITY, ["id"],
    related_tests)
record_search_tool("search_experiences", "Retrieve evidence and constraints from previous productions.", "experience")
record_search_tool("search_defects", "Find historical symptoms, fixes and recurrences.", "defect")
record_search_tool("get_user_preferences", "Read private scoped feedback. Exclude from shared artifacts.", "feedback")
record_search_tool("get_production_results", "Read recorded production outcomes and evidence.", "production_result")
add("get_preventive_controls", "Retrieve past failures and tests to use in the plan.", {"query": string(), "limit": number(1, 25)},
    ["query"], lambda db, root, **args: preventive(db, **args))
add("get_production_metrics", "Report measured effort, usage and recurrence by production trace.",
    {"production": string(160), **PAGING}, [], lambda db, root, **args: analytics(db, **args))
add("memory_status", "Inspect local schema and index coverage.", {}, [], lambda db, root: status(db))
add("verify_repository", "Check index integrity, source drift, missing references and locked checksums.", {}, [],
    lambda db, root: verify(db, root))
add("sync_repository", "Refresh the rebuildable local index from the configured repository.", {}, [],
    lambda db, root: sync(db, root), True)
add("prepare_production_context", "Save a pre-production retrieval trace with knowledge, assets, gaps and tests.",
    {"query": string(), "production": string(160), "revision": string(160), "anatomy": FILTERS["anatomy"], "limit": number(1, 10)},
    ["query", "production", "revision"], prepare, True)
add("get_production_context", "Read a saved production trace and subsequent decisions and evidence.",
    {"trace_id": string(160)}, ["trace_id"], lambda db, root, trace_id: trace_report(db, trace_id))
add("record_production_event", "Append a decision, application, QA result, metric or consolidation to a trace.",
    {"trace_id": string(160), "stage": choice(STAGES), "data": STRUCTURED, **IDENTITY},
    ["trace_id", "stage", "data"], event, True)
WRITE_NAMES = {"experience": "record_experience", "defect": "record_defect", "feedback": "record_user_feedback",
               "production_result": "record_production_result", "test_evidence": "record_test_evidence",
               "proposal": "propose_knowledge_update"}
for kind, name in WRITE_NAMES.items():
    properties = {**IDENTITY, "revision": string(160), "production": string(160), "version": number(0, 100000),
                  "status": choice({"draft", "candidate", "experimental", "verified", "deprecated", "superseded", "rejected"}),
                  "data": {"type": "object", "required": sorted(KINDS[kind])}}
    def handler(db, root, kind=kind, **args):
        return record(db, root, kind, **args)
    add(name, f"Append a revision of a {kind} record. Required data fields: {', '.join(sorted(KINDS[kind]))}.",
        properties, ["id", "revision", "data"], handler, True)


def validate(schema, value):
    kind = schema.get("type")
    if kind == "object":
        if not isinstance(value, dict):
            raise ValueError("Expected an object")
        missing = set(schema.get("required", [])) - value.keys()
        if missing:
            raise ValueError("Missing properties: " + ", ".join(sorted(missing)))
        properties = schema.get("properties", {})
        if schema.get("additionalProperties") is False and value.keys() - properties.keys():
            raise ValueError("Unexpected argument")
        for key, item in value.items():
            if key in properties:
                validate(properties[key], item)
    elif kind == "string":
        if not isinstance(value, str) or not schema.get("minLength", 0) <= len(value) <= schema.get("maxLength", 500):
            raise ValueError("Invalid string length or type")
    elif kind == "integer":
        if type(value) is not int or not schema["minimum"] <= value <= schema["maximum"]:
            raise ValueError("Integer outside allowed range")
    elif kind == "boolean" and type(value) is not bool:
        raise ValueError("Expected boolean")
    if "enum" in schema and value not in schema["enum"]:
        raise ValueError("Unrecognized value")


def invoke(db, root, name, args, writes=True):
    if not isinstance(name, str) or name not in TOOLS:
        raise ValueError("Unknown memory operation")
    definition, handler = TOOLS[name]
    if not writes and not definition["annotations"]["readOnlyHint"]:
        raise ValueError("Write tools are disabled")
    validate(definition["inputSchema"], args)
    return handler(db, root, **args)
