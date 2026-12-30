#!/usr/bin/env bash
# backup_ledger.sh — snapshot tracked source files into .loop/backups/<id>/
# Manifest: .loop/backups/<id>/manifest.tsv (sha256 \t path). Also logs to ledger.
# Optimized for low-RAM/4-core laptops: prunes heavy dirs and copies/hashes in batch.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
ID="${1:-$(date +%Y%m%d-%H%M%S)}"
BD=".loop/backups/$ID"
mkdir -p "$BD/files"
: > "$BD/manifest.tsv"

TMP_LIST="$(mktemp)"
trap 'rm -f "$TMP_LIST"' EXIT

find . \
  \( -path './.git' -o -path './.loop' \
     -o -name 'node_modules' -o -name '.venv' -o -name 'venv' \
     -o -name 'build' -o -name 'dist' -o -name '__pycache__' \
     -o -name '.next' -o -name '.cache' -o -name 'target' \) -prune \
  -o -type f -print 2>/dev/null | sed 's|^\./||' | sort > "$TMP_LIST"

if [ -s "$TMP_LIST" ]; then
  tar -cf - -T "$TMP_LIST" 2>/dev/null | tar -xf - -C "$BD/files"
  xargs -r -d '\n' sha256sum < "$TMP_LIST" 2>/dev/null \
    | awk '{ sp=index($0, "  "); if (sp>0) printf "%s\t%s\n", substr($0,1,sp-1), substr($0,sp+2) }' \
    > "$BD/manifest.tsv"
fi

echo "$ID" > .loop/backups/LATEST
mkdir -p .loop/ledger
printf '## Backup %s at %s\n' "$ID" "$(date +%Y-%m-%dT%H:%M:%S)" >> .loop/ledger/BACKUP.md
echo "BACKUP-OK id=$ID files=$(wc -l < "$BD/manifest.tsv")"
