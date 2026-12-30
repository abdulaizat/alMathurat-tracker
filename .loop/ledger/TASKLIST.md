# Mandatory Step Task List

- ID: TASKLIST-20261230-012800
- Date/time: 2026-12-30T01:28:00Z
- Source: `.loop/SPEC.md` & `docs/harness/TASKLIST.md` (T1..T28)
- Status: completed (Round 1 implemented & verified; ready for Tester & Reviewer)

## Tasks
- [x] **S1 (AC-1, AC-2)**: Fix Antigravity Model enum strings (`Gemini Neon (Medium|High|XHigh)`, `Gemini Helium (Medium)`), fix `STACK.md` E1 planner mapping, remove `agy-` prefix from static `.agents/agents/*.md` (`model: inherit`), align `explore` naming, and update `loop_core.py`, `gate_antigravity_agents.py`, `gate_octa_cli_agents.py`, `score_octa_harness.sh`.
- [x] **S2 (AC-3)**: Create `scripts/verify_agy_transcript.py` (`--selftest` + live `transcript.jsonl` check for 0 Hydrogen, 0 Helium-xhigh, exact allowed model IDs).
- [x] **S3 (AC-4, AC-5, AC-7)**: Fix `einstein_workflow.py`, `restore_from_ledger.sh`, `auto_commit_push.sh`, `mailbox.py`, `rsi_loop.py` (AVO + `timeout=60` + output cap + honest `IMPROVED`), and optimize `check_arch_staleness.sh` + `backup_ledger.sh` (heavy-dir exclusions, batch hashing `<1s`, `grep -F`/tab match, `trap` cleanup).
- [x] **S4 (AC-1, AC-6, AC-7)**: Update `docs/harness/{REQUIREMENTS,DESIGNS,PROOFS_OF_CONCEPT,HARNESS_PLAN_28,LOOP}.md` with exact Model enums, all 5 AI Agent Weakness Vectors, `avo/avo.py` typo fix, and max 1–2 concurrent subagents rule.
- [x] **S5 (AC-8)**: Run full test & verification commands from `.loop/SPEC.md` and confirm `SCORE 28/28`, `VERIFY PASS failures=0`, and `<1s` staleness check (`pre=0.15s`, `post=0.16s`).

## Goal
Execute S1–S5 cleanly in minimal coherent edits and verify every AC (AC-1..AC-8) with recorded command evidence.

## Constraints
- Implementer edits only files listed in `.loop/SPEC.md` STEPS and ends with one coherent commit.
- Resource cap: i5-8350U (4c/8t, 5.8Gi RAM, 3.0Gi swap) — no subprocess storms, no unbounded timeouts.

## Verified facts
- `.loop/SPEC.md` defines AC-1 through AC-8 with deterministic test commands.
- `.loop/PHASE_GATE.md` and `.loop/ledger/{PLAN,TASKLIST}.md` satisfy `check_phase_gate.py` and `check_handoff.py`.

## Rejected hypotheses and decisive evidence
- None beyond `.loop/ledger/PLAN.md` (static `agy-` prefix collision and `"Gemini 4 Neon"` enum mismatch).

## Current repository state
- Round 1 implementation complete (S1–S5) and locally verified (`SCORE 28/28`, `VERIFY PASS failures=0`, `pre=0.15s`, `post=0.16s`). Evidence in `.loop/out/r1_verify.log`.

## Modified files
- `scripts/loop/loop_core.py`
- `scripts/gate_antigravity_agents.py`
- `scripts/gate_octa_cli_agents.py`
- `scripts/score_octa_harness.sh`
- `scripts/verify_agy_transcript.py`
- `scripts/einstein_workflow.py`
- `scripts/restore_from_ledger.sh`
- `scripts/auto_commit_push.sh`
- `scripts/mailbox.py`
- `scripts/rsi_loop.py`
- `scripts/check_arch_staleness.sh`
- `scripts/backup_ledger.sh`
- `.agents/agents/STACK.md`, `.agents/agents/*.md` (`explorer.md` -> `explore.md`)
- `docs/harness/{REQUIREMENTS,DESIGNS,PROOFS_OF_CONCEPT,HARNESS_PLAN_28,LOOP}.md`
- `.loop/ledger/TASKLIST.md`

## Exact failing command and output
- None (all SPEC test commands passed; see `.loop/out/r1_verify.log`).

## Next discriminating test
- Tester & Reviewer independent worktree verification against `ROUND_SHA`.
