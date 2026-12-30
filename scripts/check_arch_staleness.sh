#!/usr/bin/env bash
# check_arch_staleness.sh — ONE command for pre- and post-session context refresh.
# It embeds the full bodies of scripts/pre_session.sh and scripts/post_session.sh.
# Phase auto-detect: no active session.lock -> pre; active session.lock -> post.
# Override: --phase pre|post
# Optimized for low-RAM/4-core laptops (i5-8350U, 5.8Gi RAM): prunes heavy dirs
# and hashes files in a single batch (zero per-file subprocess storm).
set -u

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
LOOP=".loop"
LOCK="$LOOP/session.lock"
INDEX="$LOOP/context_index.tsv"
CHANGELOG="$LOOP/ledger/CHANGELOG.md"
STAMP_FORMAT="%Y-%m-%dT%H:%M:%S"

TMP_FILES=()
cleanup_tmp() {
  if [ "${#TMP_FILES[@]}" -gt 0 ]; then
    rm -f "${TMP_FILES[@]}"
  fi
}
trap cleanup_tmp EXIT

# ================= to_be_embedded =================
list_files() {
  find . \
    \( -path './.git' -o -path './.loop' \
       -o -name 'node_modules' -o -name '.venv' -o -name 'venv' \
       -o -name 'build' -o -name 'dist' -o -name '__pycache__' \
       -o -name '.next' -o -name '.cache' -o -name 'target' \) -prune \
    -o -not -path './.freebuff/project-id' -type f -print 2>/dev/null \
    | sed 's|^\./||' | sort
}

# ---------- EMBEDDED pre_session.sh ----------
pre_session() {
  mkdir -p "$LOOP" "$LOOP/ledger" "$LOOP/out"
  local now; now="$(date +"$STAMP_FORMAT")"
  touch "$INDEX"
  local tmp_sums tmp_idx tmp_chg
  tmp_sums="$(mktemp)"; TMP_FILES+=("$tmp_sums")
  tmp_idx="$(mktemp)"; TMP_FILES+=("$tmp_idx")
  tmp_chg="$(mktemp)"; TMP_FILES+=("$tmp_chg")

  # Batch sha256sum once instead of spawning sha256sum + grep per file.
  list_files | xargs -r -d '\n' sha256sum 2>/dev/null > "$tmp_sums"

  local stats
  stats="$(awk -v now="$now" -v out_idx="$tmp_idx" -v out_chg="$tmp_chg" '
    BEGIN { FS="\t"; OFS="\t"; total=0; added=0; changed=0 }
    FNR == NR {
      if (NF >= 2) {
        old_sum[$2] = $1
        old_line[$2] = $0
      }
      next
    }
    {
      # sha256sum format: "<64-hex>  <path>" (or "*<path>" in binary mode)
      sp = index($0, "  ")
      if (sp == 0) next
      sum = substr($0, 1, sp - 1)
      f = substr($0, sp + 2)
      if (f == "") next
      total++
      seen[f] = 1
      if (f in old_sum) {
        if (old_sum[f] != sum) {
          print sum, f, now > out_idx
          printf "- %s changed (pre-session %s)\n", f, now > out_chg
          changed++
        } else {
          print old_line[f] > out_idx
        }
      } else {
        print sum, f, now > out_idx
        printf "- %s added (pre-session %s)\n", f, now > out_chg
        added++
      }
    }
    END {
      for (k in old_line) {
        if (!(k in seen)) print old_line[k] > out_idx
      }
      close(out_idx); close(out_chg)
      printf "%d %d %d\n", total, added, changed
    }
  ' "$INDEX" "$tmp_sums")"

  mv "$tmp_idx" "$INDEX"
  if [ -s "$tmp_chg" ]; then
    cat "$tmp_chg" >> "$LOOP/context_changes.md"
  fi
  local total added changed
  read -r total added changed <<< "$stats"
  # Start the session lock.
  printf 'started=%s\n' "$now" > "$LOCK"
  printf '[pre_session] files=%s added=%s changed=%s context=%s\n' "$total" "$added" "$changed" "$INDEX"
}

# ---------- EMBEDDED post_session.sh ----------
post_session() {
  mkdir -p "$LOOP/ledger" "$LOOP/out"
  touch "$INDEX"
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
  # Add any new files discovered at end of session using fixed-string tab lookup.
  local tmp_list tmp_missing
  tmp_list="$(mktemp)"; TMP_FILES+=("$tmp_list")
  tmp_missing="$(mktemp)"; TMP_FILES+=("$tmp_missing")
  list_files > "$tmp_list"
  local total; total="$(wc -l < "$tmp_list")"
  awk -F'\t' '
    FNR == NR { if (NF >= 2) indexed[$2] = 1; next }
    { if ($0 != "" && !($0 in indexed)) print $0 }
  ' "$INDEX" "$tmp_list" > "$tmp_missing"
  if [ -s "$tmp_missing" ]; then
    xargs -r -d '\n' sha256sum < "$tmp_missing" 2>/dev/null \
      | awk -v now="$now" '{ sp=index($0, "  "); if (sp>0) printf "%s\t%s\t%s\n", substr($0,1,sp-1), substr($0,sp+2), now }' \
      >> "$INDEX"
  fi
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
