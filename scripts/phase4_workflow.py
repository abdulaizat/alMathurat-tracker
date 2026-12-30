#!/usr/bin/env python3
"""4-phase agent workflow state machine (point 28).

Phases: Research (knowledge & discovery) -> Invention (concepts & prototyping) ->
Innovation (scaling & market value) -> Systemic Feedback Loop -> back to Research.

Usage: phase4_workflow.py state | advance | selftest
"""
import json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STORE = os.path.join(ROOT, ".loop", "phase4_state.json")
PHASES = ["Research Phase: Knowledge & Discovery",
          "Invention Phase: Concepts & Prototyping",
          "Innovation Phase: Scaling & Market Value",
          "Systemic Feedback Loop"]


def load():
    if os.path.exists(STORE):
        return json.load(open(STORE, encoding="utf-8"))
    return {"phase_index": 0, "cycle": 1, "history": []}


def advance():
    d = load()
    nxt = (d["phase_index"] + 1) % len(PHASES)
    d["history"].append({"from": PHASES[d["phase_index"]], "to": PHASES[nxt]})
    if nxt == 0:
        d["cycle"] += 1
    d["phase_index"] = nxt
    os.makedirs(os.path.dirname(STORE), exist_ok=True)
    json.dump(d, open(STORE, "w", encoding="utf-8"), indent=2)
    return d


def selftest():
    global STORE
    import tempfile
    old = STORE
    STORE = os.path.join(tempfile.mkdtemp(), "p4.json")
    assert load()["phase_index"] == 0
    assert advance()["phase_index"] == 1
    advance(); advance()
    d = advance()
    assert d["phase_index"] == 0 and d["cycle"] == 2  # looped back to Research
    assert len(PHASES) == 4
    STORE = old
    print("PHASE4 selftest OK phases=4 loop=yes")
    return 0


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "state"
    if cmd == "state":
        d = load(); print(PHASES[d["phase_index"]]); return 0
    if cmd == "advance":
        d = advance(); print("NOW: " + PHASES[d["phase_index"]]); return 0
    if cmd == "selftest":
        return selftest()
    print("P4-WORKFLOW phases: " + " -> ".join(PHASES) + " -> Research")
    return 0


if __name__ == "__main__":
    sys.exit(main())
