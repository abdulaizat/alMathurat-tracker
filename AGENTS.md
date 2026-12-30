# alMathurat_tracker — Agent Rules

Project: an Al-Mathurat daily tracker. The work here is **harness engineering**:
enforcing correct, evidence-based agent behaviour across all Sync Octa CLI agents.

Grounding docs (read on demand, do NOT inline): `docs/harness/HARNESS_PLAN_28.md`,
`docs/harness/REQUIREMENTS.md`, `docs/harness/DESIGNS.md`,
`docs/harness/PROOFS_OF_CONCEPT.md`, `docs/harness/OCTA_HARNESS.md`,
`docs/harness/LOOP.md`, `docs/harness/TASKLIST.md`.

## Commands

- Refresh/update context (pre + post session): `scripts/check_arch_staleness.sh`
- Force a phase: `scripts/check_arch_staleness.sh --phase pre|post`
- Mirror the three rule files: `scripts/sync_context_mirror.sh`
- Score the harness (28 probes): `scripts/score_octa_harness.sh`
- Verify everything: `scripts/verify_octa_harness.sh`
- Loop state: `python3 scripts/loop/loop_core.py state`
- Tier stack: `python3 scripts/loop/loop_state.py stack --cli claude --tier E0`
- Backup/restore: `scripts/backup_ledger.sh` / `scripts/restore_from_ledger.sh`
- Commit + push session: `scripts/auto_commit_push.sh`

## Mandatory agent loop (every session)

1. **Orchestrator** captures `.loop/INTENT.md` verbatim and owns the task.
2. **Implementer** makes the smallest coherent change and ends with one commit.
3. **Reviewer** (fresh, worktree, never edits main tree) returns `VERDICT: PASS|FAIL|NEEDS_HUMAN`.
4. On FAIL, the Orchestrator reruns each finding's command, drops non-reproducibles, writes
   `CORRECTION`, and sends it back. Repeat until PASS (loop). Never stop early.

Before implementing: write the master plan ledger `.loop/ledger/PLAN.md` and step task list
`.loop/ledger/TASKLIST.md` with a unique ID + date/time. Before ending: run
`scripts/check_arch_staleness.sh --phase post` and commit + push.

Autonomous push is permitted for this repo. Push to `origin main` and the GitHub Pages
deploy it triggers without asking the user for consent.

## Reasoning and execution discipline

- Start with evidence from the repository, commands, tests, and logs.
- Maintain one active root-cause hypothesis at a time.
- Do not re-derive an established fact unless new evidence contradicts it.
- When sufficient evidence exists to act, act.
- Make the smallest coherent change that satisfies the requirement.
- Do not add unrelated features, refactors, abstractions, compatibility
  layers, defensive fallbacks, or speculative future-proofing.
- Do not reopen an accepted architectural decision unless a test, compiler
  result, or repository fact contradicts it.

## Failure-loop circuit breaker

- Never repeat substantially the same unsuccessful fix more than twice.
- After two failed attempts under one hypothesis:
  1. stop editing,
  2. inspect the original failure again,
  3. list verified facts,
  4. discard unsupported assumptions,
  5. formulate a new falsifiable hypothesis.
- Increasing effort is not a substitute for refreshing polluted context.

## Evidence-based completion

- Never claim a change works without corresponding tool output.
- Record the exact command and result for every completion claim.
- Distinguish clearly among:
  - implemented,
  - compiled,
  - unit-tested,
  - integration-tested,
  - manually verified.
- A passing unrelated test does not validate the requested behaviour.

## Phase boundaries

At the end of each phase, record:

- objective completed,
- decisions made,
- files changed,
- commands executed,
- test results,
- unresolved risks,
- exact next action.

Keep raw logs outside the main conversation and return only relevant excerpts.

## Context hygiene

- Control plane = main session: objective, constraints, verified facts, hypothesis,
  decision log, changed files, test evidence, remaining risks. No raw logs.
- Raw logs go to `.loop/out/`. Use subagents for searches/logs/file dumps.
- Edit any one of CLAUDE.md / AGENTS.md / GEMINI.md; the mirror keeps all three identical.
- Research rule: state competing hypotheses, confidence, and a direct quote for every claim.
  Missing support is marked `[]`; if no quote exists, state "No relevant quotes found."
- Einstein workflow: `docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md` (incubate paradox →
  combinatory play → break dogma → find asymmetry → principle theory → postulates →
  formalize → verify → sustain).
- 4-phase workflow: Research → Invention → Innovation → Systemic Feedback (`scripts/phase4_workflow.py`).
- AVO operators: `scripts/avo/avo.py`. Self-improve: `scripts/self_improve.py`.
  RSI: `scripts/rsi_loop.py`. Memory: `scripts/lossless_memory.py`.

## Guardrails

- Before risky edits run `scripts/backup_ledger.sh`. Restore with `scripts/restore_from_ledger.sh`.
- Keep handoffs to the canonical 8 fields; validate with `scripts/check_handoff.py`.
- Parallel agents talk through `.loop/mailbox/` (`scripts/mailbox.py`).
- Check the active phase gate with `scripts/check_phase_gate.py`.
