# SPEC — Sync Octa CLI 28-Point Harness Remediation & Resource Optimization

## SCOPE-IN
Traced to `.loop/INTENT.md`:
- **Point 16 / G31 Antigravity CLI Model+Effort Dispatch & Role Naming** — `"Point 16: Google Antigravity CLI effort-scoped stack E0-E5 (Gemini 4 Neon / Gemini Helium), G31 bug fix (static .agents/agents/*.md use model: inherit; session registration via define_subagent(Name=\"agy-<role>\") + exact invoke_subagent(Model=\"Gemini Neon (Medium|High|XHigh)\" | \"Gemini Helium (Medium)\"); live transcript.jsonl verification proving 0 Hydrogen, 0 accidental Helium-xhigh, 0 parent-lock mismatches)."`
- **Zero-Defect Script Logic (End-to-End Functional Wiring)** — `"work (wire 28 points fully functional) 100% correctly end to end (zero miss, zero bug, zero flaw and zero defect)"`
- **5 AI Agent Weakness Vectors & Grounding Docs (Point 17 + Mandate)** — `"Point 17: Centralized mandatory grounding docs (PROOFS_OF_CONCEPT.md, REQUIREMENTS.md, DESIGNS.md) updated with every change"` and `"plus addressing all 5 AI agent weakness vectors (Cognitive Limits, Semantic Failure, Security/Supply Chain, Integration Fragility, Human Friction)"`
- **Laptop Resource Optimization (i5-8350U 4c/8t, 5.8Gi RAM, 3.0Gi swap)** — `"Please be extra careful of OOM, slow processing, stale and hang due to a limited resource as follow: robustly optimize according to this Laptop architecture: ... Intel(R) Core(TM) i5-8350U ... Mem: 5.8Gi ... Swap: 3.0Gi"`

## SCOPE-OUT
- Application business logic for the Al-Mathurat daily tracker UI/features outside harness engineering (`AGENTS.md`: `"The work here is harness engineering"`).
- Modifying Claude Code CLI stack models (`Opus 5.5` / `Haiku 5.5`) or breaking existing Points 1–15, 18–28 passing behavior.
- Adding speculative abstractions, background daemons, or heavy external Python/Node dependencies (forbidden by `AGENTS.md` and 5.8Gi RAM constraint).

## ACCEPTANCE CRITERIA
- AC-1: Antigravity CLI exact `invoke_subagent` Model enum strings (`"Gemini Neon (Medium)"`, `"Gemini Neon (High)"`, `"Gemini Neon (XHigh)"`, `"Gemini Helium (Medium)"`) replace `"Gemini 4 Neon (Medium|High|XHigh)"` in `scripts/loop/loop_core.py`, `scripts/gate_antigravity_agents.py`, `scripts/score_octa_harness.sh`, `.agents/agents/STACK.md` (also fixing E1 planner mapping: `agy-planner E0` under Medium, `agy-planner E1` under High), and grounding/loop docs (`docs/harness/LOOP.md`, `docs/harness/REQUIREMENTS.md`, `docs/harness/DESIGNS.md`, `docs/harness/PROOFS_OF_CONCEPT.md`, `docs/harness/HARNESS_PLAN_28.md`).
- AC-2: Static `.agents/agents/*.md` role files use unprefixed `name: <role>` (no `agy-` prefix collision with `define_subagent(Name="agy-<role>")`) and `model: inherit` (never `pro`/`flash`); `explore` role naming is aligned consistently across `.agents/agents/`, `scripts/gate_octa_cli_agents.py`, and `scripts/gate_antigravity_agents.py`, and both gate scripts pass (including `--selftest`).
- AC-3: `scripts/verify_agy_transcript.py` exists, passes `--selftest`, and scans Antigravity `transcript.jsonl` files to verify 0 Hydrogen, 0 accidental Helium-xhigh, and exact allowed model IDs (`gemini-helium-medium`, `gemini-4-neon-medium`, `gemini-4-neon-high`, `gemini-4-neon-xhigh`).
- AC-4: Script logic bugs are fixed and verified: `scripts/einstein_workflow.py phases` prints all 9 phases; `scripts/restore_from_ledger.sh --id <id> --file <missing>` exits non-zero; `scripts/auto_commit_push.sh` exits non-zero on real push failure unless `--allow-offline` is explicitly passed; `scripts/mailbox.py` uses `with open(...)` and handles concurrent `FileNotFoundError` cleanly; `scripts/check_arch_staleness.sh` uses fixed-string tab-delimited matching and cleans up `mktemp` files via `trap ... EXIT`.
- AC-5: `scripts/rsi_loop.py` wires real evaluation + AVO candidate/mutation check (`scripts/avo/avo.py`), enforces bounded `subprocess.run(..., timeout=60)` with output truncation caps, and reports `IMPROVED` only when evaluation and verification succeed.
- AC-6: All 5 AI Agent Weakness Vectors (Cognitive Limits & Execution Thrashing, Semantic Failure & Architectural Decay, Security/Privacy/Supply Chain Threats, Integration Fragility/Context Drift/Multi-Agent Chaos, Increased Friction for Human Developers) are explicitly documented in `docs/harness/REQUIREMENTS.md`, `docs/harness/DESIGNS.md`, `docs/harness/PROOFS_OF_CONCEPT.md`, and `docs/harness/HARNESS_PLAN_28.md`; `ave/avo.py` typo in `docs/harness/DESIGNS.md` is fixed to `avo/avo.py`; `scripts/harness_grounding.py` passes.
- AC-7: Resource optimization for i5-8350U (4c/8t, 5.8Gi RAM, 3.0Gi swap): `scripts/check_arch_staleness.sh` and `scripts/backup_ledger.sh` exclude heavy directories (`node_modules`, `.venv`, `venv`, `build`, `dist`, `__pycache__`, `.next`, `.cache`, `target`) and eliminate per-file subprocess storms so pre/post session runs in `<1s` with minimal RAM; resource-bounded concurrency rule (max 1–2 concurrent subagents) is documented in `docs/harness/DESIGNS.md` and `docs/harness/LOOP.md`.
- AC-8: Full end-to-end verification passes: `bash scripts/score_octa_harness.sh` outputs `SCORE 28/28` (exit 0), `bash scripts/verify_octa_harness.sh` outputs `VERIFY PASS failures=0` (exit 0), `python3 scripts/loop/loop_core.py selftest` passes, and `CLAUDE.md`/`AGENTS.md`/`GEMINI.md` remain `<200` lines and 3-way identical after `bash scripts/sync_context_mirror.sh`.

## STEPS
- S1 (AC-1, AC-2): Update Antigravity model enum strings to `"Gemini Neon (Medium|High|XHigh)"` and `"Gemini Helium (Medium)"`, fix `STACK.md` E1 planner mapping, remove `agy-` prefix from static `.agents/agents/*.md` frontmatter while keeping `model: inherit` and aligning `explore` naming, and update `gate_antigravity_agents.py`, `gate_octa_cli_agents.py`, `score_octa_harness.sh`, and `loop_core.py`. files: `scripts/loop/loop_core.py`, `scripts/gate_antigravity_agents.py`, `scripts/gate_octa_cli_agents.py`, `scripts/score_octa_harness.sh`, `.agents/agents/STACK.md`, `.agents/agents/*.md`
- S2 (AC-3): Implement `scripts/verify_agy_transcript.py` with `--selftest` and live `transcript.jsonl` verification for 0 Hydrogen, 0 accidental Helium-xhigh, and exact allowed model IDs. files: `scripts/verify_agy_transcript.py`
- S3 (AC-4, AC-5, AC-7): Fix script logic bugs in `einstein_workflow.py`, `restore_from_ledger.sh`, `auto_commit_push.sh`, `mailbox.py`, `rsi_loop.py` (wire AVO + bounded `timeout=60` + output truncation + honest `IMPROVED` gating), and optimize `check_arch_staleness.sh` + `backup_ledger.sh` (heavy-dir exclusions, batch hashing / no per-file subprocess storm, `grep -F`/fixed-string tab matching, `trap` cleanup). files: `scripts/einstein_workflow.py`, `scripts/restore_from_ledger.sh`, `scripts/auto_commit_push.sh`, `scripts/mailbox.py`, `scripts/rsi_loop.py`, `scripts/check_arch_staleness.sh`, `scripts/backup_ledger.sh`
- S4 (AC-1, AC-6, AC-7): Update grounding & harness docs with exact Antigravity Model enum strings, all 5 AI Agent Weakness Vectors, `avo/avo.py` typo fix, and resource-bounded concurrency rule (max 1–2 concurrent subagents). files: `docs/harness/REQUIREMENTS.md`, `docs/harness/DESIGNS.md`, `docs/harness/PROOFS_OF_CONCEPT.md`, `docs/harness/HARNESS_PLAN_28.md`, `docs/harness/LOOP.md`
- S5 (AC-8): Run full verification suite (`score_octa_harness.sh`, `verify_octa_harness.sh`, `verify_agy_transcript.py`, `sync_context_mirror.sh`, `check_phase_gate.py`, `check_handoff.py`), record evidence, and verify `<1s` staleness check timing. files: `.loop/ledger/TASKLIST.md`

## TEST COMMANDS
All commands are deterministic, single-threaded/low-RAM, and safe on i5-8350U (4c/8t, 5.8Gi RAM):

1. **FORMAL (Loop state machine, escalation tiers E0–E5, stack invariants)**:
   - `python3 scripts/loop/loop_core.py selftest`
   - `python3 scripts/loop/loop_core.py stack --cli antigravity --tier E0`
   - `python3 scripts/loop/loop_core.py stack --cli antigravity --tier E3`
2. **Antigravity & Octa CLI Gates (AC-1, AC-2)**:
   - `python3 scripts/gate_antigravity_agents.py --selftest`
   - `python3 scripts/gate_octa_cli_agents.py`
3. **Live Antigravity Transcript Verification (AC-3)**:
   - `python3 scripts/verify_agy_transcript.py --selftest`
   - `python3 scripts/verify_agy_transcript.py` (scans active Antigravity session `transcript.jsonl` if present, or explicit `--path`)
4. **Script Bug & RSI Verification (AC-4, AC-5)**:
   - `python3 scripts/einstein_workflow.py phases | wc -l` (expect `9`)
   - `bash scripts/restore_from_ledger.sh --id nonexistent_probe --file scripts/does_not_exist.txt` (expect non-zero exit)
   - `python3 scripts/mailbox.py send --from t1 --to t2 --body ok && python3 scripts/mailbox.py recv --to t2`
   - `python3 scripts/rsi_loop.py --dry-run --max-iter 1`
   - `bash -n scripts/auto_commit_push.sh scripts/restore_from_ledger.sh scripts/check_arch_staleness.sh scripts/backup_ledger.sh`
5. **Grounding & 5 Weakness Vectors Verification (AC-6)**:
   - `python3 scripts/harness_grounding.py`
   - `grep -n "ave/avo.py" docs/harness/DESIGNS.md` (expect 0 matches)
6. **Resource Optimization & Latency Check (AC-7)**:
   - `bash scripts/check_arch_staleness.sh --selftest`
   - `time bash scripts/check_arch_staleness.sh --phase pre && time bash scripts/check_arch_staleness.sh --phase post` (expect `<1s` each)
7. **Full 28/28 Harness & Mirror Verification (AC-8)**:
   - `bash scripts/score_octa_harness.sh` (expect `SCORE 28/28`, exit 0)
   - `bash scripts/verify_octa_harness.sh` (expect `VERIFY PASS failures=0`, exit 0)
   - `bash scripts/sync_context_mirror.sh && wc -l CLAUDE.md AGENTS.md GEMINI.md` (each `<200` lines)
   - `python3 scripts/check_phase_gate.py .loop/PHASE_GATE.md && python3 scripts/check_handoff.py .loop/ledger/PLAN.md && python3 scripts/check_handoff.py .loop/ledger/TASKLIST.md`

## RISKS
- **Gate / Probe Coupling**: Changing `.agents/agents/*.md` from `name: agy-<role>` to `name: <role>` and `Gemini 4 Neon` to `Gemini Neon` requires updating `loop_core.py`, `gate_antigravity_agents.py`, `gate_octa_cli_agents.py`, and `score_octa_harness.sh` in the same commit so P4 and P16 stay 28/28.
- **Role Filename Alignment (`explore.md` vs `explorer.md`)**: `.claude/agents/explorer.md` is checked by `score_octa_harness.sh` P13 (`grep -q "Raw logs" .claude/agents/explorer.md`). Keep `.claude/agents/explorer.md` untouched and align `.agents/agents/` cleanly (`explorer.md` with `name: explore` or `explore.md` consistently checked by both gates).
- **Offline Git Push in Tests**: `auto_commit_push.sh` must not be invoked against live `origin` during unit tests without a local bare remote or `--allow-offline` test fixture.
- **Memory / Subprocess Pressure**: Avoid spawning >2 concurrent subagents or unbounded `find | while read ... sha256sum` loops on 5.8Gi RAM.

## OPEN-QUESTIONS
- None blocking E0 implementation. (Note: For live `transcript.jsonl` location in `verify_agy_transcript.py`, default to inspecting `~/.gemini/antigravity` / explicit `--path` argument and return clear status if run in an environment without transcripts while `--selftest` always tests pass + fail fixtures.)
