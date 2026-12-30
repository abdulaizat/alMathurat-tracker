# Revised Harness Engineering Plan — 28 Points (End-to-End)

Repo: `alMathurat_tracker` · Ceiling: 28 / 28 · Enforced by `scripts/score_octa_harness.sh`.

This plan is the single source of truth for the harness. Every point (1–28) maps to one
scoring probe, one requirement (`REQ-n`), one design (`DES-n`), and one proof (`POC-n`).
The Sync Octa CLI agents are: claude code, codex cli, google antigravity cli, kimi code cli,
grok build cli, opencode cli v2, freebuff cli, command code cli.

## A. Mandatory agent loop (points 1–3)

- **1. Orchestrator (mandatory)** — owns the task. Captures `.loop/INTENT.md` verbatim,
  triages trivial vs nontrivial, keeps `.loop/STATE` and `.loop/decisions.tsv`, owns the
  only human channel, hands artifacts by file path, computes finding signatures, decides
  escalation. Agent file: `.claude/agents/orchestrator.md` (+ mirrors per CLI).
- **2. Implementer (mandatory)** — edits the smallest coherent change, calls the advisor
  only on A1–A5, ends each round with one commit (`ROUND_SHA`), writes `RESPONSE.md`
  (`FIXED`/`REJECTED` with command + output path). Agent file: `.claude/agents/implementer.md`.
- **3. Reviewer (mandatory) + correction loop** — fresh worktree per round, never edits the
  main tree. Proof-gated review; findings need a command; classes
  `DEFECT|UNPROVEN|SIMPLIFY|DRIFT|SCOPE`; verdict `PASS|FAIL|NEEDS_HUMAN`.
  `check_verdict.py` rejects malformed verdicts. If FAIL, orchestrator reruns each finding's
  command, drops non-reproducibles, writes `CORRECTION`, and sends it back to the
  implementer. Loop continues until PASS or a hard cap is reached.

## B. Eight-CLI sync + context automation (points 4–6)

- **4. Sync Octa CLI agents (all 8)** — each CLI has its native skills/config directory and
  the same 28-point rules. Validated by `scripts/gate_octa_cli_agents.py`.
- **5. Context auto-update (pre/post session)** — `scripts/check_arch_staleness.sh` embeds
  `scripts/pre_session.sh` and `scripts/post_session.sh`. Agents run it before edits (refresh
  memory from previous session) and after edits (persist current context). Single command,
  auto-detects phase; `--phase pre|post` forces it. Zero manual human action.
- **6. CLAUDE.md / AGENTS.md / GEMINI.md mirror** — one logical rules file kept byte-identical
  across the three names. Editing any one (claude code, codex cli, antigravity cli) mirrors to
  the other two. Enforced at pre/post session and by `.githooks/pre-commit`. New files are
  auto-added to the context index.

## C. Guards, ledgers, and clean context (points 7–14, 19–20)

- **7. Git** — every session commits; auto-commit/push helper `scripts/auto_commit_push.sh`.
- **8. Master plan ledger + task list** — `.loop/ledger/PLAN.md` and `.loop/ledger/TASKLIST.md`
  with a unique index ID and date/time. Handoff carries only: Goal, Constraints, Verified facts,
  Rejected hypotheses + decisive evidence, Current repo state, Modified files, Exact failing
  command + output, Next discriminating test.
- **9. Backup ledger + changelog ledger** — snapshot before edits (`scripts/backup_ledger.sh`),
  restore on wrong change (`scripts/restore_from_ledger.sh`), full changelog trail.
- **10. Deleted-file recovery** — backup stores file contents so a deleted file is restored
  100% (`restore_from_ledger.sh --file <path>`).
- **11. Context-drift guardrail** — `scripts/check_handoff.py` verifies the handoff shape;
  blocked handoffs cannot be used to resume.
- **12. Parallel-agent communication** — `.loop/mailbox/` with `scripts/mailbox.py send|recv|list`.
- **13. Context-pollution control** — main session is a control plane with fixed sections;
  raw logs stay in `.loop/out/`; subagents are isolated.
- **14. Anti-overthinking rules** — `CLAUDE.md` carries the exact Reasoning & execution
  discipline, Failure-loop circuit breaker, Evidence-based completion, and Phase boundaries.
- **19. Hard phase gates** — `scripts/phase_gate.sh` / `scripts/check_phase_gate.py`;
  Observe → Reproduce → Hypothesis → Discriminating test → Minimum patch → Targeted test →
  Regression → Evidence → Next phase.
- **20. Context reset rules** — `scripts/reset_context.sh` writes the canonical handoff only.

## D. Agent orchestration stacks (points 15–18)

- **15. Claude Code effort-scoped stack (E0–E5)** — `scripts/loop/loop_state.py stack --cli claude --tier E0..E5`
  prints exact roles/models/effort from the point-15 table.
- **16. Google Antigravity stack (E0–E5) + G31 fix** — static `.agents/agents/*.md` use unprefixed
  `name: <role>` and `model: inherit` (never `pro`/`flash`); session dispatch uses
  `define_subagent(Name="agy-<role>")` + `invoke_subagent(TypeName="agy-<role>", Model="<exact display>")`
  with exact strings `"Gemini Neon (Medium)"`, `"Gemini Neon (High)"`, `"Gemini Neon (XHigh)"`,
  `"Gemini Helium (Medium)"`. Enforced by `scripts/gate_antigravity_agents.py`,
  `scripts/verify_agy_transcript.py`, and `loop_state.py stack --cli antigravity`.
- **17. Central grounding docs** — `docs/harness/REQUIREMENTS.md`, `DESIGNS.md`,
  `PROOFS_OF_CONCEPT.md` are revised every change and cross-linked (`REQ-n`/`DES-n`/`POC-n`).
- **18. Loop tree for the other 6 CLIs** — same loop tree as point 18, hard cap `R_MAX=4`,
  `trace_check.py` + `check_verdict.py`.

## E. Continuous improvement and discipline (points 21–28)

- **21. Commit + push** — each session commits and pushes to `origin`.
- **22. NVIDIA AVO** — Agentic Variation Operators module `scripts/avo/avo.py`.
- **23. Self-improving / continual learning** — `scripts/self_improve.py` records lessons from
  failed trials and surfaces them next session.
- **24. Recursive self-improvement (RSI)** — `scripts/rsi_loop.py`: evaluate → modify → test →
  deploy → iterate.
- **25. Einstein scientific workflow** — `docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md` and
  `scripts/einstein_workflow.py` (9 phases mapped to agent steps).
- **26. Lossless memory + programmatic analysis + explicit hypothesis testing + persistent
  state + cheap compute** — `scripts/lossless_memory.py` (all five pillars).
- **27. Structured-search rule** — `scripts/research_notes.py` (competing hypotheses,
  calibrated confidence, quote-backed claims, `[]` for unsupported claims).
- **28. 4-phase workflow** — `scripts/phase4_workflow.py`: Research → Invention → Innovation →
  Systemic Feedback Loop.

## 5 AI Agent Weakness Vectors Addressed

1. **Cognitive Limits & Execution Thrashing** — anti-overthinking rules, circuit breaker, phase gates, `.loop/out/` isolation, bounded E0–E5 escalation, and resource-bounded concurrency (max 1–2 concurrent subagents).
2. **Semantic Failure & Architectural Decay** — fresh-worktree proof-gated Reviewer, REQ/DES/POC grounding docs, Einstein 9-phase workflow, and quote-backed structured research.
3. **Security, Privacy & Supply Chain Threats** — pre-commit/git enforcement, 100% backup/restore recovery, stdlib-only scripts, and strict Antigravity model/transcript allowlist verification.
4. **Integration Fragility, Context Drift & Multi-Agent Chaos** — 8-CLI skill parity, 3-way rule mirroring, `<1s` batch pre/post context refresh, canonical 8-field handoff guardrails, and concurrency-safe `.loop/mailbox/`.
5. **Increased Friction for Human Developers** — single-command pre/post refresh, deterministic 28/28 verification, and explicit commit/push failure reporting.

## Enforcement loop

`scripts/score_octa_harness.sh` runs 28 probes. If score < 28, the orchestrator issues a
correction to the implementer, the reviewer re-checks, and the loop repeats until 28/28.
