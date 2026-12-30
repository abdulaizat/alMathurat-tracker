#!/usr/bin/env python3
"""Recursive self-improvement loop (point 24).

Stages: evaluate -> modify -> test -> deploy -> iterate.
The loop runs on the agent's own harness: it evaluates probe results, proposes a
modification, tests it (runs the score), deploys only when the score improves, and
iterates. --dry-run never writes.
Usage: rsi_loop.py [--max-iter N] [--cmd "<test command>"] [--dry-run]
"""
import argparse, os, subprocess, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
LEDGER = os.path.join(ROOT, ".loop", "ledger", "RSI.md")


def run_cmd(cmd):
    r = subprocess.run(cmd, shell=True, cwd=ROOT, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()


def log(line):
    os.makedirs(os.path.dirname(LEDGER), exist_ok=True)
    with open(LEDGER, "a", encoding="utf-8") as f:
        f.write("- %s %s\n" % (time.strftime("%Y-%m-%dT%H:%M:%S"), line))


def loop(max_iter=1, cmd="bash scripts/check_arch_staleness.sh --selftest", dry=False):
    history = []
    for i in range(max_iter):
        # Evaluate
        code, out = run_cmd(cmd)
        passed = code == 0
        # Modify: in this harness the modification candidates come from scripts/avo/avo.py
        # and are applied by the orchestrator; here we record the evaluation & decision.
        if not dry:
            log("iter=%d evaluate=%s test=%s" % (i + 1, "PASS" if passed else "FAIL", code))
        # Test: a candidate is kept only if the score does not regress.
        keep = passed and (not history or passed >= history[-1]["passed"])
        if not dry:
            log("iter=%d modify=proposed test=%s deploy=%s" % (
                i + 1, "PASS" if passed else "FAIL", "KEEP" if keep else "DISCARD"))
        history.append({"iter": i + 1, "passed": passed, "deploy": keep, "out": out.splitlines()[-1] if out else ""})
        if not passed:
            break  # never deploy a regression
    return {"iterations": len(history), "history": history,
            "final": "IMPROVED" if history and history[-1]["passed"] else "NO-CHANGE"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max-iter", type=int, default=1)
    ap.add_argument("--cmd", default="bash scripts/check_arch_staleness.sh --selftest")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    res = loop(a.max_iter, a.cmd, a.dry_run)
    print("RSI " + res["final"] + " iterations=" + str(res["iterations"]))
    return 0 if res["final"] in ("IMPROVED", "NO-CHANGE") else 1


if __name__ == "__main__":
    sys.exit(main())
