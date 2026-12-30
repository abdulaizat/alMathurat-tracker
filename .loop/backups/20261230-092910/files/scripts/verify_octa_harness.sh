#!/usr/bin/env bash
# verify_octa_harness.sh — aggregate verification: score + gates + selftests.
set +e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
FAIL=0
run() { echo "== $* =="; "$@" || { echo "FAILED: $*"; FAIL=$((FAIL+1)); }; }
run bash scripts/score_octa_harness.sh
run python3 scripts/gate_octa_cli_agents.py
run python3 scripts/gate_antigravity_agents.py --selftest
run python3 scripts/harness_grounding.py
run python3 scripts/loop/loop_core.py selftest
run bash scripts/check_arch_staleness.sh --selftest
echo "VERIFY $( [ $FAIL -eq 0 ] && echo PASS || echo FAIL ) failures=$FAIL"
exit $FAIL
