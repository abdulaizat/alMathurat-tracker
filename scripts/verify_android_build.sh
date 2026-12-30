#!/usr/bin/env bash
# verify_android_build.sh — PoC-1 automated verification for BUILD_TARGET=android output.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
FAIL=0
fail() { echo "FAIL: $1"; FAIL=$((FAIL + 1)); }
pass() { echo "PASS: $1"; }

if [ ! -f dist/index.html ]; then
  echo "FAIL: dist/index.html missing (run: npm run build:android)"
  exit 1
fi

if grep -q '/alMathurat-tracker/' dist/index.html; then
  fail "subpath leak /alMathurat-tracker/ in dist/index.html"
else
  pass "no subpath leak in dist/index.html"
fi

if find dist -maxdepth 2 -type f \( -name 'sw.js' -o -name 'workbox-*.js' \) | grep -q .; then
  fail "service worker files present in Android dist/"
else
  pass "zero sw.js / workbox files in Android dist/"
fi

if grep -rEn "url\(['\"]?/fonts/" dist/assets/*.css 2>/dev/null | grep -q .; then
  fail "root-absolute /fonts/ URL leaked into Android CSS"
else
  pass "no root-absolute /fonts/ URL in Android CSS"
fi

FONT_COUNT=$(find dist/fonts -maxdepth 1 -name '*.woff2' 2>/dev/null | wc -l | tr -d ' ')
if [ "$FONT_COUNT" -eq 8 ]; then
  pass "8 WOFF2 font files present in dist/fonts/"
else
  fail "expected 8 WOFF2 fonts in dist/fonts/, found $FONT_COUNT"
fi

if [ -f dist/apk-release.json ]; then
  pass "apk-release.json copied into dist/"
else
  fail "dist/apk-release.json missing"
fi

echo "ANDROID_BUILD $([ $FAIL -eq 0 ] && echo PASS || echo FAIL) failures=$FAIL"
exit $FAIL
