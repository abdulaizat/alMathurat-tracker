#!/usr/bin/env python3
"""Verify Google Antigravity CLI transcript.jsonl model dispatch (point 16 / G31).

Checks:
  - 0 Hydrogen models
  - 0 accidental Helium-xhigh dispatches
  - Exact allowed model IDs:
      gemini-helium-medium
      gemini-4-neon-medium
      gemini-4-neon-high
      gemini-4-neon-xhigh
    (and exact invoke_subagent display strings:
      Gemini Helium (Medium), Gemini Neon (Medium|High|XHigh))
  - 0 parent-lock mismatches when requested_model & actual_model are both present.

Usage:
  verify_agy_transcript.py --selftest
  verify_agy_transcript.py [--path <transcript.jsonl|dir>]
"""
import argparse
import glob
import json
import os
import sys
import tempfile

ALLOWED_MODEL_IDS = {
    "gemini-helium-medium",
    "gemini-4-neon-medium",
    "gemini-4-neon-high",
    "gemini-4-neon-xhigh",
}

ALLOWED_DISPLAY_MODELS = {
    "Gemini Helium (Medium)",
    "Gemini Neon (Medium)",
    "Gemini Neon (High)",
    "Gemini Neon (XHigh)",
}

DISPLAY_TO_ID = {
    "Gemini Helium (Medium)": "gemini-helium-medium",
    "Gemini Neon (Medium)": "gemini-4-neon-medium",
    "Gemini Neon (High)": "gemini-4-neon-high",
    "Gemini Neon (XHigh)": "gemini-4-neon-xhigh",
}

MODEL_KEYS = ("model", "modelId", "model_id", "Model", "actual_model", "requested_model")


def _extract_models(obj, found):
    if isinstance(obj, dict):
        req = obj.get("requested_model")
        act = obj.get("actual_model")
        if isinstance(req, str) and isinstance(act, str):
            found.append(("pair", (req, act)))
        for k, v in obj.items():
            if k in MODEL_KEYS and isinstance(v, str) and v.strip():
                found.append((k, v.strip()))
            elif isinstance(v, (dict, list)):
                _extract_models(v, found)
    elif isinstance(obj, list):
        for item in obj:
            _extract_models(item, found)


def verify_file(path):
    """Stream-scan a transcript.jsonl file. Returns dict with counts and violations."""
    stats = {
        "path": path,
        "lines": 0,
        "models_seen": set(),
        "hydrogen": 0,
        "helium_xhigh": 0,
        "parent_lock_mismatch": 0,
        "disallowed": [],
    }
    with open(path, encoding="utf-8", errors="replace") as f:
        for lineno, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            stats["lines"] += 1
            try:
                rec = json.loads(line)
            except json.JSONDecodeError:
                continue
            found = []
            _extract_models(rec, found)
            for key, val in found:
                if key == "pair":
                    req, act = val
                    req_norm = DISPLAY_TO_ID.get(req, req)
                    act_norm = DISPLAY_TO_ID.get(act, act)
                    if req_norm != act_norm:
                        stats["parent_lock_mismatch"] += 1
                        stats["disallowed"].append(
                            "line %d: parent-lock mismatch requested=%s actual=%s" % (lineno, req, act)
                        )
                    continue
                low = val.lower()
                stats["models_seen"].add(val)
                if "hydrogen" in low:
                    stats["hydrogen"] += 1
                    stats["disallowed"].append("line %d: forbidden hydrogen model %s" % (lineno, val))
                elif "helium" in low and "xhigh" in low:
                    stats["helium_xhigh"] += 1
                    stats["disallowed"].append("line %d: forbidden helium-xhigh model %s" % (lineno, val))
                elif val not in ALLOWED_MODEL_IDS and val not in ALLOWED_DISPLAY_MODELS:
                    stats["disallowed"].append("line %d: disallowed model %s" % (lineno, val))
    return stats


def discover_transcripts(explicit_path=None):
    if explicit_path:
        if os.path.isfile(explicit_path):
            return [explicit_path]
        if os.path.isdir(explicit_path):
            return sorted(glob.glob(os.path.join(explicit_path, "**", "transcript.jsonl"), recursive=True))
        return []
    home = os.path.expanduser("~")
    patterns = [
        os.path.join(home, ".gemini", "antigravity*", "**", "transcript.jsonl"),
        os.path.join(home, ".gemini", "antigravity*", "transcript.jsonl"),
    ]
    seen = []
    for pat in patterns:
        for p in sorted(glob.glob(pat, recursive=True)):
            if p not in seen:
                seen.append(p)
    return seen


def selftest():
    with tempfile.TemporaryDirectory() as td:
        good = os.path.join(td, "good.jsonl")
        with open(good, "w", encoding="utf-8") as f:
            for mid in sorted(ALLOWED_MODEL_IDS):
                f.write(json.dumps({"model_id": mid}) + "\n")
            f.write(json.dumps({"Model": "Gemini Neon (Medium)", "requested_model": "Gemini Neon (Medium)", "actual_model": "gemini-4-neon-medium"}) + "\n")
        res = verify_file(good)
        assert not res["disallowed"], "valid fixture failed: %s" % res["disallowed"]
        assert res["hydrogen"] == 0 and res["helium_xhigh"] == 0 and res["parent_lock_mismatch"] == 0

        bad_h = os.path.join(td, "hydrogen.jsonl")
        with open(bad_h, "w", encoding="utf-8") as f:
            f.write(json.dumps({"model_id": "gemini-4-hydrogen-medium"}) + "\n")
        rh = verify_file(bad_h)
        assert rh["hydrogen"] == 1 and rh["disallowed"], "hydrogen fixture was not rejected"

        bad_hx = os.path.join(td, "helium_xhigh.jsonl")
        with open(bad_hx, "w", encoding="utf-8") as f:
            f.write(json.dumps({"model_id": "gemini-helium-xhigh"}) + "\n")
        rhx = verify_file(bad_hx)
        assert rhx["helium_xhigh"] == 1 and rhx["disallowed"], "helium-xhigh fixture was not rejected"

        bad_unk = os.path.join(td, "unknown.jsonl")
        with open(bad_unk, "w", encoding="utf-8") as f:
            f.write(json.dumps({"model_id": "gemini-pro"}) + "\n")
        ru = verify_file(bad_unk)
        assert ru["disallowed"], "disallowed model fixture was not rejected"

        bad_lock = os.path.join(td, "mismatch.jsonl")
        with open(bad_lock, "w", encoding="utf-8") as f:
            f.write(json.dumps({"requested_model": "Gemini Neon (High)", "actual_model": "gemini-4-neon-medium"}) + "\n")
        rl = verify_file(bad_lock)
        assert rl["parent_lock_mismatch"] == 1 and rl["disallowed"], "parent-lock mismatch was not rejected"

    print("AGY-TRANSCRIPT SELFTEST PASS (allowed=%d hydrogen=0 helium_xhigh=0 mismatch=0)" % len(ALLOWED_MODEL_IDS))
    return 0


def main():
    ap = argparse.ArgumentParser(description="Verify Antigravity transcript.jsonl model usage.")
    ap.add_argument("--selftest", action="store_true", help="Run built-in pass/fail fixture tests")
    ap.add_argument("--path", help="Explicit transcript.jsonl file or directory to scan")
    args = ap.parse_args()

    if args.selftest:
        return selftest()

    files = discover_transcripts(args.path)
    if not files:
        if args.path:
            print("AGY-TRANSCRIPT FAIL: path not found or no transcript.jsonl under %s" % args.path)
            return 1
        print("AGY-TRANSCRIPT SKIP: no transcript.jsonl found under ~/.gemini/antigravity* (pass --path or --selftest)")
        return 0

    failures = 0
    total_h = 0
    total_hx = 0
    total_mm = 0
    for p in files:
        res = verify_file(p)
        total_h += res["hydrogen"]
        total_hx += res["helium_xhigh"]
        total_mm += res["parent_lock_mismatch"]
        if res["disallowed"]:
            failures += len(res["disallowed"])
            print("AGY-TRANSCRIPT FAIL %s" % p)
            for err in res["disallowed"][:20]:
                print("  - " + err)
    if failures:
        print("AGY-TRANSCRIPT FAIL files=%d violations=%d hydrogen=%d helium_xhigh=%d mismatch=%d"
              % (len(files), failures, total_h, total_hx, total_mm))
        return 1
    print("AGY-TRANSCRIPT PASS files=%d hydrogen=0 helium_xhigh=0 mismatch=0" % len(files))
    return 0


if __name__ == "__main__":
    sys.exit(main())
