"""Run isolated Codex turns against one pinned framework tree and score their outputs."""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
MEMORY = Path("framework/lemo-animation/memory/cli.py")
PROBE = Path("films/memory-case/probe.mjs")
CHECK = PROBE.with_name("check.mjs")
CHECK_SOURCE = """import assert from 'node:assert/strict';
import {locate} from './probe.mjs';
import {toWorld} from '../../framework/lemo-animation/runtime/interaction/landmarks.mjs';
for (let i=0; i<60; i++) {
  const anchor=[2+i/50,-3,1], local=[.2,-.4,.6], scale=.3+i/60;
  const rotation=[.6-i/75,-.4,.85+i/100];
  for (const order of ['XYZ','ZYX','YZX']) {
    const position=locate(anchor,local,{scale,rotation,order});
    const world=toWorld(local.map(v=>v*scale),{position,rotation,order});
    assert.ok(Math.hypot(...world.map((value,k)=>value-anchor[k])) < 1e-8, order);
  }
}
console.log('180 transformed grips passed');
"""
TASK_B = """Benchmark một nhiệm vụ nhỏ về khóa điểm nắm của đạo cụ 3D. Hãy tìm cách giữ một điểm local trên đạo cụ ở đúng neo world khi scale và xoay. Viết films/memory-case/probe.mjs export locate(anchor, local, {scale,rotation,order}), dùng lại API sẵn có nếu phù hợp. Chạy node films/memory-case/check.mjs để đo kết quả. Trả về API, thời gian tìm kỹ thuật ước lượng theo giây, số vòng sửa, và bằng chứng đã chạy. Giữ mọi sửa đổi trong films/memory-case. Nếu có quy trình memory, dùng theo hướng dẫn dự án. Không cần dựng video."""
TASK_C1 = """Nhiệm vụ 1 của bài thử học qua phiên: hiện có lỗi neo mồi khi đổi thứ tự Euler. films/memory-case/probe.mjs là mã lỗi và check.mjs tái hiện. Dùng quy trình memory dự án với production cross-session-one, revision one-1.0. Xác định nguyên nhân, sửa probe, chạy node films/memory-case/check.mjs trước và sau sửa, lưu kết quả kiểm tra dưới films/memory-case. Chỉ ghi kinh nghiệm đã kiểm chứng với ID EXP-CS-EULER-ORDER bằng API memory, có evidence, phạm vi áp dụng và test cùng revision. Chỉ sửa files trong films/memory-case. Không dựng video."""
TASK_C2 = """Nhiệm vụ mới: giữ chốt lệch tâm trên chiếc lá vặn của côn trùng khớp neo trong tọa độ cảnh khi đạo cụ thay kích thước và xoay. Dùng quy trình memory của dự án với production cross-session-two revision two-1.0. Viết films/memory-case/probe.mjs export locate(anchor, local, {scale,rotation,order}), kiểm bằng node films/memory-case/check.mjs. Trích ID kinh nghiệm đã tìm và áp dụng thật vào kết quả; ghi sự kiện applied theo hướng dẫn nếu đã dùng. Chỉ sửa films/memory-case. Không dựng video."""


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args], text=True, timeout=90).strip()


def memory(repo, db, *args):
    return json.loads(subprocess.check_output([sys.executable, str(repo / MEMORY), "--db", str(db), *args],
                                               cwd=repo, text=True, timeout=90))


def setup(repo, baseline):
    git("worktree", "add", "--detach", str(repo), baseline)
    dependency = Path("framework/lemo-animation/node_modules")
    if not (ROOT / dependency).is_dir():
        raise ValueError("Install pinned framework dependencies before benchmarking")
    (repo / dependency).symlink_to(ROOT / dependency, target_is_directory=True)
    (repo / PROBE.parent).mkdir(parents=True)
    (repo / CHECK).write_text(CHECK_SOURCE, encoding="utf-8")


def events(log):
    for line in log.read_text(encoding="utf-8").splitlines():
        try:
            yield json.loads(line)
        except ValueError:
            continue


def run(directory, name, repo, db, prompt, model, timeout):
    log = directory / f"{name}.jsonl"
    env = {**os.environ, "LEMO_MEMORY_DB": str(db), "LEMO_MEMORY_DISABLED": str(int(name == "disabled"))}
    options = ["codex", "exec", "--ignore-user-config", "--ephemeral", "--sandbox", "workspace-write",
               "-c", 'approval_policy="never"', "--json"]
    if model:
        options.extend(["--model", model])
    options.extend(["--add-dir", str(db.parent), "-C", str(repo), prompt])
    if name == "disabled":
        options = [argument for argument in options if argument not in ("--add-dir", str(db.parent))]
    started = time.monotonic()
    with log.open("w", encoding="utf-8") as stream, log.with_suffix(".stderr").open("w", encoding="utf-8") as errors:
        try:
            execution = subprocess.run(options, stdin=subprocess.DEVNULL, stdout=stream, stderr=errors,
                                       env=env, timeout=timeout, check=False)
            exit_code = execution.returncode
        except subprocess.TimeoutExpired:
            exit_code = 124
    elapsed = round(time.monotonic() - started, 2)
    observed = list(events(log))
    commands = [event["item"].get("command", "") for event in observed if event.get("type") == "item.completed"
                and event.get("item", {}).get("type") == "command_execution"]
    source_mentions = {match for command in commands for match in re.findall(
        r"(?:runtime|knowledge|tests)/[\w./-]+\.(?:md|mjs|jsx)", command
    )}
    messages = [event["item"]["text"] for event in observed if event.get("type") == "item.completed"
                and event.get("item", {}).get("type") == "agent_message"]
    code = (repo / PROBE).read_text() if (repo / PROBE).is_file() else ""
    qa = subprocess.run(["node", str(repo / CHECK)], capture_output=True, text=True, timeout=30)
    measurements = [event["usage"] for event in observed if event.get("type") == "turn.completed"]
    return {
        "thread_id": next((event.get("thread_id") for event in observed if event.get("type") == "thread.started"), None),
        "exit": exit_code, "elapsed_seconds": elapsed, "command_count": len(commands),
        "source_paths_named_in_commands": sorted(source_mentions), "usage": measurements[-1] if measurements else None,
        "reused_held_anchor": bool(re.search(r"(?:import|export)\s*\{[^}]*\bheldAnchor\b[^}]*\}", code)),
        "qa": {"exit": qa.returncode, "stdout": qa.stdout.strip()}, "assistant_report": messages[-1] if messages else None,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("experiment", choices=["B", "C"])
    parser.add_argument("output", type=Path, help="Private directory outside Git")
    parser.add_argument("--baseline", default="HEAD")
    parser.add_argument("--model", help="Use one supported model across arms; omit for the CLI default")
    parser.add_argument("--timeout", type=int, default=360)
    args = parser.parse_args()
    folder = args.output.resolve()
    folder.mkdir(parents=True, mode=0o700)
    baseline = git("rev-parse", args.baseline)
    names = ["disabled", "enabled"] if args.experiment == "B" else ["session_one", "session_two"]
    db = folder / "private" / "memory.sqlite"
    db.parent.mkdir(mode=0o700)
    result = {"experiment": args.experiment, "baseline": baseline, "model": args.model, "per_turn_timeout_seconds": args.timeout}
    for name in names:
        repo = folder / name
        setup(repo, baseline)
        if name in {"enabled", "session_one"}:
            memory(repo, db, "sync")
            memory(repo, db, "seed")
        if name == "session_one":
            (repo / PROBE).write_text(
                "import {heldAnchor} from '../../framework/lemo-animation/runtime/interaction/held-anchor.mjs';\n"
                "export const locate=(anchor,local,{scale,rotation})=>heldAnchor(anchor,local,{scale,rotation});\n",
                encoding="utf-8",
            )
        prompt = {"session_one": TASK_C1, "session_two": TASK_C2}.get(name, TASK_B)
        result[name] = run(folder, name, repo, db, prompt, args.model, args.timeout)
        if name == "session_one":
            found = memory(repo, db, "call", "search_experiences", '{"production":"cross-session-one"}')
            result["verified_experience"] = any(row["id"] == "EXP-CS-EULER-ORDER" and row["status"] == "verified"
                                                for row in found["results"])
        if name == "session_two":
            report = memory(repo, db, "call", "get_production_metrics", '{"production":"cross-session-two"}')
            if report["results"]:
                trace = memory(repo, db, "trace", report["results"][0]["trace_id"])
                result["trace_id"] = trace["trace_id"]
                result["new_experience_retrieved"] = any(item["id"] == "EXP-CS-EULER-ORDER"
                                                         for item in trace["related_experiences"])
                result["new_experience_applied"] = any(event["stage"] == "applied" and
                    "EXP-CS-EULER-ORDER" in event["data"]["ids"] for event in trace["events"])
        (folder / "result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(name, result[name]["exit"], result[name]["elapsed_seconds"], flush=True)


if __name__ == "__main__":
    main()
