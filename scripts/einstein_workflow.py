#!/usr/bin/env python3
"""Albert Einstein scientific workflow as a mandatory agent checklist (point 25).

Phases (docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md):
 1 Incubate the paradox (thought experiment / observes the anomaly)
 2 Combinatory play (free association of candidate hypotheses)
 3 Break dogma (epistemological check of assumed constraints)
 4 Find the asymmetry (locate the exact contradictory behaviour)
 5 Shift to principle theory (macro constraints over constructive hacks)
 6 Postulates + operational definitions (observable acceptance criteria)
 7 Laborious formalization (smallest precise code change)
 8 Empirical validation (run tests / community verification)
 9 Sustain (record motivation/lessons for long-horizon effort)

Usage: einstein_workflow.py phases | record --phase N --note "..." | selftest
"""
import argparse, os, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
LEDGER = os.path.join(ROOT, ".loop", "ledger", "EINSTEIN.md")
PHASES = [
    (1, "Incubate the paradox"),
    (2, "Combinatory play"),
    (3, "Break dogma"),
    (4, "Find the asymmetry"),
    (5, "Shift to principle theory"),
    (6, "Postulates and operational definitions"),
    (7, "Laborious formalization"),
    (8, "Empirical validation"),
    (9, "Sustain"),
]


def record(phase, note):
    os.makedirs(os.path.dirname(LEDGER), exist_ok=True)
    with open(LEDGER, "a", encoding="utf-8") as f:
        f.write("- %s phase=%s note=%s\n" % (time.strftime("%Y-%m-%dT%H:%M:%S"), phase, note))


def selftest():
    import tempfile
    global LEDGER
    old = LEDGER
    LEDGER = os.path.join(tempfile.mkdtemp(), "EINSTEIN.md")
    record(4, "asymmetry: magnet vs conductor")
    assert "phase=4" in open(LEDGER, encoding="utf-8").read()
    LEDGER = old
    assert len(PHASES) == 9
    print("EINSTEIN selftest OK phases=9")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("phases")
    r = sub.add_parser("record"); r.add_argument("--phase", required=True); r.add_argument("--note", required=True)
    sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "phases":
        for n, t in PHASES:
            print("%d. %s" % (n, t))
        return 0
    if a.cmd == "record":
        record(a.phase, a.note); print("EINSTEIN-RECORDED"); return 0
    if a.cmd == "selftest":
        return selftest()


if __name__ == "__main__":
    sys.exit(main())
