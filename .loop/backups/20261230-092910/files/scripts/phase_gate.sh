#!/usr/bin/env bash
# phase_gate.sh — create/overwrite the current phase gate file .loop/PHASE_GATE.md
# Sections: Objective, Verified facts, Active hypothesis, Acceptance tests, Out of scope.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
OUT=".loop/PHASE_GATE.md"
{
  echo "# Current Phase"
  echo
  echo "## Objective"; echo "${OBJECTIVE:-<one objective>}"
  echo
  echo "## Verified facts"; echo "${VERIFIED_FACTS:-<facts>}"
  echo
  echo "## Active hypothesis"; echo "${HYPOTHESIS:-<one falsifiable hypothesis>}"
  echo
  echo "## Acceptance tests"; echo "${ACCEPTANCE:-<tests>}"
  echo
  echo "## Out of scope"; echo "${OUT_OF_SCOPE:-<excluded>}"
} > "$OUT"
echo "PHASE-GATE-WRITTEN $OUT"
python3 "$ROOT/scripts/check_phase_gate.py" "$OUT"
