"""Import reproducible learning records supported by v1.5.1 production evidence."""
import subprocess

from learning import record
from store import BASELINE, FRAMEWORK as F


def pinned(root, path):
    """Historical evidence is pinned to the baseline revision when it exists there."""
    if not path.startswith(F + "/"):
        return path
    result = subprocess.run(["git", "-C", str(root), "show", f"{BASELINE}:{path}"],
                            capture_output=True, timeout=15, check=False)
    return f"{path}@{BASELINE}" if result.returncode == 0 else path

RECOVERY = "films/boi-ca-recovery"
DIRECTOR = "films/boi-ca-directors-cut"
HISTORICAL = (
    {
        "slug": "feathers", "category": "silhouette", "knowledge": "K-01",
        "production": "boi-ca-recovery", "revision": "boi-ca-art-checkpoint-0.1",
        "problem": "Flat wing silhouette and degenerate wing triangles when folded",
        "symptoms": "A single flat wing sheet obscured feather layers; BOI-06 measured 36 degenerates.",
        "cause": "The original rig interpolated one wing surface without primary, secondary or covert vanes.",
        "attempted": ["Legacy single-sheet wing"], "rejected": ["Keep one flat silhouette sheet"],
        "solution": "Layer cambered primaries, secondaries and coverts with finite width; animate fold and feather follow by pose.",
        "control": "Inspect folded and open wings at matched camera and check every sampled triangle.",
        "constraint": "Bói art variants and sampled poses. Feather collision and transfer to other birds were not measured.",
        "species": ["Alcedo atthis"], "apis": ["makeFeatherWing", "updateFeatherWing"],
        "paths": [f"{F}/runtime/characters/kingfisher/feathers.mjs"],
        "tests": [f"{F}/tests/art-recovery.test.mjs"],
        "evidence": [f"{F}/benchmark/v1.5.1/AUDIT.md", f"{RECOVERY}/out/geometry-profile.json",
                     f"{RECOVERY}/out/character-sheet.jpg", f"{F}/benchmark/v1.5.1/PERFORMANCE.md"],
    },
    {
        "slug": "ground-contact", "category": "contact", "knowledge": "K-02",
        "production": "boi-ca-recovery", "revision": "boi-ca-art-checkpoint-0.1",
        "problem": "Feet extend beyond reach during body tilt on a perch",
        "symptoms": "A planted foot drifts or overextends as the hips tilt.",
        "cause": "A body transform that solves one planted leg can move the opposite hip beyond reach.",
        "attempted": ["Solve from the biased body position"], "rejected": [],
        "solution": "Use constrainTwoContacts with reach margin and measure each transformed hip-to-target distance.",
        "control": "Check both planted contacts over the inclination extrema and at release/landing.",
        "constraint": "Two stable contact targets and a bounded body pose; the proxy does not establish safe mesh clearance.",
        "species": ["Alcedo atthis"], "apis": ["constrainTwoContacts"],
        "paths": [f"{F}/runtime/interaction/stance.mjs"], "tests": [f"{F}/tests/art-recovery.test.mjs"],
        "evidence": [f"{RECOVERY}/out/geometry-profile.json", f"{F}/benchmark/v1.5.1/PERFORMANCE.md"],
    },
    {
        "slug": "held-anchor", "category": "contact", "knowledge": "K-09",
        "production": "boi-ca-directors-cut", "revision": "boi-ca-directors-cut-1.0",
        "problem": "Held prey slides out of the mouth during rotation",
        "symptoms": "Prey rotates around its origin and the visible grip separates from the predator.",
        "cause": "The prey grip landmark has an offset affected by rotation and scale.",
        "attempted": ["Use an origin-based placement"], "rejected": [],
        "solution": "Compute heldAnchor from the world grip and a prey-local landmark. Join free and held positions at catch.",
        "control": "Check the transformed prey landmark through rotation/scale and compare positions on both sides of catch.",
        "constraint": "Works for a rigid local landmark and compatible wrapper coordinates. Deforming prey needs its current local landmark.",
        "species": ["Alcedo atthis", "Toxotes jaculatrix"], "apis": ["heldAnchor", "poseTransform", "heldReaction"],
        "paths": [f"{F}/runtime/interaction/held-anchor.mjs", f"{DIRECTOR}/timeline.mjs"],
        "tests": [f"{F}/tests/directors-cut.test.mjs"],
        "evidence": [f"{DIRECTOR}/out/geometry-qa.json", f"{DIRECTOR}/POST-PRODUCTION.md"],
    },
    {
        "slug": "dynamic-geometry", "category": "performance", "knowledge": "K-02",
        "production": "boi-ca-recovery", "revision": "boi-ca-art-checkpoint-0.1",
        "problem": "Dynamic leg geometry is allocated and discarded per pose",
        "symptoms": "Legacy actor creates ten leg buffers per pose.",
        "cause": "The drawing code reconstructs geometry for static topology.",
        "attempted": ["Allocate new leg geometry at each pose"], "rejected": [],
        "solution": "Preserve the vertex/index buffers and update positions and normals in place.",
        "control": "Measure buffer identity and pose costs; invalidate bounds if deforming meshes require it.",
        "constraint": "Fixed topology on Bói feet. CPU benchmark on Apple M5; no claim about GPU, overall speed or different meshes.",
        "species": ["Alcedo atthis"], "apis": ["createArtFeet"],
        "paths": [f"{F}/runtime/characters/kingfisher/art-feet.mjs"], "tests": [f"{F}/tests/art-recovery.test.mjs"],
        "evidence": [f"{F}/benchmark/v1.5.1/PERFORMANCE.md", f"{F}/benchmark/v1.5.1/cost-recovery.json"],
    },
    {
        "slug": "animation-sampling", "category": "animation", "knowledge": "K-01",
        "production": "boi-ca-recovery", "revision": "boi-ca-art-checkpoint-0.1",
        "problem": "Wingbeat sampled too sparsely flickers at delivery FPS",
        "symptoms": "Strobing makes the upstroke and downstroke hard to read at 24 fps.",
        "cause": "Wingbeat at natural scale can put too few delivered frames in each phase.",
        "attempted": ["Use a wingbeat near 10 Hz at 24 fps"], "rejected": [],
        "solution": "Use a 4 Hz readable wingbeat in the tested portrayal; compare a clean clip and guard frames per cycle.",
        "control": "Inspect cadence at 1× and test the delivered FPS against the measured frequency.",
        "constraint": "Bói stylized flight and its specific 24 fps profile; fast non-periodic strikes need their own test.",
        "species": ["Alcedo atthis"], "apis": ["kingfisherBehaviors"],
        "paths": [f"{F}/runtime/characters/kingfisher/behaviors.mjs"], "tests": [f"{F}/tests/kingfisher.test.mjs"],
        "evidence": [f"{F}/knowledge/01-chim.md"],
    },
)


def seed(db, root):
    outcomes = []

    def put(kind, id, data, **args):
        prior = db.execute("SELECT version FROM current_record WHERE id=? AND kind=?", (id, kind)).fetchone()
        if prior and prior["version"] > 1:
            return {"id": id, "version": prior["version"], "unchanged": True}
        return record(db, root, kind, id, data=data, version=prior["version"] if prior else None, **args)

    for item in HISTORICAL:
        slug, production, revision = (item[key] for key in ("slug", "production", "revision"))
        proof = "QA-v151-" + slug
        evidence = [pinned(root, path) for path in item["evidence"]]
        # The verified seed points only at checked-in reports and named existing regression tests.
        args = {"production": production, "revision": revision, "status": "verified"}
        outcomes.append(put("test_evidence", proof, data={
            "test": item["tests"][0], "result": "pass", "evidence": evidence, "tests": item["tests"],
            "provenance": "v1.5.1 baseline reports", "baseline": BASELINE,
        }, **args))
        shared = {
            "problem": item["problem"], "symptoms": item["symptoms"], "root_cause": item["cause"],
            "evidence": evidence, "source_files": item["paths"], "tests": item["tests"],
            "knowledge_ids": [item["knowledge"]], "test_evidence_id": proof, "provenance": "curated_from_v1.5.1",
            "species": item["species"], "constraints": item["constraint"],
        }
        outcomes.append(put("defect", "DEF-v151-" + slug, data={
            **shared, "category": item["category"], "preventive_controls": [item["control"]],
            "corrective_action": item["solution"],
        }, **args))
        outcomes.append(put("experience", "EXP-v151-" + slug, data={
            **shared, "context": "Lemo v1.5.1 Bói production and scoped regression evidence",
            "attempted_solutions": item["attempted"], "rejected_solutions": item["rejected"],
            "successful_solution": item["solution"], "apis": item["apis"], "date": "2026-12-06", "superseded_by": None,
        }, **args))
    return {"records": outcomes}
