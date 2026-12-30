#!/usr/bin/env bash
# auto_commit_push.sh — commit the session and push to origin.
# Usage: auto_commit_push.sh ["message"] [--no-push] [--allow-offline]
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
MSG=""
NOPUSH=0
ALLOW_OFFLINE=0
for a in "$@"; do
  case "$a" in
    --no-push) NOPUSH=1 ;;
    --allow-offline) ALLOW_OFFLINE=1 ;;
    *) MSG="$a" ;;
  esac
done
bash "$ROOT/scripts/sync_context_mirror.sh" >/dev/null 2>&1 || true
git add -A || exit 1
if git diff --cached --quiet; then
  echo "nothing to commit"
else
  [ -z "$MSG" ] && MSG="harness: session update $(date +%Y-%m-%dT%H:%M:%S)"
  git commit -m "$MSG" || exit 1
fi
if [ "$NOPUSH" = "0" ]; then
  if ! git push origin HEAD 2>&1; then
    if [ "$ALLOW_OFFLINE" = "1" ]; then
      echo "push skipped/failed (--allow-offline)"
    else
      echo "PUSH-FAIL: git push origin HEAD failed (pass --allow-offline to permit offline mode)" >&2
      exit 1
    fi
  fi
fi
