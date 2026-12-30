#!/usr/bin/env python3
"""Self-improving continual learner (point 23).

Records lessons from failed trials and failed debug attempts, then surfaces them
at the start of every session.
Usage:
  self_improve.py record --lesson "..." --evidence "..." [--kind failed_trial]
  self_improve.py recall
  self_improve.py selftest
"""
import argparse, json, os, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STORE = os.path.join(ROOT, ".loop", "lessons.jsonl")


def record(lesson, evidence, kind="failed_trial"):
    os.makedirs(os.path.dirname(STORE), exist_ok=True)
    with open(STORE, "a", encoding="utf-8") as f:
        f.write(json.dumps({"ts": time.time(), "kind": kind,
                            "lesson": lesson, "evidence": evidence}) + "\n")


def recall():
    if not os.path.exists(STORE):
        return []
    return [json.loads(l) for l in open(STORE, encoding="utf-8") if l.strip()]


def selftest():
    import tempfile
    global STORE
    old = STORE
    STORE = os.path.join(tempfile.mkdtemp(), "lessons.jsonl")
    record("never retry same failing fix 3x", "cmd: test x; exit 1")
    got = recall()
    assert len(got) == 1 and got[0]["kind"] == "failed_trial"
    STORE = old
    print("SELF-IMPROVE selftest OK")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("record")
    r.add_argument("--lesson", required=True); r.add_argument("--evidence", required=True)
    r.add_argument("--kind", default="failed_trial")
    sub.add_parser("recall"); sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "record":
        record(a.lesson, a.evidence, a.kind); print("LESSON-RECORDED"); return 0
    if a.cmd == "recall":
        for m in recall():
            print("- [%s] %s | evidence: %s" % (m["kind"], m["lesson"], m["evidence"]))
        return 0
    if a.cmd == "selftest":
        return selftest()


if __name__ == "__main__":
    sys.exit(main())
