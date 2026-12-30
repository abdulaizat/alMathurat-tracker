#!/usr/bin/env bash
# sync_context_mirror.sh — keep CLAUDE.md, AGENTS.md, GEMINI.md byte-identical.
# Editing any one mirrors to the other two.
# Rule: if exactly one differs from the other two, it is the new edit -> copy it to both.
# If all three differ, CLAUDE.md is the source. Missing files are recreated.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
FILES=(CLAUDE.md AGENTS.md GEMINI.md)
sha() { [ -f "$1" ] && sha256sum "$1" | awk '{print $1}' || echo MISSING; }

# Recreate from any existing file if one is missing.
for f in "${FILES[@]}"; do
  if [ ! -f "$f" ]; then
    for g in "${FILES[@]}"; do
      [ -f "$g" ] && cp "$g" "$f" && break
    done
  fi
done

s1="$(sha CLAUDE.md)"; s2="$(sha AGENTS.md)"; s3="$(sha GEMINI.md)"
if [ "$s1" = "$s2" ] && [ "$s2" = "$s3" ]; then
  echo "MIRROR-OK (already identical)"
  exit 0
fi

SRC="CLAUDE.md"
if [ "$s2" != "$s1" ] && [ "$s2" != "$s3" ] && [ "$s1" = "$s3" ]; then
  SRC="AGENTS.md"
elif [ "$s3" != "$s1" ] && [ "$s3" != "$s2" ] && [ "$s1" = "$s2" ]; then
  SRC="GEMINI.md"
fi

for f in "${FILES[@]}"; do
  [ "$f" = "$SRC" ] && continue
  cp "$SRC" "$f"
done
echo "MIRROR-OK (source=$SRC)"
