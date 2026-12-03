#!/usr/bin/env python3
"""Hosted CI-only supervisor; publish safe metadata, never raw child output."""
import argparse
import json
import os
from pathlib import Path
import re
import signal
import subprocess
import sys
import time

TERMINAL = {"passed", "failed", "overdue"}
SLUG = re.compile(r"[a-z][a-z0-9-]{0,39}\Z")

def slug(value):
    if not SLUG.fullmatch(value):
        raise ValueError("invalid monitor label or stage")
    return value

def now():
    return int(time.time())

def directory(label):
    if os.environ.get("GITHUB_ACTIONS") != "true" or os.environ.get("RUNNER_ENVIRONMENT") != "github-hosted":
        raise RuntimeError("hosted GitHub Actions runner required")
    return Path(os.environ["RUNNER_TEMP"]) / ("job-monitor-" + slug(label))

def write(path, value):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, sort_keys=True) + "\n")
    os.replace(tmp, path)

def read(path):
    return json.loads(path.read_text())

def mark(stage, seconds):
    root = Path(os.environ["JOB_MONITOR_DIR"])
    stage = slug(stage)
    if not 1 <= seconds <= 3600:
        raise ValueError("invalid stage deadline")
    prior = read(root / "phase.json")
    if stage in prior["history"] or len(prior["history"]) >= 100:
        raise ValueError("stage must be a new genuine checkpoint")
    t = now()
    write(root / "phase.json", {"stage": stage, "progress": t, "deadline": t+seconds,
                                "history": prior["history"]+[stage]})

def metadata(root, result, started, hard_deadline, exit_code=None):
    phase = read(root / "phase.json")
    return {"schema": 1, "stage": phase["stage"], "progress": phase["progress"],
            "deadline": min(phase["deadline"], hard_deadline), "heartbeat": now(),
            "started": started, "result": result, "exit_code": exit_code}

def terminate(child):
    # Only the process group created by this supervisor, never arbitrary PIDs.
    if child.poll() is None:
        os.killpg(child.pid, signal.SIGTERM)
        try:
            child.wait(timeout=10)
        except subprocess.TimeoutExpired:
            os.killpg(child.pid, signal.SIGKILL)
            child.wait(timeout=10)

def supervise(root, maximum, command):
    started = now()
    hard_deadline = started + maximum
    monotonic_deadline = time.monotonic() + maximum
    env = dict(os.environ, JOB_MONITOR_DIR=str(root))
    for key in ("ACTIONS_RUNTIME_TOKEN", "ACTIONS_ID_TOKEN_REQUEST_TOKEN", "GITHUB_TOKEN", "GH_TOKEN"):
        env.pop(key, None)
    child = None
    try:
        child = subprocess.Popen(command, env=env, start_new_session=True)
        while True:
            code = child.poll()
            state = metadata(root, "running", started, hard_deadline)
            if time.monotonic() >= monotonic_deadline or now() >= state["deadline"]:
                terminate(child)
                write(root / "state.json", metadata(root, "overdue", started, hard_deadline, child.returncode))
                return 1
            if code is not None:
                write(root / "state.json", metadata(root, "passed" if code == 0 else "failed", started, hard_deadline, code))
                return 0 if code == 0 else 1
            write(root / "state.json", state)
            time.sleep(2)
    except Exception:
        if child is not None:
            terminate(child)
        write(root / "state.json", metadata(root, "failed", started, hard_deadline, 1))
        raise

def start(label, maximum, command):
    root = directory(label)
    if not 1 <= maximum <= 3600 or not command:
        raise ValueError("bounded timeout and command required")
    root.mkdir(mode=0o700)
    t = now()
    write(root / "phase.json", {"stage": "startup", "progress": t, "deadline": t+min(120,maximum),
                                "history": ["startup"]})
    with (root / "child.log").open("wb") as log:
        subprocess.Popen([sys.executable, str(Path(__file__).resolve()), "supervise", label,
                          str(maximum), "--", *command], stdout=log, stderr=subprocess.STDOUT,
                         stdin=subprocess.DEVNULL, start_new_session=True)
    deadline = time.monotonic()+15
    while not (root / "state.json").exists():
        if time.monotonic() >= deadline:
            raise RuntimeError("supervisor did not publish initial state")
        time.sleep(.2)

def artifact_name(label, attempt, seq, state):
    return (f"jm-{slug(label)}-a{int(attempt)}-n{seq}-s{slug(state['stage'])}"
            f"-h{int(state['heartbeat'])}-p{int(state['progress'])}-d{int(state['deadline'])}"
            f"-x{state['result']}")

def tick(label, wait):
    root = directory(label)
    if not 0 <= wait <= 90:
        raise ValueError("invalid snapshot interval")
    deadline = time.monotonic()+wait
    while True:
        state = read(root / "state.json")
        if state["result"] in TERMINAL or time.monotonic() >= deadline:
            break
        time.sleep(min(1, max(0, deadline-time.monotonic())))
    done = state["result"] in TERMINAL
    seq_file = root / "sequence.json"
    seq = read(seq_file)+1 if seq_file.exists() else 1
    if seq > 100:
        raise RuntimeError("snapshot limit reached")
    write(seq_file, seq)
    attempt = int(os.environ["GITHUB_RUN_ATTEMPT"])
    snapshot = root / "snapshot.json"
    write(snapshot, dict(state, label=label, attempt=attempt, sequence=seq))
    name = artifact_name(label, attempt, seq, state)
    # Only a fixed schema and allowlisted metadata in artifact name and body.
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        out.write(f"name={name}\npath={snapshot}\ndone={str(done).lower()}\n")
    print(name, flush=True)

def finish(label):
    root = directory(label)
    state = read(root / "state.json")
    # Bounded log tail for test diagnostics; not included in heartbeat artifacts.
    log = root / "child.log"
    with log.open("rb") as stream:
        stream.seek(max(0, log.stat().st_size-65536))
        for line in stream.read().decode(errors="replace").splitlines():
            print("child: "+line)
    print("Monitor final:", state["result"], "stage:", state["stage"])
    return 0 if state["result"] == "passed" else 1

def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="op", required=True)
    for op in ("start", "supervise"):
        p = sub.add_parser(op)
        p.add_argument("label")
        p.add_argument("maximum", type=int)
        p.add_argument("command", nargs=argparse.REMAINDER)
    p = sub.add_parser("mark")
    p.add_argument("stage")
    p.add_argument("seconds", type=int)
    p = sub.add_parser("tick")
    p.add_argument("label")
    p.add_argument("wait", type=int)
    p = sub.add_parser("finish")
    p.add_argument("label")
    args = parser.parse_args()
    if args.op == "mark":
        mark(args.stage, args.seconds)
    elif args.op == "tick":
        tick(args.label, args.wait)
    elif args.op == "finish":
        return finish(args.label)
    else:
        command = args.command
        if command and command[0] == "--":
            command = command[1:]
        if args.op == "start":
            start(args.label, args.maximum, command)
        else:
            return supervise(directory(args.label), args.maximum, command)
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
