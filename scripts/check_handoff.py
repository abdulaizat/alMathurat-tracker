#!/usr/bin/env python3
"""Validate a handoff file against the canonical 8 fields.

Fields (exact headings, '## '):
Goal, Constraints, Verified facts, Rejected hypotheses and decisive evidence,
Current repository state, Modified files, Exact failing command and output,
Next discriminating test.
"""
import sys

FIELDS = [
    "Goal", "Constraints", "Verified facts",
    "Rejected hypotheses and decisive evidence", "Current repository state",
    "Modified files", "Exact failing command and output", "Next discriminating test",
]


def main():
    if len(sys.argv) < 2:
        print("HANDOFF FAIL: usage check_handoff.py <file>"); return 1
    p = sys.argv[1]
    try:
        txt = open(p, encoding="utf-8").read()
    except OSError:
        print("HANDOFF FAIL: cannot read " + p); return 1
    missing = [f for f in FIELDS if ("## " + f) not in txt]
    if missing:
        print("HANDOFF FAIL: missing fields: " + "; ".join(missing)); return 1
    print("HANDOFF PASS fields=8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
