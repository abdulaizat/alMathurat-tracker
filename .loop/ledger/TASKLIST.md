# Step Task List — Implement WebApp-to-APK Plan v1 (T-001..T-036)

- ID: TASKLIST-20261230-180919
- Date/time: 2026-12-30T18:09:19+08:00
- **Tasklist ID**: `TL-ALM-APK-IMPL-20261230-V2`
- **Snapshot**: 31/36 automated tasks PASS; T-027 optional local build not run; T-034..T-036 require a physical Android phone.

## M0 — Pre-flight
- [x] T-001 Verify baseline, Node >= 20 engines, green verify:all
- [x] T-002 .gitignore Android secrets/artifacts
- [x] T-003 Reconcile appVersion via __APP_VERSION__

## M1 — Dual-Target Build
- [x] T-004 vite.config.ts BUILD_TARGET=web|android
- [x] T-005 index.html %BASE_URL%
- [x] T-006 tokens.css relative fonts
- [x] T-007 build:android scripts + scripts/verify_android_build.sh

## M2 — Platform Abstraction & Wiring
- [x] T-008 Install Capacitor 7 deps with Node 20
- [x] T-009 src/platform/bridge.ts
- [x] T-010 src/platform/webBridge.ts
- [x] T-011 src/platform/androidBridge.ts
- [x] T-012 src/platform/backButton.ts
- [x] T-013 PreferencesModal uses platform.exportJsonBackup
- [x] T-014 soundFx + wakeLock delegate to platform
- [x] T-015 BrandFooter external links via platform
- [x] T-016 App.tsx back button/status bar/splash + safe-area CSS
- [x] T-017 Platform unit tests (PoC-3, PoC-4)

## M3 — Capacitor Android Scaffold
- [x] T-018 capacitor.config.ts
- [x] T-019 Scaffold android/ + cap sync (PoC-2)
- [x] T-020 variables.gradle + gradle.properties anti-OOM
- [x] T-021 Manifest, file_paths, MainActivity EdgeToEdge
- [x] T-022 Adaptive icons & splash via @capacitor/assets

## M4 — Signing Keystore
- [x] T-023 Generate PKCS12 keystore in ~/.keys
- [x] T-024 signingConfigs.release + R8 proguard
- [x] T-025 Upload 4 GitHub Actions secrets

## M5 — CI APK Pipeline
- [x] T-026 .github/workflows/build-android-apk.yml
- [ ] T-027 Optional local CLI build (not run: no local Android SDK / JDK 21; CI is primary build host per plan)
- [x] T-028 Push main + tag v1.0.0 -> Release APK + sha256

## M6 — Pages Download CTA
- [x] T-029 public/apk-release.json with real sha256/size
- [x] T-030 ApkDownloadBanner + strings (web-only)
- [x] T-031 Push main, verify live apk-release.json

## M7 — Download & Verify
- [x] T-032 Download APK asset & check filename/size
- [x] T-033 Verify sha256 matches .sha256
- [ ] T-034 Sideload install (physical device — blocked on hardware)

## M8 — On-device Smoke
- [ ] T-035 Airplane Mode smoke checklist (physical device — blocked on hardware)
- [ ] T-036 WebApp-to-APK migration (physical device — blocked on hardware)
