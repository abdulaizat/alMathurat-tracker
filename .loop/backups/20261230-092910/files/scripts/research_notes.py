#!/usr/bin/env python3
"""Structured-search rule: hypothesis tree, calibrated confidence, quote-backed claims (point 27).

Rules enforced:
 - every hypothesis has a confidence in [0,1];
 - every claim must have a direct quote OR is marked '[]' (unsupported -> removed);
 - if no quote exists, state "No relevant quotes found."

Usage:
  research_notes.py set-hypothesis --id H1 --text "..." --confidence 0.6
  research_notes.py add-claim --text "..." [--quote "..."]
  research_notes.py report | selftest
"""
import argparse, json, os, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STORE = os.path.join(ROOT, ".loop", "research_notes.json")


def load():
    if os.path.exists(STORE):
        return json.load(open(STORE, encoding="utf-8"))
    return {"hypotheses": [], "claims": []}


def save(d):
    os.makedirs(os.path.dirname(STORE), exist_ok=True)
    json.dump(d, open(STORE, "w", encoding="utf-8"), indent=2)


def set_hypothesis(hid, text, confidence):
    d = load()
    confidence = max(0.0, min(1.0, float(confidence)))
    d["hypotheses"] = [h for h in d["hypotheses"] if h["id"] != hid]
    d["hypotheses"].append({"id": hid, "text": text, "confidence": confidence})
    save(d)


def add_claim(text, quote=None):
    d = load()
    if quote and quote.strip():
        d["claims"].append({"text": text, "quote": quote, "status": "supported"})
    else:
        # Unsupported claim: marked with empty brackets, and note recorded.
        d["claims"].append({"text": "", "quote": "No relevant quotes found.",
                            "status": "removed []", "draft": text})
    save(d)


def selftest():
    import tempfile
    global STORE
    old = STORE
    STORE = os.path.join(tempfile.mkdtemp(), "rn.json")
    set_hypothesis("H1", "observer does not refresh", 0.7)
    add_claim("resume calls queryPurchasesAsync", '"Resume does not invoke queryPurchasesAsync."')
    add_claim("unbacked claim")
    d = load()
    assert d["hypotheses"][0]["confidence"] == 0.7
    assert d["claims"][0]["status"] == "supported"
    assert d["claims"][1]["status"] == "removed []"
    assert d["claims"][1]["quote"] == "No relevant quotes found."
    STORE = old
    print("RESEARCH-NOTES selftest OK")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("set-hypothesis")
    s.add_argument("--id", required=True); s.add_argument("--text", required=True)
    s.add_argument("--confidence", required=True)
    c = sub.add_parser("add-claim"); c.add_argument("--text", required=True); c.add_argument("--quote")
    sub.add_parser("report"); sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "set-hypothesis":
        set_hypothesis(a.id, a.text, a.confidence); print("HYPOTHESIS-SET"); return 0
    if a.cmd == "add-claim":
        add_claim(a.text, a.quote); print("CLAIM-ADDED"); return 0
    if a.cmd == "report":
        print(json.dumps(load(), indent=2)); return 0
    if a.cmd == "selftest":
        return selftest()


if __name__ == "__main__":
    sys.exit(main())
