"""Paired, pinned low/high production benchmark. Private logs stay in --output."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import random
import shutil
import signal
import subprocess
import time

HERE = Path(__file__).resolve().parent
FRAMEWORK = HERE.parents[1]
LEVELS = ("low", "high")


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def command(args, cwd, output, timeout):
    started = time.monotonic()
    with output.open("w", encoding="utf-8") as log, output.with_suffix(".stderr").open("w", encoding="utf-8") as err:
        proc = subprocess.Popen(args, cwd=cwd, stdin=subprocess.DEVNULL, stdout=log, stderr=err,
                                start_new_session=True)
        try:
            code = proc.wait(timeout=timeout)
        except subprocess.TimeoutExpired:
            os.killpg(proc.pid, signal.SIGKILL)
            proc.wait()
            code = 124
    return code, round(time.monotonic() - started, 2)


def snapshot(folder):
    shutil.copytree(FRAMEWORK / "runtime", folder / "runtime",
                    ignore=shutil.ignore_patterns("._*", "__pycache__"))
    (folder / "tools").mkdir()
    for path in ["API.md", "QUALITY-ASSURANCE.md", "package.json", "package-lock.json",
                 "tools/source-graph.mjs"]:
        shutil.copy2(FRAMEWORK / path, folder / path)
    digest = hashlib.sha256()
    for path in sorted(path for path in folder.rglob("*") if path.is_file()):
        digest.update(path.relative_to(folder).as_posix().encode() + b"\0")
        digest.update(hashlib.sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def trial(schedule, base, protocol, dest, args):
    case, repeat, level, blind_id = schedule
    job = dest / "private" / blind_id
    job.mkdir(parents=True)
    shutil.copytree(base, job / "framework")
    (job / "framework/node_modules").symlink_to(FRAMEWORK / "node_modules", target_is_directory=True)
    (job / "node_modules").symlink_to(FRAMEWORK / "node_modules", target_is_directory=True)
    (job / "production").mkdir()
    write_json(job / "case.json", case)
    shutil.copy2(protocol / "contract.mjs", job / "contract.mjs")
    prompt = (protocol / "prompt.txt").read_text(encoding="utf-8") + "\n\n" + json.dumps(case, ensure_ascii=False)
    cmd = ["codex","exec","--ignore-user-config","--ephemeral","--skip-git-repo-check","--json",
           "--sandbox","workspace-write","--model",args.model,"-c",'approval_policy="never"',
           "-c",f'model_reasoning_effort="{level}"',prompt]
    transcript = job / "agent.jsonl"
    agent_exit, elapsed = command(cmd, job, transcript, args.timeout)
    usage = []
    provider_error = None
    for line in transcript.read_text(encoding="utf-8").splitlines():
        try:
            event = json.loads(line)
        except ValueError:
            continue
        if event.get("type") == "turn.failed":
            provider_error = event.get("error", {}).get("message")
        if event.get("type") == "turn.completed" and event.get("usage"):
            usage.append(event["usage"])
    token_fields = sorted({key for turn in usage for key in turn})
    tokens = {key:sum(turn.get(key,0) for turn in usage) for key in token_fields} if usage else None
    qa_exit, _ = command(["node","contract.mjs"],job,job/"qa.json",60)
    try:
        qa = read_json(job/"qa.json")
    except (OSError, ValueError):
        qa = {"serious":["contract-unavailable"]}
    render_exit, render_seconds = None, None
    if (job/"production/root.jsx").exists():
        media = job / "production" / "silent.mp4"
        if media.exists():
            media.rename(job / "submitted-silent.mp4")
        render_cmd = ["node",str(FRAMEWORK/"node_modules/@remotion/cli/remotion-cli.js"),"render",
                      str(job/"production/root.jsx"),"Bench",str(media),"--muted","--gl=angle","--concurrency=3",
                      f"--browser-executable={args.browser}"]
        render_exit, render_seconds = command(render_cmd,job,job/"render.log",args.render_timeout)
        if render_exit == 0 and media.is_file() and media.stat().st_size > 0:
            review = dest / "blind-review" / blind_id
            review.mkdir(parents=True)
            shutil.copy2(media, review / "silent.mp4")
    rendered = (dest/"blind-review"/blind_id/"silent.mp4").is_file()
    serious = qa.get("serious", []) + ([] if rendered else ["render-incomplete"])
    delivery = qa_exit == 0 and rendered and qa.get("passed", False)
    return {"case":case["id"],"replicate":repeat,"reasoning":level,"review_id":blind_id,
            "agent_exit":agent_exit,"qa_exit":qa_exit,"render_exit":render_exit,
            "provider_error":provider_error,"valid_trial":provider_error is None,
            "completed":agent_exit==0 and delivery,"technical_delivery":delivery,
            "tokens":tokens,"agent_seconds":elapsed,"render_seconds":render_seconds,
            "production_seconds":round(elapsed+(render_seconds or 0),2),
            "user_interventions":0,"runtime_reuse":qa.get("reuse",{}).get("ratio"),
            "production_code_lines":qa.get("reuse",{}).get("productionLines"),
            "serious_errors":len(serious),"serious":serious,"storytelling_quality":None,
            "visual_quality":None,"human_approval":None}


def summary(rows):
    report = {}
    metrics = ("production_seconds","user_interventions","runtime_reuse","production_code_lines",
               "serious_errors","storytelling_quality","visual_quality","human_approval")
    for level in LEVELS:
        attempted = [row for row in rows if row["reasoning"]==level]
        items = [row for row in attempted if row["valid_trial"]]
        report[level] = {"runs":len(items),"provider_failures":len(attempted)-len(items),
                         "completion_rate":sum(row["completed"] for row in items)/len(items) if items else None,
                         "technical_delivery_rate":sum(row.get("technical_delivery",row["completed"]) for row in items)/len(items)
                         if items else None,"token_reports":sum(bool(row["tokens"]) for row in items)}
        for key in metrics:
            values = [row[key] for row in items if row[key] is not None]
            report[level][key] = {"n":len(values),"mean":sum(values)/len(values) if values else None}
        fields = sorted({key for row in items for key in (row["tokens"] or {})})
        report[level]["tokens"] = {key:sum((row["tokens"] or {}).get(key,0) for row in items) for key in fields} or None
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output",type=Path)
    parser.add_argument("--model",required=True)
    parser.add_argument("--browser",required=True,type=Path)
    parser.add_argument("--case",choices=[case["id"] for case in read_json(HERE/"cases.json")],action="append")
    parser.add_argument("--repeats",type=int,default=3)
    parser.add_argument("--timeout",type=int,default=360)
    parser.add_argument("--render-timeout",type=int,default=180)
    parser.add_argument("--seed",type=int,default=2817)
    parser.add_argument("--plan",action="store_true")
    args = parser.parse_args()
    if args.repeats < 1 or min(args.timeout,args.render_timeout) < 1:
        parser.error("repeat count and timeouts must be positive")
    out = args.output.resolve()
    out.mkdir(mode=0o700,parents=True)
    snap = out/"snapshot"
    snap.mkdir()
    fingerprint = snapshot(snap)
    protocol = out/"protocol"
    protocol.mkdir()
    protocol_files = ["prompt.txt","cases.json","contract.mjs","run.py"]
    for name in protocol_files:
        shutil.copy2(HERE/name,protocol/name)
    rng = random.Random(args.seed)
    cases = [case for case in read_json(protocol/"cases.json") if not args.case or case["id"] in args.case]
    schedule = []
    for repeat in range(1,args.repeats+1):
        rng.shuffle(cases)
        for index,case in enumerate(cases):
            levels = LEVELS if (repeat+index)%2 else LEVELS[::-1]
            for level in levels:
                blind_id = 'trial-'+f'{rng.getrandbits(40):010x}'
                schedule.append((case,repeat,level,blind_id))
    result = {"schema":"lemo-reasoning-benchmark/1","protocol":2,"head":subprocess.check_output(
        ["git","rev-parse","HEAD"],cwd=FRAMEWORK,text=True).strip(),
        "fingerprint":fingerprint,"benchmark_sha256":hashlib.sha256(b"".join((protocol/name).read_bytes() for name in protocol_files)).hexdigest(),
        "model":args.model,"seed":args.seed,"repeats":args.repeats,"timeout":args.timeout,"trials":[]}
    write_json(out/"plan.json",[{"case":case["id"],"replicate":repeat,"level":level,"review_id":blind_id}
                               for case,repeat,level,blind_id in schedule])
    write_json(out/"results.json",result)
    if args.plan:
        return
    for item in schedule:
        row = trial(item,snap,protocol,out,args)
        print(row["case"],row["reasoning"],row["agent_exit"],row["completed"],flush=True)
        result["trials"].append(row)
        write_json(out/"results.json",result)
    result["summary"] = summary(result["trials"])
    write_json(out/"results.json",result)


if __name__ == "__main__":
    main()
