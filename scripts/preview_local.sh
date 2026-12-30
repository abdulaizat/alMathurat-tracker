#!/usr/bin/env bash
# preview_local.sh — serve dist/ at http://localhost:4173/alMathurat-tracker/ with SPA fallback.
# Usage: bash scripts/preview_local.sh [--smoke]
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PORT="${PORT:-4173}"
BASE="/alMathurat-tracker/"

if [ ! -f dist/index.html ]; then
  echo "[preview] dist/ missing, building..."
  npm run build >/dev/null
fi

cat > /tmp/nmc_preview_server.py <<'PY'
import http.server, os, posixpath, sys, urllib.parse

ROOT = os.environ["PREVIEW_ROOT"]
BASE = "/alMathurat-tracker/"

class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        parsed = urllib.parse.urlparse(path).path
        if parsed.startswith(BASE):
            rel = parsed[len(BASE):]
        elif parsed == "/alMathurat-tracker":
            rel = ""
        else:
            rel = parsed.lstrip("/")
        clean = posixpath.normpath("/" + rel).lstrip("/")
        full = os.path.join(ROOT, clean)
        if os.path.isdir(full):
            return os.path.join(full, "index.html")
        if not os.path.exists(full):
            # SPA fallback
            return os.path.join(ROOT, "index.html")
        return full

    def log_message(self, fmt, *args):
        pass

port = int(sys.argv[1])
http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
PY

export PREVIEW_ROOT="$ROOT/dist"

if [ "${1:-}" = "--smoke" ]; then
  python3 /tmp/nmc_preview_server.py "$PORT" &
  SERVER_PID=$!
  trap 'kill $SERVER_PID 2>/dev/null || true' EXIT
  for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null "http://127.0.0.1:${PORT}${BASE}" 2>/dev/null; then break; fi
    sleep 0.2
  done
  CODE=$(curl -s -o /tmp/nmc_preview_index.html -w "%{http_code}" "http://127.0.0.1:${PORT}${BASE}")
  if [ "$CODE" != "200" ]; then echo "[preview] SMOKE FAIL http=$CODE"; exit 1; fi
  if ! grep -q "<title>NurMathurat Ceria" /tmp/nmc_preview_index.html; then
    echo "[preview] SMOKE FAIL: index.html missing title"; exit 1
  fi
  # Check asset paths respect base path.
  ASSET=$(grep -oE 'src="[^"]+\.js"' /tmp/nmc_preview_index.html | head -1 | sed 's/src="//;s/"//')
  if [ -n "$ASSET" ]; then
    case "$ASSET" in
      /alMathurat-tracker/*) ;;
      *) echo "[preview] SMOKE FAIL: asset not under base path: $ASSET"; exit 1 ;;
    esac
    ACODE=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${PORT}${ASSET}")
    if [ "$ACODE" != "200" ]; then echo "[preview] SMOKE FAIL: asset http=$ACODE"; exit 1; fi
  fi
  echo "[preview] SMOKE PASS http=200 base=${BASE} asset=${ASSET}"
  kill "$SERVER_PID" 2>/dev/null || true
  exit 0
fi

echo "[preview] serving ${ROOT}/dist at http://localhost:${PORT}${BASE}"
python3 /tmp/nmc_preview_server.py "$PORT"
