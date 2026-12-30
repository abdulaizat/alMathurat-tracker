#!/usr/bin/env bash
# benchmark_resources.sh — capture build peak RSS, swap delta, wall time, bundle size (PoC-5).
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
mkdir -p .loop/out
LOG=".loop/out/build_rss.log"
BUNDLE_LOG=".loop/out/bundle_size.log"

SWAP_BEFORE=$(awk '/SwapTotal|SwapFree/ {print $2}' /proc/meminfo | tr '\n' ' ')
read -r SWAP_TOTAL_KB SWAP_FREE_KB <<<"$SWAP_BEFORE"
SWAP_USED_BEFORE_KB=$((SWAP_TOTAL_KB - SWAP_FREE_KB))

TIME_BIN="/usr/bin/time"
START_NS=$(date +%s%N)
if [ -x "$TIME_BIN" ]; then
  NODE_OPTIONS="--max-old-space-size=1536 --experimental-global-webcrypto" UV_THREADPOOL_SIZE=4 "$TIME_BIN" -v npm run build > "$LOG" 2>&1
  BUILD_EXIT=$?
else
  START_MS=$(date +%s%3N)
  NODE_OPTIONS="--max-old-space-size=1536 --experimental-global-webcrypto" UV_THREADPOOL_SIZE=4 npm run build > "$LOG" 2>&1
  BUILD_EXIT=$?
  END_MS=$(date +%s%3N)
  echo "Elapsed (wall clock) ms: $((END_MS - START_MS))" >> "$LOG"
fi
END_NS=$(date +%s%N)
WALL_MS=$(( (END_NS - START_NS) / 1000000 ))

read -r SWAP_TOTAL_KB2 SWAP_FREE_KB2 <<<"$(awk '/SwapTotal|SwapFree/ {print $2}' /proc/meminfo | tr '\n' ' ')"
SWAP_USED_AFTER_KB=$((SWAP_TOTAL_KB2 - SWAP_FREE_KB2))
SWAP_DELTA_KB=$((SWAP_USED_AFTER_KB - SWAP_USED_BEFORE_KB))

PEAK_RSS_KB=0
if [ -x "$TIME_BIN" ]; then
  PEAK_RSS_KB=$(grep -E "Maximum resident set size" "$LOG" | tail -1 | awk '{print $NF}')
  [ -z "$PEAK_RSS_KB" ] && PEAK_RSS_KB=0
fi
PEAK_RSS_MIB=$((PEAK_RSS_KB / 1024))

JS_CSS_GZ=0
if [ -d dist/assets ]; then
  JS_CSS_GZ=$(find dist/assets -type f \( -name '*.js' -o -name '*.css' \) -exec cat {} + | gzip -c | wc -c)
fi

echo "--- benchmark summary ---" | tee -a "$LOG"
echo "exit=$BUILD_EXIT" | tee -a "$LOG"
echo "wall_ms=$WALL_MS" | tee -a "$LOG"
echo "peak_rss_mib=$PEAK_RSS_MIB" | tee -a "$LOG"
echo "swap_delta_mib=$((SWAP_DELTA_KB / 1024))" | tee -a "$LOG"
echo "js_css_gzip_bytes=$JS_CSS_GZ" | tee -a "$LOG"
echo "wall_ms=$WALL_MS peak_rss_mib=$PEAK_RSS_MIB swap_delta_mib=$((SWAP_DELTA_KB / 1024)) js_css_gzip_bytes=$JS_CSS_GZ" | tee "$BUNDLE_LOG"

if [ "$BUILD_EXIT" -ne 0 ]; then
  echo "BENCHMARK FAIL: build failed (see $LOG)"
  exit 1
fi
if [ "$PEAK_RSS_MIB" -gt 1200 ]; then
  echo "BENCHMARK WARN: peak RSS ${PEAK_RSS_MIB} MiB exceeds 1200 MiB"
fi
exit 0
