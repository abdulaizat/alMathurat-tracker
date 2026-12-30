#!/usr/bin/env bash
# reset_context.sh — write the canonical handoff only (context reset / fresh session).
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
OUT="${1:-.loop/HANDOFF.md}"
mkdir -p "$(dirname "$OUT")"
MODIFIED="$(git status --porcelain 2>/dev/null | sed 's/^...//' | tr '\n' ' ')"
FAILCMD="${2:-<none>}"
{
  echo "# Handoff ($(date +%Y-%m-%dT%H:%M:%S))"
  echo
  echo "## Goal"; echo "${GOAL:-<state the one goal>}"
  echo
  echo "## Constraints"; echo "${CONSTRAINTS:-<accepted constraints>}"
  echo
  echo "## Verified facts"; echo "${VERIFIED:-<facts with evidence>}"
  echo
  echo "## Rejected hypotheses and decisive evidence"; echo "${REJECTED:-<rejected hypotheses>}"
  echo
  echo "## Current repository state"; echo "branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo none) head=$(git rev-parse --short HEAD 2>/dev/null || echo none)"
  echo
  echo "## Modified files"; echo "${MODIFIED:-none}"
  echo
  echo "## Exact failing command and output"; echo "$FAILCMD"
  echo
  echo "## Next discriminating test"; echo "${NEXT_TEST:-<next cheapest test>}"
} > "$OUT"
echo "HANDOFF-WRITTEN $OUT"
python3 "$ROOT/scripts/check_handoff.py" "$OUT"
