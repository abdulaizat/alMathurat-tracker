#!/usr/bin/env python3
"""Gate: Google Antigravity CLI role files use model: inherit (G31) and exact dispatch.

Rejects pro/flash models and any non-exact display string.
--selftest also checks that a fixture with model: pro is rejected.
"""
import os, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts", "loop"))
import loop_core

ROLES = ["orchestrator", "implementer", "reviewer", "planner", "tester",
         "explore", "general-purpose", "advisor"]
ALLOWED_MODELS = {
    "Gemini Neon (Medium)", "Gemini Neon (High)", "Gemini Neon (XHigh)",
    "Gemini Helium (Medium)",
}
BAD_TOKENS = ["model: pro", "model: flash", "gemini-4-hydrogen", "hydrogen", "tiered"]


def check_agent_file(path, expected_role=None):
    with open(path, encoding="utf-8") as f:
        txt = f.read()
    low = txt.lower()
    if "model: inherit" not in low:
        return "missing 'model: inherit'"
    if "name: agy-" in low:
        return "static role file must not use 'agy-' prefix (collides with define_subagent)"
    if expected_role and ("name: " + expected_role) not in low:
        return "missing 'name: %s'" % expected_role
    for tok in BAD_TOKENS[:2]:
        if tok in low:
            return "forbidden model token: " + tok
    return None


def main():
    selftest = "--selftest" in sys.argv
    bad = []
    adir = os.path.join(ROOT, ".agents", "agents")
    for role in ROLES:
        p = os.path.join(adir, role + ".md")
        if not os.path.exists(p):
            bad.append("missing " + p); continue
        err = check_agent_file(p, expected_role=role)
        if err:
            bad.append(os.path.basename(p) + ": " + err)
    stack_md = os.path.join(adir, "STACK.md")
    stxt = open(stack_md, encoding="utf-8").read() if os.path.exists(stack_md) else ""
    if 'define_subagent(Name="agy-' not in stxt:
        bad.append("STACK.md missing define_subagent")
    if 'invoke_subagent(TypeName="agy-' not in stxt:
        bad.append("STACK.md missing invoke_subagent")
    if "Gemini 4 Neon (" in stxt:
        bad.append("STACK.md uses stale 'Gemini 4 Neon (...)' instead of exact 'Gemini Neon (...)'")
    # Stack tables for all 6 tiers must use exact display strings, never pro/flash.
    for tier in loop_core.TIERS:
        s = loop_core.stack("antigravity", tier)
        for role, info in s["roles"].items():
            if info["model"] not in ALLOWED_MODELS:
                bad.append("tier %s role %s bad model %s" % (tier, role, info["model"]))
            if info["dispatch"] != 'invoke_subagent(TypeName="agy-%s", Model="%s")' % (role.lower(), info["model"]):
                bad.append("tier %s role %s bad dispatch" % (tier, role))
    if selftest:
        fd, tmp = tempfile.mkstemp(suffix=".md")
        os.write(fd, b"---\nname: implementer\nmodel: pro\n---\n"); os.close(fd)
        if check_agent_file(tmp, expected_role="implementer") is None:
            bad.append("selftest: fixture model: pro was not rejected")
        os.remove(tmp)
        fd2, tmp2 = tempfile.mkstemp(suffix=".md")
        os.write(fd2, b"---\nname: agy-implementer\nmodel: inherit\n---\n"); os.close(fd2)
        if check_agent_file(tmp2, expected_role="implementer") is None:
            bad.append("selftest: fixture name: agy-implementer was not rejected")
        os.remove(tmp2)
    if bad:
        print("AGY-GATE FAIL"); [print("  - " + b) for b in bad]; return 1
    print("AGY-GATE PASS roles=%d tiers=%d (model:inherit, exact dispatch, no pro/flash)"
          % (len(ROLES), len(loop_core.TIERS)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
