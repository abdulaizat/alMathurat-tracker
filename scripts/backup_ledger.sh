#!/usr/bin/env bash
# backup_ledger.sh — snapshot tracked source files into .loop/backups/<id>/
# Manifest: .loop/backups/<id>/manifest.tsv (sha256 \t path). Also logs to ledger.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
ID="${1:-$(date +%Y%m%d-%H%M%S)}"
BD=".loop/backups/$ID"
mkdir -p "$BD/files"
: > "$BD/manifest.tsv"
while IFS= read -r f; do
  [ -z "$f" ] && continue
  case "$f" in .loop/*|.git/*) continue ;; esac
  mkdir -p "$BD/files/$(dirname "$f")"
  cp "$f" "$BD/files/$f" 2>/dev/null || continue
  printf '%s\t%s\n' "$(sha256sum "$f" | awk '{print $1}')" "$f" >> "$BD/manifest.tsv"
done < <(find . -not -path './.git/*' -not -path './.loop/*' -type f | sed 's|^\./||' | sort)
echo "$ID" > .loop/backups/LATEST
mkdir -p .loop/ledger
printf '## Backup %s at %s\n' "$ID" "$(date +%Y-%m-%dT%H:%M:%S)" >> .loop/ledger/BACKUP.md
echo "BACKUP-OK id=$ID files=$(wc -l < "$BD/manifest.tsv")"
