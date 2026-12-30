# DESIGNS — alMathurat_tracker Harness

Technical architecture: component hierarchy, data flows, interfaces, schemas.

## Component hierarchy

```
canonical/  CLAUDE.md  ──mirror──▶ AGENTS.md · GEMINI.md        (REQ-6)
scripts/
  check_arch_staleness.sh  (embeds pre_session.sh + post_session.sh)  (REQ-5)
  pre_session.sh · post_session.sh
  sync_context_mirror.sh
  loop/loop_core.py · loop_state.py · trace_check.py · check_verdict.py
  gate_octa_cli_agents.py · gate_antigravity_agents.py · verify_agy_transcript.py
  harness_grounding.py
  backup_ledger.sh · restore_from_ledger.sh
  check_handoff.py · reset_context.sh · phase_gate.sh · check_phase_gate.py
  mailbox.py · auto_commit_push.sh
  avo/avo.py · self_improve.py · rsi_loop.py · einstein_workflow.py
  lossless_memory.py · research_notes.py · phase4_workflow.py
  score_octa_harness.sh · verify_octa_harness.sh
.claude/ (agents, skills, hooks, settings.json)
.agents/ (antigravity: agents/*.md model:inherit, skills)            (REQ-16)
.codex/ .kimi/ .grok/ .opencode/ .freebuff/ .commandcode/  (skills)  (REQ-4)
.loop/  STATE · decisions.tsv · INTENT.md · backups/ · mailbox/ · out/ · ledger/
```

## Data flows

1. Session start → `check_arch_staleness.sh --phase pre` → `pre_session.sh`: scan repo for
   new/changed files, append to context index, load last handoff + lessons.
2. Work loop → role agents (orchestrator/implementer/tester/reviewer) via `loop_core.py`.
3. Session end → `check_arch_staleness.sh --phase post` → `post_session.sh`: mirror agent
   rules, write changelog ledger, update PLAN/TASKLIST ledger, commit + push.

## Interfaces

- `loop_core.py` CLI: `init`, `state`, `record`, `escalate`, `stack`, `selftest`.
- `loop_state.py stack --cli <claude|antigravity|other> --tier E0..E5` → JSON role map.
- `check_verdict.py <file>` → exit 0 only for `VERDICT: PASS|FAIL|NEEDS_HUMAN`.
- `trace_check.py SPEC EVIDENCE BASE ROUND` → exit 0 when every AC has an evidence row.
- `mailbox.py send|recv|list` → JSON messages in `.loop/mailbox/`.

## Design entries (one per requirement)

- DES-1: orchestrator role file + loop ownership interface.
- DES-2: implementer role file + advisor A1-A5 interface.
- DES-3: reviewer role + `check_verdict.py` verdict schema + correction loop.
- DES-4: 8-CLI skill/config directories + `gate_octa_cli_agents.py`.
- DES-5: `check_arch_staleness.sh` embedding `pre_session.sh` + `post_session.sh`.
- DES-6: `sync_context_mirror.sh` + pre-commit hook for the three rule files.
- DES-7: `.githooks/pre-commit` + `auto_commit_push.sh` + changelog ledger.
- DES-8: `.loop/ledger/PLAN.md` + `TASKLIST.md` ID schema + 8-field handoff.
- DES-9: `.loop/backups/<id>/manifest.tsv` snapshot + restore.
- DES-10: backup stores file bodies so deleted files are recovered.
- DES-11: `check_handoff.py` field guard.
- DES-12: `.loop/mailbox/*.json` message schema + `mailbox.py`.
- DES-13: control-plane sections + `.loop/out/` raw-log isolation.
- DES-14: CLAUDE.md rule sections (discipline, circuit breaker, evidence, phases).
- DES-15: `loop_core.py` CLAUDE_STACK E0-E5 tables.
- DES-16: `loop_core.py` AGY_STACK exact display strings (`Gemini Neon (Medium|High|XHigh)`, `Gemini Helium (Medium)`), unprefixed static `.agents/agents/*.md` with `model: inherit`, `gate_antigravity_agents.py`, and `verify_agy_transcript.py`.
- DES-17: `harness_grounding.py` REQ/DES/POC cross-link gate.
- DES-18: OTHER_STACK + `trace_check.py` + `check_verdict.py`.
- DES-19: `.loop/PHASE_GATE.md` 5 sections + `check_phase_gate.py`.
- DES-20: `reset_context.sh` canonical handoff writer.
- DES-21: `auto_commit_push.sh` commit + `git push origin`.
- DES-22: `scripts/avo/avo.py` operator library + population/fitness.
- DES-23: `self_improve.py` `.loop/lessons.jsonl` record/recall.
- DES-24: `rsi_loop.py` evaluate-modify-test-deploy-iterate.
- DES-25: `einstein_workflow.py` 9-phase checklist + docs.
- DES-26: `lossless_memory.py` append-only store + 5 pillars.
- DES-27: `research_notes.py` hypothesis tree + quote-backed claims.
- DES-28: `phase4_workflow.py` 4-phase state machine.

## Schemas

`.loop/STATE` = `tier=`, `rounds_at_tier=`, `total_rounds=`, `last_signatures=`,
`simplify_rounds_left=`.
`.loop/decisions.tsv` columns: `round`, `tier`, `decision`, `why`, `evidence_path`,
`result`, `finding_signatures`.
Backup manifest `.loop/backups/<id>/manifest.tsv`: `sha256`, `path`.

## 5 AI Agent Weakness Vectors — Architectural Defenses

- **Cognitive Limits & Execution Thrashing**: control-plane main session + `.loop/out/` raw logs (DES-13), failure-loop circuit breaker (DES-14), hard phase gates (DES-19), bounded RSI timeouts (`timeout=60`, output truncation) (DES-24).
- **Semantic Failure & Architectural Decay**: fresh-worktree proof-gated Reviewer + `trace_check.py` / `check_verdict.py` (DES-3, DES-18), REQ/DES/POC cross-link gate (DES-17), Einstein 9-phase workflow (DES-25), quote-backed research notes (DES-27).
- **Security, Privacy & Supply Chain Threats**: local-only stdlib Python/Bash scripts (zero third-party runtime dependencies), pre-commit hooks + backup/restore with non-zero missing-file exit (DES-7, DES-9, DES-10), strict Antigravity model allowlist + transcript verification (DES-16).
- **Integration Fragility, Context Drift & Multi-Agent Chaos**: 8-CLI skill parity (DES-4), 3-way `CLAUDE.md`/`AGENTS.md`/`GEMINI.md` mirror (DES-6), batch-hashed pre/post context index (DES-5), canonical 8-field handoff validation (DES-8, DES-11, DES-20), concurrency-safe `.loop/mailbox/` (DES-12).
- **Increased Friction for Human Developers**: single-command pre/post refresh, deterministic `verify_octa_harness.sh`, explicit `--allow-offline` push control (DES-21), and resource-bounded execution.

## Resource-Bounded Concurrency & Laptop Optimization

Target baseline: Intel i5-8350U (4 cores / 8 threads), 5.8Gi RAM, 3.0Gi swap.
- **Max concurrent subagents**: 1–2 concurrent subagents maximum (prefer sequential execution for heavy checks; never fan out unbounded parallel subagents).
- **Zero subprocess storms**: `check_arch_staleness.sh` and `backup_ledger.sh` prune heavy directories (`node_modules`, `.venv`, `venv`, `build`, `dist`, `__pycache__`, `.next`, `.cache`, `target`) and hash/copy files in batch (`<1s` latency, minimal RAM).
- **Bounded execution**: subprocesses in automation (`rsi_loop.py`) enforce `timeout=60` and output truncation caps.
