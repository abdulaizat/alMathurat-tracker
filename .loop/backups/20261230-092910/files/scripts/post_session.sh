#!/usr/bin/env bash
# post_session.sh — delegate to the embedded post-session logic in check_arch_staleness.sh
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
exec bash "$ROOT/scripts/check_arch_staleness.sh" --phase post
