#!/usr/bin/env python3
"""Grounding gate: REQ / DES / POC docs exist and are cross-linked 1..28."""
import os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DOCS = os.path.join(ROOT, "docs", "harness")


def ids(text, prefix):
    return set(int(m) for m in re.findall(prefix + r"-(\d+)\b", text))


def main():
    files = {
        "REQ": os.path.join(DOCS, "REQUIREMENTS.md"),
        "DES": os.path.join(DOCS, "DESIGNS.md"),
        "POC": os.path.join(DOCS, "PROOFS_OF_CONCEPT.md"),
    }
    missing = [p for p in files.values() if not os.path.exists(p)]
    if missing:
        print("GROUNDING FAIL: missing " + ", ".join(missing)); return 1
    txt = {k: open(v, encoding="utf-8").read() for k, v in files.items()}
    req = ids(txt["REQ"], "REQ"); des = ids(txt["DES"], "DES"); poc = ids(txt["POC"], "POC")
    want = set(range(1, 29))
    bad = []
    if req != want:
        bad.append("REQ ids != 1..28 (missing %s)" % sorted(want - req))
    if des != want:
        bad.append("DES ids != 1..28 (missing %s)" % sorted(want - des))
    if poc != want:
        bad.append("POC ids != 1..28 (missing %s)" % sorted(want - poc))
    # Every POC must reference its REQ and DES.
    for n in want:
        row = [l for l in txt["POC"].splitlines() if ("POC-%d " % n) in l]
        if not row:
            bad.append("POC-%d row missing" % n); continue
        if ("REQ-%d" % n) not in row[0] or ("DES-%d" % n) not in row[0]:
            bad.append("POC-%d not cross-linked to REQ-%d/DES-%d" % (n, n, n))
    # TASKLIST must reference all 28.
    tl = os.path.join(DOCS, "TASKLIST.md")
    if not os.path.exists(tl):
        bad.append("TASKLIST.md missing")
    else:
        t = open(tl, encoding="utf-8").read()
        miss = [n for n in want if ("T%d " % n) not in t]
        if miss:
            bad.append("TASKLIST missing T" + ",T".join(map(str, miss)))
    if bad:
        print("GROUNDING FAIL"); [print("  - " + b) for b in bad]; return 1
    print("GROUNDING PASS REQ=28 DES=28 POC=28 TASKLIST=28")
    return 0


if __name__ == "__main__":
    sys.exit(main())
