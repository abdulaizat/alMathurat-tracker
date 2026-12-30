#!/usr/bin/env python3
"""Trace-check: every AC in SPEC must have an evidence row in EVIDENCE, and every
evidence row must point at an output path that exists.

Usage: trace_check.py SPEC EVIDENCE [BASE] [ROUND]
"""
import os, re, sys

AC = re.compile(r"-?\s*AC-(\d+)\s*:")


def main():
    if len(sys.argv) < 3:
        print("TRACE-CHECK FAIL: usage SPEC EVIDENCE [BASE] [ROUND]"); return 1
    spec_p, evid_p = sys.argv[1], sys.argv[2]
    spec = open(spec_p, encoding="utf-8").read() if os.path.exists(spec_p) else ""
    acs = set(AC.findall(spec))
    if not acs:
        print("TRACE-CHECK FAIL: no AC-n lines in SPEC"); return 1
    evid = open(evid_p, encoding="utf-8").read() if os.path.exists(evid_p) else ""
    rows = [l for l in evid.splitlines() if l.strip().startswith("|") and "AC-" in l]
    covered, missing_out = set(), []
    for r in rows:
        m = re.search(r"AC-(\d+)", r)
        if m:
            covered.add(m.group(1))
        cols = [c.strip() for c in r.strip().strip("|").split("|")]
        if len(cols) >= 5:
            outp = cols[-1]
            if outp and not outp.startswith("(") and not os.path.exists(outp):
                missing_out.append(outp)
    missing = acs - covered
    if missing:
        print("TRACE-CHECK FAIL: uncovered AC-" + ", AC-".join(sorted(missing))); return 1
    if missing_out:
        print("TRACE-CHECK FAIL: missing output paths " + ", ".join(missing_out)); return 1
    print("TRACE-CHECK PASS: %d/%d AC covered" % (len(covered & acs), len(acs)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
