#!/usr/bin/env bash
# restore_from_ledger.sh — restore files from a backup snapshot.
# Usage: restore_from_ledger.sh [--file <path>] [--id <backup-id>]
#   --file : restore only that file (also recovers a deleted file).
#   --id   : pick a backup id (default: LATEST).
# Logs every restore to .loop/ledger/CHANGELOG.md.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
ID=""; FILE=""
while [ $# -gt 0 ]; do
  case "$1" in --file) FILE="${2:-}"; shift 2 ;; --id) ID="${2:-}"; shift 2 ;; *) shift ;; esac
done
if [ -z "$ID" ]; then
  if [ -f .loop/backups/LATEST ]; then ID="$(cat .loop/backups/LATEST)"; else
    ID="$(ls -1 .loop/backups 2>/dev/null | grep -v LATEST | sort | tail -1)"; fi
fi
BD=".loop/backups/$ID"
[ -d "$BD/files" ] || { echo "RESTORE-FAIL: no backup $ID"; exit 1; }
restore_one() {
  local p="$1"
  if [ -f "$BD/files/$p" ]; then
    mkdir -p "$(dirname "$p")"
    cp "$BD/files/$p" "$p"
    printf -- '- restored %s from %s at %s\n' "$p" "$ID" "$(date +%Y-%m-%dT%H:%M:%S)" >> .loop/ledger/CHANGELOG.md
    echo "RESTORED $p"
    return 0
  else
    echo "MISSING-IN-BACKUP $p" >&2
    return 1
  fi
}
FAIL=0
if [ -n "$FILE" ]; then
  restore_one "$FILE" || FAIL=1
else
  while IFS=$'\t' read -r sum p; do
    [ -z "$p" ] && continue
    restore_one "$p" || FAIL=1
  done < "$BD/manifest.tsv"
fi
if [ "$FAIL" -ne 0 ]; then
  echo "RESTORE-FAIL id=$ID" >&2
  exit 1
fi
echo "RESTORE-DONE id=$ID"
