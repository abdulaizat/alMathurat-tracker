#!/usr/bin/env bash
# verify_aesthetics_tokens.sh — automated design token & typography audit (PoC-4).
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
FAIL=0
fail() { echo "FAIL: $1"; FAIL=$((FAIL + 1)); }
pass() { echo "PASS: $1"; }

TOKENS="src/styles/tokens.css"
MOTION="src/styles/motion.css"
GLOBAL="src/styles/global.css"

# 1. Banned generic fonts in app source and styles.
for banned in "Inter" "Roboto" "Arial" "Space Grotesk"; do
  if grep -rqE "font-family:[^;]*['\"]?${banned}(['\"]|,|;|\s)" src/ 2>/dev/null; then
    fail "banned font found in src/: $banned"
  else
    pass "no banned font: $banned"
  fi
done

# 2. Distinctive fonts declared via @font-face.
for font in "Fredoka" "Nunito" "Scheherazade New"; do
  if grep -q "font-family: '${font}'" "$TOKENS"; then
    pass "@font-face declared: $font"
  else
    fail "@font-face missing: $font"
  fi
done

# 3. Self-hosted WOFF2 files exist.
if [ "$(find public/fonts -name '*.woff2' | wc -l)" -ge 3 ]; then
  pass "self-hosted woof2 fonts present"
else
  fail "self-hosted woof2 fonts missing"
fi

# 4. Subuh and Asar token pairs.
for sel in ":root[data-slot='subuh']" ":root[data-slot='asar']"; do
  if grep -Fq "$sel" "$TOKENS"; then pass "theme scope $sel"; else fail "theme scope missing: $sel"; fi
done
for token in --bg-sky-top --bg-sky-mid --bg-sky-bot --brand-primary --brand-accent --ink-primary --ink-arabic --ring-fill --border-card --shadow-card; do
  count=$(grep -cE "^\s*${token}:" "$TOKENS")
  if [ "$count" -ge 2 ]; then pass "token defined for both slots: $token"; else fail "token missing one slot: $token ($count)"; fi
done

# 5. Arabic typography rules: rtl, line-height >= 2.1, overflow visible.
if grep -q "direction: rtl" "$GLOBAL" && grep -q "line-height: 2.2" "$GLOBAL" && grep -q "overflow: visible" "$GLOBAL"; then
  pass "Arabic RTL line-height 2.2 overflow visible"
else
  fail "Arabic typography rules missing"
fi

# 6. Reduced motion support.
if grep -q "prefers-reduced-motion: reduce" "$MOTION"; then
  pass "prefers-reduced-motion rule present"
else
  fail "prefers-reduced-motion rule missing"
fi

# 7. No purple-gradient SaaS cliche.
if grep -rqiE "linear-gradient\([^)]*(purple|#[89a-f][0-9a-f]?[0-9a-f]?[0-9a-f]?ff.*#)" src/styles/ 2>/dev/null; then
  fail "possible purple gradient cliche"
else
  pass "no purple-gradient SaaS cliche"
fi

# 8. Touch target token >= 48px.
if grep -q -- "--tap-min: 48px" "$TOKENS"; then pass "tap-min 48px token"; else fail "tap-min 48px token missing"; fi

echo "AESTHETICS $([ $FAIL -eq 0 ] && echo PASS || echo FAIL) failures=$FAIL"
exit $FAIL
