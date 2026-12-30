#!/usr/bin/env python3
"""Gate: all 8 Sync Octa CLI agents are wired with config + harness skill."""
import os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CLIS = {
    "claude code": ".claude",
    "codex cli": ".codex",
    "google antigravity cli": ".agents",
    "kimi code cli": ".kimi",
    "grok build cli": ".grok",
    "opencode cli v2": ".opencode",
    "freebuff cli": ".freebuff",
    "command code cli": ".commandcode",
}
RULES = ["CLAUDE.md", "AGENTS.md", "GEMINI.md"]


def main():
    ok, bad = 0, []
    for name, d in CLIS.items():
        skill = os.path.join(ROOT, d, "skills", "octa-harness", "SKILL.md")
        if not os.path.exists(skill):
            bad.append(name + ": missing skill " + skill); continue
        txt = open(skill, encoding="utf-8").read()
        if "28" not in txt or "check_arch_staleness" not in txt:
            bad.append(name + ": skill missing harness rules"); continue
        ok += 1
    for r in RULES:
        if not os.path.exists(os.path.join(ROOT, r)):
            bad.append("missing " + r)
    # The 8 role agents exist for claude and antigravity.
    for d, prefix in [(".claude/agents", ""), (".agents/agents", "agy-")]:
        for role in ["orchestrator", "implementer", "reviewer", "planner", "tester", "explorer", "general-purpose", "advisor"]:
            p = os.path.join(ROOT, d, role + ".md")
            if not os.path.exists(p):
                bad.append("missing role " + p)
            elif prefix and ("name: agy-" + role) not in open(p, encoding="utf-8").read():
                bad.append("wrong name in " + p)
    if bad:
        print("OCTA-CLI-GATE FAIL"); [print("  - " + b) for b in bad]; return 1
    print("OCTA-CLI-GATE PASS clis=%d/8 rules=%d" % (ok, len(RULES)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
