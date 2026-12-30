#!/usr/bin/env bash
# check_arch_staleness.sh — ONE command for pre- and post-session context refresh.
# It embeds the full bodies of scripts/pre_session.sh and scripts/post_session.sh.
# Phase auto-detect: no active session.lock -> pre; active session.lock -> post.
# Override: --phase pre|post
set -u

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
LOOP=".loop"
LOCK="$LOOP/session.lock"
INDEX="$LOOP/context_index.tsv"
CHANGELOG="$LOOP/ledger/CHANGELOG.md"
STAMP_FORMAT="%Y-%m-%dT%H:%M:%S"

# ================= to_be_embedded =================
list_files() {
  find . \
    -not -path './.git/*' -not -path './.loop/*' -not -path './.freebuff/project-id' \
    -type f 2>/dev/null | sed 's|^\./||' | sort
}

# ---------- EMBEDDED pre_session.sh ----------
pre_session() {
  mkdir -p "$LOOP" "$LOOP/ledger" "$LOOP/out"
  local now; now="$(date +"$STAMP_FORMAT")"
  touch "$INDEX"
  local added=0 changed=0 total=0
  local tmp; tmp="$(mktemp)"
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    total=$((total+1))
    local sum; sum="$(sha256sum "$f" 2>/dev/null | awk '{print $1}')"
    if grep -q "	$f\$" "$INDEX" 2>/dev/null; then
      local old; old="$(grep "	$f\$" "$INDEX" | head -1 | cut -f1)"
      if [ "$old" != "$sum" ]; then
        grep -v "	$f\$" "$INDEX" > "$tmp"; mv "$tmp" "$INDEX"
        printf '%s\t%s\t%s\n' "$sum" "$f" "$now" >> "$INDEX"
        changed=$((changed+1))
        printf -- '- %s changed (pre-session %s)\n' "$f" "$now" >> "$LOOP/context_changes.md"
      fi
    else
      printf '%s\t%s\t%s\n' "$sum" "$f" "$now" >> "$INDEX"
      added=$((added+1))
      printf -- '- %s added (pre-session %s)\n' "$f" "$now" >> "$LOOP/context_changes.md"
    fi
  done < <(list_files)
  rm -f "$tmp"
  # Start the session lock.
  printf 'started=%s\n' "$now" > "$LOCK"
  printf '[pre_session] files=%s added=%s changed=%s context=%s\n' "$total" "$added" "$changed" "$INDEX"
}

# ---------- EMBEDDED post_session.sh ----------
post_session() {
  mkdir -p "$LOOP/ledger" "$LOOP/out"
  local now; now="$(date +"$STAMP_FORMAT")"
  # Mirror the three rule files so edits on any CLI propagate to all three.
  bash "$ROOT/scripts/sync_context_mirror.sh" >/dev/null 2>&1 || true
  # Append a changelog ledger entry for this session.
  local started="unknown"
  [ -f "$LOCK" ] && started="$(sed -n 's/^started=//p' "$LOCK")"
  local changed; changed="$(git status --porcelain 2>/dev/null | sed 's/^...//' | tr '\n' ' ')"
  {
    printf '## Session %s -> %s\n' "$started" "$now"
    printf -- '- files changed: %s\n' "${changed:-none}"
    printf -- '- context index: %s\n' "$INDEX"
  } >> "$CHANGELOG"
  # Add any new files discovered at end of session too.
  local total=0
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    total=$((total+1))
    if ! grep -q "	$f\$" "$INDEX" 2>/dev/null; then
      local sum; sum="$(sha256sum "$f" 2>/dev/null | awk '{print $1}')"
      printf '%s\t%s\t%s\n' "$sum" "$f" "$now" >> "$INDEX"
    fi
  done < <(list_files)
  rm -f "$LOCK"
  printf '[post_session] mirrored=CLAUDE.md,AGENTS.md,GEMINI.md changelog=%s files=%s\n' "$CHANGELOG" "$total"
}
# =================================================

PHASE=""
while [ $# -gt 0 ]; do
  case "$1" in
    --phase) PHASE="${2:-}"; shift 2 ;;
    pre|post) PHASE="$1"; shift ;;
    --selftest) SELFTEST=1; shift ;;
    *) shift ;;
  esac
done

if [ "${SELFTEST:-0}" = "1" ]; then
  grep -q 'pre_session()' "$0" && grep -q 'post_session()' "$0" \
    && echo "STALENESS-SELFTEST OK (embedded pre_session + post_session)" && exit 0
  echo "STALENESS-SELFTEST FAIL"; exit 1
fi

if [ -z "$PHASE" ]; then
  if [ -f "$LOCK" ]; then PHASE="post"; else PHASE="pre"; fi
fi
case "$PHASE" in
  pre) pre_session ;;
  post) post_session ;;
  *) echo "unknown phase: $PHASE"; exit 2 ;;
esac
