# Loop Tree

## Claude Code (point 15) and Google Antigravity (point 16) — tiered escalation E0–E5

Orchestrator (main session) → 0a INTENT capture → 1 Explore → 2 Planner →
LOOP (r = 1..8, hard cap):
- 3 Implementer (+ advisor on A1–A5) → commit ROUND_SHA → RESPONSE.md
- 4 Tester → EVIDENCE rows + trace_check.py
- 5 Reviewer (worktree, proof-gated) → VERDICT: PASS | FAIL | NEEDS_HUMAN
- FAIL → 6 Orchestrator reruns findings, computes signatures (class+file+AC)
  - no repeat → same tier, same implementer
  - repeat/STUCK → tier += 1:
    - E1 Planner high (attack-the-premise)
    - E2 fresh Implementer high
    - E3 Implementer xhigh
    - E4 Planner xhigh FULL REPLAN → fresh Implementer xhigh
    - E5 Implementer max (claude) / xhigh (antigravity), ONE round
  - E5 FAIL or cap → stop, report to human
- PASS → 7 Report, reset tier E0

### E0 default stacks

Claude (point 15): Orchestrator Opus 5.5 medium; Planner Opus 5.5 medium;
General-purpose Haiku 5.5 xhigh; Explore Haiku 5.5 xhigh; Implementer Opus 5.5 medium;
Tester Haiku 5.5 xhigh; Reviewer Opus 5.5 medium; Advisor Opus 5.5.

Antigravity (point 16): Orchestrator Gemini 4 Neon medium; Planner Gemini 4 Neon medium;
General-purpose Gemini Helium medium; Explore Gemini Helium medium; Implementer Gemini 4 Neon
medium; Tester Gemini Helium medium; Reviewer Gemini 4 Neon medium; Advisor Gemini 4 Neon.

Antigravity dispatch (G31): `.agents/agents/*.md` use `model: inherit`. Roles are registered
per session with `define_subagent(Name="agy-<role>")` and invoked with
`invoke_subagent(TypeName="agy-<role>", Model="<exact display>")`. Never `pro`/`flash`.

## Other 6 CLIs (point 18) — R_MAX = 4

0 Orchestrator (INTENT.md verbatim, decisions.tsv) → 1 Explore → 2 Planner (SPEC with
SCOPE-IN/OUT traced to INTENT, AC-n, Sn, FORMAL checks, OPEN-QUESTIONS) → LOOP r=1..4:
3 Implementer → ROUND_SHA + RESPONSE.md; 4 Tester → EVIDENCE + trace_check.py;
5 Reviewer → PASS | FAIL | NEEDS_HUMAN. FAIL → rerun findings → CORRECTION → same
implementer. Same finding 2 rounds → resume Planner (attack-the-premise). SIMPLIFY fails
at most once. r=R_MAX without PASS → report to human.
