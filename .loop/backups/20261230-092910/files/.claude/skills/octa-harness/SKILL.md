---
name: octa-harness
description: Mandatory 28-point harness workflow for Sync Octa CLI agents (loop, context refresh, guardrails, evidence).
---
# Octa Harness Skill (28 points)

Use this skill at the start and end of every session.

## Start (pre-session)
1. Run `scripts/check_arch_staleness.sh --phase pre` to refresh context from the previous
   session and index new/changed files.
2. Read `.loop/INTENT.md` (verbatim user intent) and the canonical handoff.
3. Write `.loop/ledger/PLAN.md` and `.loop/ledger/TASKLIST.md` with a unique ID and timestamp.

## Loop (mandatory)
Orchestrator -> Implementer -> Tester -> Reviewer. On FAIL, the Orchestrator reruns each
finding, drops non-reproducibles, writes CORRECTION, and returns it to the implementer.
Repeat until VERDICT: PASS. Escalate tiers E0..E5 per docs/harness/LOOP.md.

## Guardrails
- Backup before risky edits: `scripts/backup_ledger.sh`; restore: `scripts/restore_from_ledger.sh`.
- Keep handoffs to the 8 canonical fields; validate with `scripts/check_handoff.py`.
- Parallel agents use `.loop/mailbox/` via `scripts/mailbox.py`.
- Anti-overthinking, circuit breaker, evidence-based completion: see CLAUDE.md.

## End (post-session)
1. Run `scripts/check_arch_staleness.sh --phase post` (mirrors CLAUDE/AGENTS/GEMINI, updates ledgers).
2. Record lessons: `python3 scripts/self_improve.py record`.
3. Commit + push: `scripts/auto_commit_push.sh`.

## Grounding docs
docs/harness/REQUIREMENTS.md, DESIGNS.md, PROOFS_OF_CONCEPT.md, HARNESS_PLAN_28.md,
EINSTEIN_SCIENTIFIC_WORKFLOW.md, AVO.md.
