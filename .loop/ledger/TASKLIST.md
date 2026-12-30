# Step Task List — Implement WebApp-to-APK Plan v1 (T-001..T-036)

- **Tasklist ID**: `TL-ALM-APK-IMPL-20261230-V2`
- **Created**: `2026-12-30T18:09:19+08:00`

## M0 — Pre-flight
- [ ] T-001 Verify baseline, Node >= 20 engines, green verify:all
- [ ] T-002 .gitignore Android secrets/artifacts
- [ ] T-003 Reconcile appVersion via __APP_VERSION__

## M1 — Dual-Target Build
- [ ] T-004 vite.config.ts BUILD_TARGET=web|android
- [ ] T-005 index.html %BASE_URL%
- [ ] T-006 tokens.css relative fonts
- [ ] T-007 build:android scripts + scripts/verify_android_build.sh

## M2 — Platform Abstraction & Wiring
- [ ] T-008 Install Capacitor 7 deps with Node 20
- [ ] T-009 src/platform/bridge.ts
- [ ] T-010 src/platform/webBridge.ts
- [ ] T-011 src/platform/androidBridge.ts
- [ ] T-012 src/platform/backButton.ts
- [ ] T-013 PreferencesModal uses platform.exportJsonBackup
- [ ] T-014 soundFx + wakeLock delegate to platform
- [ ] T-015 BrandFooter external links via platform
- [ ] T-016 App.tsx back button/status bar/splash + safe-area CSS
- [ ] T-017 Platform unit tests (PoC-3, PoC-4)

## M3 — Capacitor Android Scaffold
- [ ] T-018 capacitor.config.ts
- [ ] T-019 Scaffold android/ + cap sync (PoC-2)
- [ ] T-020 variables.gradle + gradle.properties anti-OOM
- [ ] T-021 Manifest, file_paths, MainActivity EdgeToEdge
- [ ] T-022 Adaptive icons & splash via @capacitor/assets

## M4 — Signing Keystore
- [ ] T-023 Generate PKCS12 keystore in ~/.keys
- [ ] T-024 signingConfigs.release + R8 proguard
- [ ] T-025 Upload 4 GitHub Actions secrets

## M5 — CI APK Pipeline
- [ ] T-026 .github/workflows/build-android-apk.yml
- [ ] T-027 Optional local CLI build (documented, CI primary)
- [ ] T-028 Push main + tag v1.0.0 -> Release APK + sha256

## M6 — Pages Download CTA
- [ ] T-029 public/apk-release.json with real sha256/size
- [ ] T-030 ApkDownloadBanner + strings (web-only)
- [ ] T-031 Push main, verify live apk-release.json

## M7 — Download & Verify
- [ ] T-032 Download APK asset & check filename/size
- [ ] T-033 Verify sha256 matches .sha256
- [ ] T-034 Sideload install (physical device — blocked on hardware)

## M8 — On-device Smoke
- [ ] T-035 Airplane Mode smoke checklist (physical device — blocked on hardware)
- [ ] T-036 WebApp-to-APK migration (physical device — blocked on hardware)
