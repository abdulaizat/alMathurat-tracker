#!/usr/bin/env python3
"""Octa harness loop engine: state, tiers, escalation, stack tables, verdicts.

CLI:
  loop_core.py init [--intent TEXT]
  loop_core.py state
  loop_core.py record --round N --tier E0 --decision D --why W --evidence P --result R --signatures S
  loop_core.py escalate --signatures S1,S2
  loop_core.py stack --cli claude|antigravity|other --tier E0..E5
  loop_core.py selftest
"""
import argparse, json, os, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
LOOP = os.path.join(ROOT, ".loop")
STATE = os.path.join(LOOP, "STATE")
DECISIONS = os.path.join(LOOP, "decisions.tsv")
TIERS = ["E0", "E1", "E2", "E3", "E4", "E5"]
R_HARD_CAP = 8
R_MAX_OTHER = 4  # point 18: the other 6 CLIs cap at R_MAX=4

# ---- Point 15: Claude Code role stack ----
CLAUDE_ROLES = ["Orchestrator", "Planner", "General-purpose", "Explore",
                "Implementer", "Tester", "Reviewer", "Advisor"]
CLAUDE_E0 = {
    "Orchestrator": ("Opus 5.5", "medium"), "Planner": ("Opus 5.5", "medium"),
    "General-purpose": ("Haiku 5.5", "xhigh"), "Explore": ("Haiku 5.5", "xhigh"),
    "Implementer": ("Opus 5.5", "medium"), "Tester": ("Haiku 5.5", "xhigh"),
    "Reviewer": ("Opus 5.5", "medium"), "Advisor": ("Opus 5.5", ""),
}
CLAUDE_STACK = {
    "E0": dict(CLAUDE_E0),
    "E1": {**CLAUDE_E0, "Planner": ("Opus 5.5", "high")},
    "E2": {**CLAUDE_E0, "Planner": ("Opus 5.5", "high"), "Implementer": ("Opus 5.5", "high")},
    "E3": {**CLAUDE_E0, "Planner": ("Opus 5.5", "high"), "Implementer": ("Opus 5.5", "xhigh")},
    "E4": {**CLAUDE_E0, "Planner": ("Opus 5.5", "xhigh"), "Implementer": ("Opus 5.5", "xhigh")},
    "E5": {**CLAUDE_E0, "Planner": ("Opus 5.5", "xhigh"), "Implementer": ("Opus 5.5", "max")},
}
CLAUDE_FRESH = {"E2": ["Implementer"], "E4": ["Implementer"]}

# ---- Point 16: Google Antigravity role stack (exact display strings, G31) ----
AGY_ROLES = CLAUDE_ROLES
NEON_M, NEON_H, NEON_X = "Gemini 4 Neon (Medium)", "Gemini 4 Neon (High)", "Gemini 4 Neon (XHigh)"
HELIUM_M = "Gemini Helium (Medium)"
AGY_E0 = {
    "Orchestrator": (NEON_M, "medium"), "Planner": (NEON_M, "medium"),
    "General-purpose": (HELIUM_M, "medium"), "Explore": (HELIUM_M, "medium"),
    "Implementer": (NEON_M, "medium"), "Tester": (HELIUM_M, "medium"),
    "Reviewer": (NEON_M, "medium"), "Advisor": (NEON_M, ""),
}
AGY_STACK = {
    "E0": dict(AGY_E0),
    "E1": {**AGY_E0, "Planner": (NEON_H, "high")},
    "E2": {**AGY_E0, "Planner": (NEON_H, "high"), "Implementer": (NEON_H, "high")},
    "E3": {**AGY_E0, "Planner": (NEON_H, "high"), "Implementer": (NEON_X, "xhigh")},
    "E4": {**AGY_E0, "Planner": (NEON_X, "xhigh"), "Implementer": (NEON_X, "xhigh")},
    "E5": {**AGY_E0, "Planner": (NEON_X, "xhigh"), "Implementer": (NEON_X, "xhigh")},
}
AGY_FRESH = {"E2": ["Implementer"], "E4": ["Implementer"]}

# ---- Point 18: other 6 CLIs (generic, R_MAX=4) ----
OTHER_STACK = {
    "E0": {"Orchestrator": ("default", "medium"), "Planner": ("default", "medium"),
           "General-purpose": ("default", "medium"), "Explore": ("default", "medium"),
           "Implementer": ("default", "medium"), "Tester": ("default", "medium"),
           "Reviewer": ("default", "medium"), "Advisor": ("default", "")},
}


def stack(cli, tier):
    tier = tier.upper()
    if cli == "claude":
        roles = CLAUDE_STACK[tier]; fresh = CLAUDE_FRESH.get(tier, [])
        return {"cli": "claude", "tier": tier, "fresh": fresh,
                "roles": {r: {"model": m, "effort": e} for r, (m, e) in roles.items()}}
    if cli == "antigravity":
        roles = AGY_STACK[tier]; fresh = AGY_FRESH.get(tier, [])
        out = {}
        for r, (m, e) in roles.items():
            out[r] = {"subagent_type": "agy-" + r.lower(), "model": m, "effort": e,
                      "dispatch": 'invoke_subagent(TypeName="agy-%s", Model="%s")' % (r.lower(), m)}
        return {"cli": "antigravity", "tier": tier, "fresh": fresh, "roles": out}
    return {"cli": cli, "tier": "E0", "fresh": [],
            "roles": {r: {"model": m, "effort": e} for r, (m, e) in OTHER_STACK["E0"].items()}}


def load_state(path=STATE):
    st = {"tier": "E0", "rounds_at_tier": 0, "total_rounds": 0,
          "last_signatures": "", "simplify_rounds_left": 1}
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            if "=" in line:
                k, v = line.strip().split("=", 1); st[k] = v
    return st


def save_state(st, path=STATE):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        for k in ["tier", "rounds_at_tier", "total_rounds", "last_signatures", "simplify_rounds_left"]:
            f.write("%s=%s\n" % (k, st.get(k, "")))


def init_loop(intent=None, loopdir=LOOP):
    os.makedirs(loopdir, exist_ok=True)
    save_state(load_state(os.path.join(loopdir, "STATE")), os.path.join(loopdir, "STATE"))
    dec = os.path.join(loopdir, "decisions.tsv")
    if not os.path.exists(dec):
        with open(dec, "w", encoding="utf-8") as f:
            f.write("round\ttier\tdecision\twhy\tevidence_path\tresult\tfinding_signatures\n")
    if intent:
        with open(os.path.join(loopdir, "INTENT.md"), "a", encoding="utf-8") as f:
            f.write(intent.rstrip() + "\n")


def record(round_n, tier, decision, why, evidence, result, sigs, decpath=DECISIONS):
    os.makedirs(os.path.dirname(decpath), exist_ok=True)
    exists = os.path.exists(decpath)
    with open(decpath, "a", encoding="utf-8") as f:
        if not exists:
            f.write("round\ttier\tdecision\twhy\tevidence_path\tresult\tfinding_signatures\n")
        f.write("%s\t%s\t%s\t%s\t%s\t%s\t%s\n" %
                (round_n, tier, decision, why, evidence, result, sigs))


def _sigs(s):
    return {x.strip() for x in s.split(",") if x.strip()}


def escalate(current_sigs, state, cap=R_HARD_CAP):
    """Return (new_state, action). action in {continue, escalate, stop}."""
    cur = _sigs(current_sigs)
    prev = _sigs(state.get("last_signatures", ""))
    repeated = bool(cur & prev)
    tier_i = TIERS.index(state["tier"])
    total = int(state["total_rounds"]) + 1
    at_tier = int(state["rounds_at_tier"]) + 1
    st = dict(state); st["total_rounds"] = total
    if total >= cap:
        st["last_signatures"] = current_sigs
        return st, "stop"
    if not repeated and at_tier <= (4 if tier_i == 0 else 2):
        st["rounds_at_tier"] = at_tier; st["last_signatures"] = current_sigs
        return st, "continue"  # progress -> same tier
    # stuck -> escalate
    if tier_i >= len(TIERS) - 1:
        st["rounds_at_tier"] = at_tier; st["last_signatures"] = current_sigs
        return st, "stop"
    st["tier"] = TIERS[tier_i + 1]; st["rounds_at_tier"] = 0
    st["last_signatures"] = current_sigs
    return st, "escalate"


def selftest():
    # Claude E0 + E5
    assert stack("claude", "E0")["roles"]["Implementer"] == {"model": "Opus 5.5", "effort": "medium"}
    assert stack("claude", "E0")["roles"]["Advisor"]["model"] == "Opus 5.5"
    assert stack("claude", "E4")["roles"]["Planner"]["effort"] == "xhigh"
    assert "Implementer" in stack("claude", "E4")["fresh"]
    assert stack("claude", "E5")["roles"]["Implementer"]["effort"] == "max"
    # Antigravity exact dispatch
    a0 = stack("antigravity", "E0")
    assert a0["roles"]["Implementer"]["model"] == "Gemini 4 Neon (Medium)"
    assert a0["roles"]["Tester"]["model"] == "Gemini Helium (Medium)"
    assert a0["roles"]["Implementer"]["dispatch"] == 'invoke_subagent(TypeName="agy-implementer", Model="Gemini 4 Neon (Medium)")'
    assert "pro" not in json.dumps(a0).lower() and "flash" not in json.dumps(a0).lower()
    # escalate logic
    st = load_state(os.path.join(tempfile.mkdtemp(), "STATE"))
    st2, act = escalate("DEFECT|a.py|AC-1", st)
    assert act == "continue" and st2["tier"] == "E0" and st2["total_rounds"] == 1
    # same signature repeats -> escalate E1
    st3, act = escalate("DEFECT|a.py|AC-1", st2)
    assert act == "escalate" and st3["tier"] == "E1"
    # hard cap
    st4 = dict(st); st4["total_rounds"] = 8
    _, act = escalate("x", st4)
    assert act == "stop"
    # point 18: other-CLI cap is 4
    st5 = dict(st); st5["total_rounds"] = 3
    _, act = escalate("new", st5, cap=R_MAX_OTHER)
    assert act == "stop"
    # record
    d = os.path.join(tempfile.mkdtemp(), "decisions.tsv")
    record(1, "E0", "FAIL", "signal", "evid.md", "retry", "DEFECT|a|AC-1", d)
    assert "DEFECT|a|AC-1" in open(d, encoding="utf-8").read()
    print("loop_core selftest OK")
    return 0


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    pi = sub.add_parser("init"); pi.add_argument("--intent")
    sub.add_parser("state")
    pr = sub.add_parser("record")
    for a in ["round", "tier", "decision", "why", "evidence", "result", "signatures"]:
        pr.add_argument("--" + a, required=True)
    pe = sub.add_parser("escalate"); pe.add_argument("--signatures", required=True)
    pe.add_argument("--cap", type=int, default=R_HARD_CAP)
    ps = sub.add_parser("stack"); ps.add_argument("--cli", required=True); ps.add_argument("--tier", required=True)
    sub.add_parser("selftest")
    a = p.parse_args()
    if a.cmd == "init":
        init_loop(a.intent); print(json.dumps(load_state())); return 0
    if a.cmd == "state":
        print(json.dumps(load_state())); return 0
    if a.cmd == "record":
        record(a.round, a.tier, a.decision, a.why, a.evidence, a.result, a.signatures); return 0
    if a.cmd == "escalate":
        st, act = escalate(a.signatures, load_state(), cap=a.cap); save_state(st)
        print(json.dumps({"action": act, "state": st})); return 0
    if a.cmd == "stack":
        print(json.dumps(stack(a.cli, a.tier))); return 0
    if a.cmd == "selftest":
        return selftest()


if __name__ == "__main__":
    sys.exit(main())
