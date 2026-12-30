# REQUIREMENTS — alMathurat_tracker Harness

Each requirement is one point of `HARNESS_PLAN_28.md`. Proof links live in
`PROOFS_OF_CONCEPT.md`; designs in `DESIGNS.md`.

| ID | Requirement | Verification |
| --- | --- | --- |
| REQ-1 | Orchestrator role is mandatory and defined for every CLI. | `.claude/agents/orchestrator.md`, loop_state |
| REQ-2 | Implementer role is mandatory, with advisor rules. | `.claude/agents/implementer.md` |
| REQ-3 | Reviewer role + correction loop are mandatory. | `reviewer.md`, `check_verdict.py` |
| REQ-4 | All 8 Sync Octa CLI agents are wired with skills/config. | `gate_octa_cli_agents.py` |
| REQ-5 | Context auto-updates pre/post session through one script. | `check_arch_staleness.sh` |
| REQ-6 | CLAUDE.md / AGENTS.md / GEMINI.md mirror each other. | `sync_context_mirror.sh` |
| REQ-7 | Git usage enforced; sessions auto-commit. | `auto_commit_push.sh`, `.githooks/pre-commit` |
| REQ-8 | Master plan ledger + task list with unique ID/time + handoff. | `.loop/ledger/`, `loop_core.py` |
| REQ-9 | Backup + changelog ledger; restore wrong changes. | `backup_ledger.sh`, `restore_from_ledger.sh` |
| REQ-10 | Deleted files are restorable 100% from backup. | `restore_from_ledger.sh --file` |
| REQ-11 | Context-drift guardrail validates handoff. | `check_handoff.py` |
| REQ-12 | Parallel agents communicate through a mailbox. | `mailbox.py` |
| REQ-13 | Context pollution controlled; raw logs outside main context. | `.loop/out/`, `CLAUDE.md` |
| REQ-14 | Anti-overthinking rules present verbatim in CLAUDE.md. | `CLAUDE.md` |
| REQ-15 | Claude Code effort-scoped stack E0–E5 exact. | `loop_state.py stack --cli claude` |
| REQ-16 | Antigravity stack E0–E5 + G31 dispatch fix. | `gate_antigravity_agents.py` |
| REQ-17 | Central REQUIREMENTS/DESIGNS/PROOFS docs cross-linked. | `harness_grounding.py` |
| REQ-18 | Loop tree for the other 6 CLIs with trace+verdict gates. | `loop_core.py`, `trace_check.py` |
| REQ-19 | Hard phase gates for long autonomous runs. | `phase_gate.sh`, `check_phase_gate.py` |
| REQ-20 | Context reset writes canonical handoff only. | `reset_context.sh` |
| REQ-21 | Session auto-commits and pushes to origin. | `auto_commit_push.sh` |
| REQ-22 | NVIDIA AVO architecture module present and tested. | `scripts/avo/avo.py` |
| REQ-23 | Self-improving/continual learning from failed trials. | `self_improve.py` |
| REQ-24 | Recursive self-improvement loop. | `rsi_loop.py` |
| REQ-25 | Einstein scientific workflow enforced each session. | `einstein_workflow.py` |
| REQ-26 | Lossless memory + 5 pillars. | `lossless_memory.py` |
| REQ-27 | Structured-search rule: hypotheses, confidence, quotes. | `research_notes.py` |
| REQ-28 | 4-phase workflow enforced. | `phase4_workflow.py` |
