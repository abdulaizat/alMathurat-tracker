#!/usr/bin/env bash
# score_octa_harness.sh — 28 probes, one per harness engineering point.
# Prints PASS/FAIL per probe and "SCORE n/28". Exit 0 only at 28/28.
set +e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
SCORE=0
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

ok()   { SCORE=$((SCORE+1)); echo "PASS P$1 — $2"; }
no()   { echo "FAIL P$1 — $2"; }

# ---- P1 Orchestrator ----
p1() {
  [ -f .claude/agents/orchestrator.md ] && [ -f .agents/agents/orchestrator.md ] \
    && grep -q "Orchestrator" .claude/agents/orchestrator.md \
    && python3 scripts/loop/loop_core.py stack --cli claude --tier E0 | grep -q '"Orchestrator"' \
    && ok 1 "orchestrator role defined for all CLIs" || no 1 "orchestrator missing"
}
# ---- P2 Implementer ----
p2() {
  [ -f .claude/agents/implementer.md ] && grep -q "ADVISOR RULES" .claude/agents/implementer.md \
    && grep -q "3 at E2+" .claude/agents/implementer.md \
    && grep -q "3 at E2+" .agents/agents/implementer.md \
    && grep -q "Implementer" .agents/agents/implementer.md \
    && python3 scripts/loop/loop_core.py stack --cli claude --tier E0 | grep -q '"Implementer"' \
    && ok 2 "implementer role + advisor rules" || no 2 "implementer missing"
}
# ---- P3 Reviewer + correction loop ----
p3() {
  [ -f .claude/agents/reviewer.md ] || { no 3 "reviewer.md missing"; return; }
  printf 'VERDICT: PASS\n' | python3 scripts/loop/check_verdict.py >/dev/null || { no 3 "valid verdict rejected"; return; }
  printf 'nonsense\n' | python3 scripts/loop/check_verdict.py >/dev/null && { no 3 "invalid verdict accepted"; return; }
  python3 scripts/loop/loop_core.py selftest >/dev/null || { no 3 "loop selftest failed"; return; }
  ok 3 "reviewer + verdict gate + correction loop"
}
# ---- P4 Eight CLIs ----
p4() {
  python3 scripts/gate_octa_cli_agents.py >/dev/null \
    && ok 4 "all 8 Sync Octa CLI agents wired" || no 4 "CLI gate failed"
}
# ---- P5 Context auto-update pre/post ----
p5() {
  bash scripts/check_arch_staleness.sh --selftest >/dev/null || { no 5 "staleness selftest failed"; return; }
  grep -q 'pre_session()' scripts/check_arch_staleness.sh && grep -q 'post_session()' scripts/check_arch_staleness.sh || { no 5 "not embedded"; return; }
  bash scripts/check_arch_staleness.sh --phase pre >/dev/null && [ -f .loop/session.lock ] || { no 5 "pre failed"; return; }
  bash scripts/check_arch_staleness.sh --phase post >/dev/null && [ ! -f .loop/session.lock ] && [ -f .loop/context_index.tsv ] \
    && ok 5 "context auto-update pre+post embedded" || no 5 "post failed"
}
# ---- P6 Rule-file mirror ----
p6() {
  bash scripts/sync_context_mirror.sh >/dev/null 2>&1
  local a b c; a=$(sha256sum CLAUDE.md|awk '{print $1}'); b=$(sha256sum AGENTS.md|awk '{print $1}'); c=$(sha256sum GEMINI.md|awk '{print $1}')
  [ "$a" = "$b" ] && [ "$b" = "$c" ] || { no 6 "real rule files differ"; return; }
  mkdir -p "$TMP/r/scripts"; cp scripts/sync_context_mirror.sh "$TMP/r/scripts/"
  cp CLAUDE.md AGENTS.md GEMINI.md "$TMP/r/"
  echo "MIRROR-TEST-MARKER" >> "$TMP/r/GEMINI.md"
  bash "$TMP/r/scripts/sync_context_mirror.sh" >/dev/null 2>&1
  grep -q "MIRROR-TEST-MARKER" "$TMP/r/CLAUDE.md" && grep -q "MIRROR-TEST-MARKER" "$TMP/r/AGENTS.md" \
    && ok 6 "edit one mirrors to all three" || no 6 "mirror propagation failed"
}
# ---- P7 Git ----
p7() {
  [ -d .git ] && [ -f .githooks/pre-commit ] && [ -x scripts/auto_commit_push.sh ] \
    && [ -f .loop/ledger/CHANGELOG.md ] \
    && ok 7 "git + pre-commit hook + changelog" || no 7 "git harness incomplete"
}
# ---- P8 Master plan ledger + task list + handoff ----
p8() {
  grep -qE 'ID: (PLAN|TASKLIST)-[0-9]{8}-[0-9]{6}' .loop/ledger/PLAN.md || { no 8 "PLAN id missing"; return; }
  grep -q 'Date/time: 20' .loop/ledger/PLAN.md && grep -q 'Date/time: 20' .loop/ledger/TASKLIST.md || { no 8 "timestamp missing"; return; }
  cat > "$TMP/h.md" <<'EOF'
# Handoff
## Goal
g
## Constraints
c
## Verified facts
v
## Rejected hypotheses and decisive evidence
r
## Current repository state
s
## Modified files
m
## Exact failing command and output
f
## Next discriminating test
n
EOF
  python3 scripts/check_handoff.py "$TMP/h.md" >/dev/null || { no 8 "valid handoff rejected"; return; }
  printf '# Handoff\n## Goal\ng\n' > "$TMP/bad.md"
  python3 scripts/check_handoff.py "$TMP/bad.md" >/dev/null && { no 8 "incomplete handoff accepted"; return; }
  ok 8 "plan/tasklist ledger IDs + handoff"
}
# ---- P9 Backup + restore ----
p9() {
  local f="scripts/_probe9_tmp.txt"
  echo "ORIGINAL" > "$f"
  bash scripts/backup_ledger.sh probe9 >/dev/null || { rm -f "$f"; no 9 "backup failed"; return; }
  echo "MODIFIED" > "$f"
  bash scripts/restore_from_ledger.sh --id probe9 --file "$f" >/dev/null
  grep -q ORIGINAL "$f" || { rm -f "$f"; rm -rf .loop/backups/probe9; no 9 "restore failed"; return; }
  rm -f "$f"; rm -rf .loop/backups/probe9
  ok 9 "backup + restore roundtrip"
}
# ---- P10 Deleted-file recovery ----
p10() {
  local f="scripts/_probe10_tmp.txt"
  echo "DELETEME-FILE-CONTENT" > "$f"
  bash scripts/backup_ledger.sh probe10 >/dev/null || { rm -f "$f"; no 10 "backup failed"; return; }
  rm -f "$f"
  bash scripts/restore_from_ledger.sh --id probe10 --file "$f" >/dev/null
  grep -q "DELETEME-FILE-CONTENT" "$f" || { rm -f "$f"; rm -rf .loop/backups/probe10; no 10 "deleted file not restored"; return; }
  rm -f "$f"; rm -rf .loop/backups/probe10
  ok 10 "deleted file restored 100%"
}
# ---- P11 Context-drift guardrail ----
p11() {
  printf '## Goal\n' > "$TMP/inc.md"
  python3 scripts/check_handoff.py "$TMP/inc.md" >/dev/null && { no 11 "guard did not reject"; return; }
  ok 11 "handoff guardrail rejects incomplete handoff"
}
# ---- P12 Parallel mailbox ----
p12() {
  python3 scripts/mailbox.py send --from probe-a --to probe-b --body "hello-probe" >/dev/null || { no 12 "send failed"; return; }
  local got; got=$(python3 scripts/mailbox.py recv --to probe-b)
  echo "$got" | grep -q "hello-probe" && ok 12 "mailbox send/recv roundtrip" || no 12 "recv failed"
}
# ---- P13 Context pollution control ----
p13() {
  [ -d .loop/out ] && grep -q ".loop/out" CLAUDE.md \
    && grep -q "Control plane" CLAUDE.md \
    && grep -q "Raw logs" .claude/agents/explorer.md \
    && ok 13 "raw logs isolated, main context is control plane" || no 13 "pollution control missing"
}
# ---- P14 Anti-overthinking rules ----
p14() {
  local miss=""
  for s in "Reasoning and execution discipline" "Failure-loop circuit breaker" "Evidence-based completion" "Phase boundaries" "Maintain one active root-cause hypothesis"; do
    grep -q "$s" CLAUDE.md || miss="$miss [$s]"
  done
  [ -z "$miss" ] && ok 14 "anti-overthinking rules verbatim in CLAUDE.md" || no 14 "missing:$miss"
}
# ---- P15 Claude Code stack E0-E5 ----
p15() {
  local j; j=$(python3 scripts/loop/loop_core.py stack --cli claude --tier E0)
  echo "$j" | grep -q '"model": "Opus 5.5", "effort": "medium"' || { no 15 "E0 mismatch"; return; }
  echo "$j" | grep -q '"model": "Haiku 5.5", "effort": "xhigh"' || { no 15 "worker mismatch"; return; }
  python3 scripts/loop/loop_core.py stack --cli claude --tier E4 | grep -q '"effort": "xhigh"' || { no 15 "E4 mismatch"; return; }
  python3 scripts/loop/loop_core.py stack --cli claude --tier E5 | grep -q '"effort": "max"' || { no 15 "E5 mismatch"; return; }
  ok 15 "Claude Code effort-scoped stack E0-E5 exact"
}
# ---- P16 Antigravity stack + G31 ----
p16() {
  python3 scripts/gate_antigravity_agents.py --selftest >/dev/null || { no 16 "antigravity gate failed"; return; }
  python3 scripts/verify_agy_transcript.py --selftest >/dev/null || { no 16 "transcript verifier selftest failed"; return; }
  python3 scripts/loop/loop_core.py stack --cli antigravity --tier E0 | grep -q 'Gemini Neon (Medium)' || { no 16 "E0 display mismatch"; return; }
  python3 scripts/loop/loop_core.py stack --cli antigravity --tier E3 | grep -q 'Gemini Neon (XHigh)' || { no 16 "E3 mismatch"; return; }
  ok 16 "Antigravity G31 model:inherit + exact dispatch"
}
# ---- P17 Grounding docs ----
p17() {
  python3 scripts/harness_grounding.py >/dev/null \
    && ok 17 "REQUIREMENTS/DESIGNS/PROOFS cross-linked 1..28" || no 17 "grounding gate failed"
}
# ---- P18 Other-CLI loop tree ----
p18() {
  python3 scripts/loop/loop_core.py stack --cli codex --tier E0 >/dev/null || { no 18 "other-cli stack failed"; return; }
  grep -q "Other 6 CLIs" docs/harness/LOOP.md && grep -q "R_MAX" docs/harness/LOOP.md || { no 18 "loop doc incomplete"; return; }
  grep -q "R_MAX_OTHER = 4" scripts/loop/loop_core.py || { no 18 "other-CLI cap not enforced"; return; }
  printf -- "- AC-1: observable behavior\n" > "$TMP/spec.md"
  echo "OUTFILE" > "$TMP/out.txt"
  printf '| AC-1 | cmd | 0 | PASS | %s |\n' "$TMP/out.txt" > "$TMP/evid.md"
  python3 scripts/loop/trace_check.py "$TMP/spec.md" "$TMP/evid.md" BASE 1 >/dev/null || { no 18 "trace_check failed"; return; }
  printf '| AC-2 | cmd | 0 | PASS | %s |\n' "$TMP/out.txt" >> "$TMP/evid.md"
  printf -- "- AC-1: a\n- AC-2: b\n" > "$TMP/spec2.md"
  python3 scripts/loop/trace_check.py "$TMP/spec2.md" "$TMP/evid.md" BASE 1 >/dev/null || { no 18 "trace_check2 failed"; return; }
  ok 18 "other-CLI loop tree + trace + verdict gates"
}
# ---- P19 Hard phase gates ----
p19() {
  OBJECTIVE="probe objective" bash scripts/phase_gate.sh >/dev/null || { no 19 "phase_gate failed"; return; }
  python3 scripts/check_phase_gate.py .loop/PHASE_GATE.md >/dev/null || { no 19 "valid gate rejected"; return; }
  printf '# bad\n' > "$TMP/badgate.md"
  python3 scripts/check_phase_gate.py "$TMP/badgate.md" >/dev/null && { no 19 "bad gate accepted"; return; }
  ok 19 "hard phase gates validate sections"
}
# ---- P20 Context reset ----
p20() {
  GOAL="g" bash scripts/reset_context.sh "$TMP/HANDOFF.md" >/dev/null || { no 20 "reset failed"; return; }
  python3 scripts/check_handoff.py "$TMP/HANDOFF.md" >/dev/null \
    && ok 20 "context reset writes canonical 8-field handoff" || no 20 "handoff invalid"
}
# ---- P21 Commit + push ----
p21() {
  [ -x scripts/auto_commit_push.sh ] && grep -q "git push origin" scripts/auto_commit_push.sh \
    && ok 21 "auto-commit/push helper present" || no 21 "commit/push helper missing"
}
# ---- P22 AVO ----
p22() {
  python3 scripts/avo/avo.py >/dev/null && ok 22 "AVO operators selftest" || no 22 "AVO failed"
}
# ---- P23 Self-improve ----
p23() {
  python3 scripts/self_improve.py selftest >/dev/null && ok 23 "self-improve records/recalls lesson" || no 23 "self-improve failed"
}
# ---- P24 RSI ----
p24() {
  local out; out=$(python3 scripts/rsi_loop.py --dry-run --max-iter 1)
  echo "$out" | grep -q "^RSI " && ok 24 "RSI loop evaluate->test->deploy" || no 24 "RSI failed"
}
# ---- P25 Einstein ----
p25() {
  python3 scripts/einstein_workflow.py selftest >/dev/null \
    && [ -f docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md ] \
    && ok 25 "Einstein 9-phase workflow present + callable" || no 25 "Einstein workflow missing"
}
# ---- P26 Lossless memory ----
p26() {
  python3 scripts/lossless_memory.py selftest >/dev/null && ok 26 "lossless memory + 5 pillars" || no 26 "lossless memory failed"
}
# ---- P27 Research notes ----
p27() {
  python3 scripts/research_notes.py selftest >/dev/null && ok 27 "hypotheses + confidence + quotes enforced" || no 27 "research notes failed"
}
# ---- P28 4-phase workflow ----
p28() {
  python3 scripts/phase4_workflow.py selftest >/dev/null && ok 28 "4-phase workflow state machine" || no 28 "phase4 failed"
}

for i in $(seq 1 28); do "p$i"; done
echo "SCORE $SCORE/28"
[ "$SCORE" -eq 28 ]
