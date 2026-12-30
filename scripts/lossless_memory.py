#!/usr/bin/env python3
"""Lossless memory + five pillars (point 26).

Pillars:
 1 Lossless Memory            — append-only JSONL store, nothing overwritten
 2 Programmatic Analysis      — query/aggregate the store in code
 3 Explicit Hypothesis Testing— each entry carries a hypothesis + verdict
 4 Persistent State           — state survives restarts (.loop/memory.json)
 5 Cheap Internal Compute     — small bounded operations, no heavy models

Usage: lossless_memory.py put --kind K --text T [--hypothesis H --verdict V]
       lossless_memory.py get [--kind K] | stats | selftest
"""
import argparse, json, os, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STORE = os.path.join(ROOT, ".loop", "memory.jsonl")
PILLARS = ["Lossless Memory", "Programmatic Analysis", "Explicit Hypothesis Testing",
           "Persistent State", "Cheap Internal Compute"]


def put(kind, text, hypothesis="", verdict=""):
    os.makedirs(os.path.dirname(STORE), exist_ok=True)
    rec = {"ts": time.time(), "kind": kind, "text": text,
           "hypothesis": hypothesis, "verdict": verdict}
    with open(STORE, "a", encoding="utf-8") as f:
        f.write(json.dumps(rec) + "\n")
    return rec


def get(kind=None):
    if not os.path.exists(STORE):
        return []
    out = []
    for l in open(STORE, encoding="utf-8"):
        if not l.strip():
            continue
        r = json.loads(l)
        if kind is None or r.get("kind") == kind:
            out.append(r)
    return out


def stats():
    rows = get()
    by = {}
    for r in rows:
        by[r["kind"]] = by.get(r["kind"], 0) + 1
    return {"total": len(rows), "by_kind": by, "pillars": PILLARS}


def selftest():
    import tempfile
    global STORE
    old = STORE
    STORE = os.path.join(tempfile.mkdtemp(), "memory.jsonl")
    put("fact", "billing reconnect works", "reconnect fails on resume", "REJECTED")
    put("fact", "lifecycle observer is silent", "observer triggers refresh", "ACCEPTED")
    s = stats()
    assert s["total"] == 2 and s["by_kind"]["fact"] == 2
    assert len(get("fact")) == 2
    STORE = old
    print("LOSSLESS-MEMORY selftest OK pillars=5")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("put")
    p.add_argument("--kind", required=True); p.add_argument("--text", required=True)
    p.add_argument("--hypothesis", default=""); p.add_argument("--verdict", default="")
    g = sub.add_parser("get"); g.add_argument("--kind")
    sub.add_parser("stats"); sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "put":
        put(a.kind, a.text, a.hypothesis, a.verdict); print("MEMORY-PUT"); return 0
    if a.cmd == "get":
        print(json.dumps(get(a.kind), indent=2)); return 0
    if a.cmd == "stats":
        print(json.dumps(stats(), indent=2)); return 0
    if a.cmd == "selftest":
        return selftest()


if __name__ == "__main__":
    sys.exit(main())
