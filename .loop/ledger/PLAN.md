# Master Implementation Plan Ledger

- ID: PLAN-20261230-012800
- Date/time: 2026-12-30T01:28:00Z
- Scope: Remediate all audited defects in the 28-point Sync Octa CLI harness (Antigravity G31/Model enum + role naming, script logic bugs, 5 AI agent weakness vectors, and i5-8350U 5.8Gi RAM optimization).
- Spec: `.loop/SPEC.md` (AC-1 through AC-8)

## Steps
1. **S1 (AC-1, AC-2)**: Fix Antigravity CLI Model enum strings (`Gemini Neon (Medium|High|XHigh)`, `Gemini Helium (Medium)`), fix `STACK.md` E1 planner typo, remove `agy-` prefix collision from static `.agents/agents/*.md` frontmatter (`model: inherit`), and align `gate_antigravity_agents.py`, `gate_octa_cli_agents.py`, `score_octa_harness.sh`, and `loop_core.py`.
2. **S2 (AC-3)**: Add `scripts/verify_agy_transcript.py` for live `transcript.jsonl` verification (0 Hydrogen, 0 accidental Helium-xhigh, exact allowed model IDs) with `--selftest`.
3. **S3 (AC-4, AC-5, AC-7)**: Fix script logic bugs (`einstein_workflow.py`, `restore_from_ledger.sh`, `auto_commit_push.sh`, `mailbox.py`, `rsi_loop.py` with AVO + bounded timeout/truncation) and optimize `check_arch_staleness.sh` & `backup_ledger.sh` for i5-8350U 5.8Gi RAM (`<1s` execution, heavy-dir exclusions, `trap` cleanup, fixed-string matching).
4. **S4 (AC-1, AC-6, AC-7)**: Update `docs/harness/{REQUIREMENTS,DESIGNS,PROOFS_OF_CONCEPT,HARNESS_PLAN_28,LOOP}.md` with exact Model enums, all 5 AI Agent Weakness Vectors, `avo/avo.py` typo fix, and max 1–2 concurrent subagents rule.
5. **S5 (AC-8)**: Run full verification suite (`score_octa_harness.sh` 28/28, `verify_octa_harness.sh` PASS, formal `loop_core.py selftest`, transcript check, timing check) and hand off to Reviewer.

## Goal
Achieve 100% defect-free 28/28 Sync Octa CLI harness compliance, exact Antigravity CLI model+effort dispatch with live transcript verification, full coverage of all 5 AI agent weakness vectors, and sub-second low-RAM execution on i5-8350U (4c/8t, 5.8Gi RAM, 3.0Gi swap).

## Constraints
- Never bypass or weaken any of the 28 probes in `scripts/score_octa_harness.sh`.
- Keep `CLAUDE.md`, `AGENTS.md`, `GEMINI.md` strictly `<200` lines and 3-way mirrored.
- Hardware cap: Intel i5-8350U (4c/8t), 5.8Gi RAM, 3.0Gi swap — max 1–2 concurrent subagents, bounded timeouts, no per-file subprocess storms.
- Smallest coherent changes only; no unrelated refactors.

## Verified facts
- `scripts/loop/loop_core.py` currently uses invalid `"Gemini 4 Neon (Medium|High|XHigh)"` strings instead of exact Antigravity `invoke_subagent` enum strings `"Gemini Neon (Medium|High|XHigh)"`.
- `.agents/agents/*.md` currently use `name: agy-<role>` which collides with `define_subagent(Name="agy-<role>")` (`"already exists"`).
- `scripts/gate_octa_cli_agents.py` currently asserts `name: agy-<role>` and must be updated alongside `.agents/agents/*.md` and `scripts/gate_antigravity_agents.py`.
- `scripts/score_octa_harness.sh` P13 checks `.claude/agents/explorer.md` and P16 checks `loop_core.py` Antigravity model strings.
- Confirmed script bugs in `einstein_workflow.py`, `restore_from_ledger.sh`, `auto_commit_push.sh`, `mailbox.py`, `check_arch_staleness.sh`, and `rsi_loop.py`.
- `docs/harness/DESIGNS.md` contains `ave/avo.py` typo and grounding docs lack explicit 5 AI Agent Weakness Vectors coverage.

## Rejected hypotheses and decisive evidence
- Hypothesis: "Leaving `name: agy-<role>` in static `.agents/agents/*.md` is harmless." Rejected because Antigravity CLI rejects `define_subagent(Name="agy-<role>")` with `"already exists"` when a static agent already claims that name.
- Hypothesis: "`Gemini 4 Neon (Medium)` is a valid Antigravity `invoke_subagent` Model enum." Rejected because Antigravity CLI `invoke_subagent` requires `"Gemini Neon (Medium|High|XHigh)"` or `"Gemini Helium (Medium)"`.

## Current repository state
- Branch: active workspace `/home/aizat/projects/alMathurat_tracker`, Loop state `tier=E0, rounds_at_tier=0, total_rounds=0`.
- `.loop/INTENT.md`, `.loop/SPEC.md`, `.loop/PHASE_GATE.md`, `.loop/ledger/PLAN.md`, `.loop/ledger/TASKLIST.md` are prepared for E0 implementation.

## Modified files
- `.loop/SPEC.md`
- `.loop/PHASE_GATE.md`
- `.loop/ledger/PLAN.md`
- `.loop/ledger/TASKLIST.md`

## Exact failing command and output
- Planning phase completed; no implementation failures yet. Pre-existing audited defects: `scripts/einstein_workflow.py phases` stops after phase 1; `scripts/loop/loop_core.py stack --cli antigravity --tier E0` emits invalid `"Gemini 4 Neon (Medium)"`.

## Next discriminating test
- After S1–S5 implementation, run `bash scripts/verify_octa_harness.sh && python3 scripts/verify_agy_transcript.py --selftest && python3 scripts/einstein_workflow.py phases | wc -l`.
