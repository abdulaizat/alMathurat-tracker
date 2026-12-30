#!/usr/bin/env python3
"""Validate a phase gate file has the required sections."""
import sys

SECTIONS = ["Objective", "Verified facts", "Active hypothesis", "Acceptance tests", "Out of scope"]


def main():
    p = sys.argv[1] if len(sys.argv) > 1 else ".loop/PHASE_GATE.md"
    try:
        txt = open(p, encoding="utf-8").read()
    except OSError:
        print("PHASE-GATE FAIL: cannot read " + p); return 1
    missing = [s for s in SECTIONS if ("## " + s) not in txt]
    if missing:
        print("PHASE-GATE FAIL: missing " + "; ".join(missing)); return 1
    print("PHASE-GATE PASS sections=%d" % len(SECTIONS))
    return 0


if __name__ == "__main__":
    sys.exit(main())
