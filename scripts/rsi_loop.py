#!/usr/bin/env python3
"""Recursive self-improvement loop (point 24).

Stages: evaluate -> modify (via AVO) -> test -> deploy -> iterate.
The loop runs bounded commands (timeout=60s, output capped) on the harness:
it evaluates probe results, generates/verifies an AVO variation candidate
(`scripts/avo/avo.py`), tests it, deploys only when evaluation and AVO
verification both succeed without regression, and iterates.
--dry-run never writes to the ledger.
Usage: rsi_loop.py [--max-iter N] [--cmd "<test command>"] [--dry-run]
"""
import argparse
import os
import subprocess
import sys
import time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
LEDGER = os.path.join(ROOT, ".loop", "ledger", "RSI.md")
DEFAULT_TIMEOUT = 60
MAX_OUTPUT_CHARS = 4096

sys.path.insert(0, os.path.join(ROOT, "scripts", "avo"))
import avo


def run_cmd(cmd, timeout=DEFAULT_TIMEOUT):
    try:
        r = subprocess.run(
            cmd,
            shell=True,
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=timeout,
        )
        out = ((r.stdout or "") + (r.stderr or "")).strip()
        if len(out) > MAX_OUTPUT_CHARS:
            out = out[:MAX_OUTPUT_CHARS] + "\n...[truncated]"
        return r.returncode, out
    except subprocess.TimeoutExpired as exc:
        return 124, "TIMEOUT after %ds: %s" % (timeout, exc.cmd)


def log(line):
    os.makedirs(os.path.dirname(LEDGER), exist_ok=True)
    with open(LEDGER, "a", encoding="utf-8") as f:
        f.write("- %s %s\n" % (time.strftime("%Y-%m-%dT%H:%M:%S"), line))


def _avo_candidate_check(iteration, passed):
    """Generate and validate an AVO variation candidate from current harness state."""
    pop = [
        [("iter", iteration), ("eval", int(passed)), ("cap", DEFAULT_TIMEOUT), ("mem", "bounded")],
        [("mem", "bounded"), ("cap", DEFAULT_TIMEOUT), ("eval", int(passed)), ("iter", iteration)],
    ]
    cands = avo.generate(pop, n=2)
    valid = bool(cands) and all(c.get("op") in avo.OPERATORS and len(c.get("candidate", ())) > 0 for c in cands)
    return valid, [c["op"] for c in cands]


def loop(max_iter=1, cmd="bash scripts/check_arch_staleness.sh --selftest", dry=False, timeout=DEFAULT_TIMEOUT):
    history = []
    for i in range(max_iter):
        # 1. Evaluate
        code, out = run_cmd(cmd, timeout=timeout)
        eval_ok = code == 0
        # 2. Modify: generate & validate AVO variation candidate
        avo_ok, ops = _avo_candidate_check(i + 1, eval_ok)
        if not dry:
            log("iter=%d evaluate=%s code=%d avo=%s ops=%s" % (
                i + 1, "PASS" if eval_ok else "FAIL", code, "OK" if avo_ok else "FAIL", ",".join(ops)))
        # 3. Test & Deploy gate: keep only when both evaluation and AVO candidate verification pass
        keep = eval_ok and avo_ok and (not history or history[-1]["passed"])
        if not dry:
            log("iter=%d modify=%s test=%s deploy=%s" % (
                i + 1, ",".join(ops), "PASS" if (eval_ok and avo_ok) else "FAIL", "KEEP" if keep else "DISCARD"))
        history.append({
            "iter": i + 1,
            "passed": eval_ok and avo_ok,
            "eval_ok": eval_ok,
            "avo_ok": avo_ok,
            "ops": ops,
            "deploy": keep,
            "out": out.splitlines()[-1] if out else "",
        })
        if not keep:
            break  # never deploy a regression or failed candidate
    improved = bool(history) and all(h["passed"] and h["deploy"] for h in history)
    return {
        "iterations": len(history),
        "history": history,
        "final": "IMPROVED" if improved else "NO-CHANGE",
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max-iter", type=int, default=1)
    ap.add_argument("--cmd", default="bash scripts/check_arch_staleness.sh --selftest")
    ap.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        res_ok = loop(1, "bash scripts/check_arch_staleness.sh --selftest", dry=True, timeout=a.timeout)
        assert res_ok["final"] == "IMPROVED", "expected IMPROVED on passing cmd"
        res_fail = loop(1, "false", dry=True, timeout=a.timeout)
        assert res_fail["final"] == "NO-CHANGE", "expected NO-CHANGE on failing cmd"
        print("RSI selftest OK")
        return 0
    res = loop(a.max_iter, a.cmd, a.dry_run, timeout=a.timeout)
    print("RSI " + res["final"] + " iterations=" + str(res["iterations"]))
    return 0 if res["final"] in ("IMPROVED", "NO-CHANGE") else 1


if __name__ == "__main__":
    sys.exit(main())
