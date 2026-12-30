# EVIDENCE — Implement WebApp-to-APK Plan v1 (T-001..T-036)

Tasklist ID: `TL-ALM-APK-IMPL-20261230-V2`

| Task | Command | Result | Level |
| :--- | :--- | :--- | :--- |
| T-001 | `node -v` (upgraded `~/.local/node20/bin/node`) / `npm run verify:all` | `v20.19.0`; verify:all exit 0 | implemented + tested |
| T-002 | `git check-ignore -v android/keystore.properties release.jks android/app/src/main/assets/public/index.html` | all 3 ignored | verified |
| T-003 | `npm run typecheck`; `src/platform/__tests__/androidBridge.test.ts` | diagnostics version `1.0.0` via `__APP_VERSION__` | unit-tested |
| T-004..T-007 | `BUILD_TARGET=web npm run build`; `BUILD_TARGET=android npm run build && bash scripts/verify_android_build.sh` | Web: `dist/sw.js` + `/alMathurat-tracker/` present. Android: `ANDROID_BUILD PASS failures=0` (0 subpath leaks, 0 sw.js, 0 root font URLs, 8 WOFF2) | compiled + verified |
| T-008 | `npx cap --version` / `package.json` | `7.6.11`; Capacitor 7 + plugins + assets ^3.0.5 pinned | verified |
| T-009..T-012 | `npm run typecheck` + `npm run lint` | exit 0 | compiled |
| T-013..T-016 | `npm run verify:all` | 82 tests pass, lint/typecheck/aesthetics/build pass | unit-tested |
| T-017 | `npx vitest run src/platform/__tests__/ ...` | backButton 5/5, androidBridge 6/6, banner 3/3 | unit-tested |
| T-018..T-022 | `npx cap add android`; config checks; `npx capacitor-assets generate` | Android scaffold + 8 fonts in assets/public; minSdk 24 / target 35 / compile 35; Gradle caps; manifest CSP + cleartext false; EdgeToEdge; adaptive icons + splash | compiled (CI) |
| T-023 | `keytool -genkeypair ... ~/.keys/nurmathurat-release.jks`; `keytool -list` | PKCS12 RSA 4096 `nurmathurat-v1`, 600 perms, outside git | verified |
| T-024 | `grep enableV3Signing/minifyEnabled android/app/build.gradle` | signingConfigs.release + v2/v3 + R8 shrink | verified |
| T-025 | `gh secret list` | 4 `ANDROID_*` secrets present | verified |
| T-026 | `gh run view 52734740020` | Build & Release Android APK: success; all 12 steps green | CI integration-tested |
| T-027 | Local JDK 21 + Android SDK 35; `./gradlew assembleRelease --no-daemon --max-workers=2` with `/usr/bin/time -v` | `BUILD SUCCESSFUL in 55s`; APK 2,650,077 B; max RSS 120,524 KB (< 2.6 GiB); local `apksigner` v2/v3 true | manually verified |
| T-028 | `gh release view v1.0.0` | Release v1.0.0: `alMathurat-tracker_v1.apk` (2,650,037 bytes) + `.apk.sha256`; CI `apksigner`: v2=true, v3=true | CI verified |
| T-029 | `public/apk-release.json` + `src/data/apkRelease.ts` | size 2650037, sha256 `084effbf...f0a1d94`, release 2026-12-30T10:55:09Z | verified |
| T-030 | `npx vitest run src/components/__tests__/ApkDownloadBanner.test.tsx` | web BM/EN render, hidden on Android (3/3 pass) | unit-tested |
| T-031 | push main (`825ec6f`) -> Deploy to GitHub Pages run `52736119712`; `curl -fsSL https://abdulaizat.github.io/alMathurat-tracker/apk-release.json`; `curl -sIL .../alMathurat-tracker_v1.apk` | HTTP 200 JSON with sha256 `084effbf...`; APK URL 302->200 content-length 2650037; site HTTP 200 | verified live |
| T-032 | `gh release download v1.0.0 ...` | `alMathurat-tracker_v1.apk` 2,650,037 bytes < 10 MB; APK has 8 WOFF2, 0 sw.js, 0 `.so` | verified (host) |
| T-033 | `cd release-artifacts && sha256sum -c alMathurat-tracker_v1.apk.sha256` | `alMathurat-tracker_v1.apk: OK` | verified (host) |
| T-034 | Sideload install on Android phone | BLOCKED: no USB device; emulator/system-image download from dl.google.com measured ~150 KB/s (hours) and was stopped. APK verified: applicationId `io.github.abdulaizat.almathurat`, versionName 1.0.0, versionCode 1, minSdk 24, targetSdk 35, apksigner v2/v3 true | blocked on hardware |
| T-035 | On-device Airplane Mode smoke | BLOCKED on phone. Static gates PASS: `apkanalyzer manifest permissions` = INTERNET, VIBRATE, DYNAMIC_RECEIVER_NOT_EXPORTED only; `usesCleartextTraffic=false`; CSP `connect-src none`; 8 fonts, 0 sw.js, 0 .so | blocked on hardware |
| T-036 | On-device migration | BLOCKED on phone. Automated `src/storage/__tests__/crossOriginMigration.test.ts` PASS 2/2 (WebApp export -> empty APK origin -> import restores exact sessions, streaks, badges, prefs) | logic unit-tested; device blocked |

## Key CI evidence (`.loop/out/apk-build.log`)
- `Build & Release Android APK` run `52734740020` on tag `v1.0.0`: completed success.
- `Verifies`
- `Verified using v2 scheme (APK Signature Scheme v2): true`
- `Verified using v3 scheme (APK Signature Scheme v3): true`
- `APK_BYTES=2650037`
- `alMathurat-tracker_v1.apk: OK`
- Release assets: `alMathurat-tracker_v1.apk` (2,650,037 B), `alMathurat-tracker_v1.apk.sha256` (92 B).
- SHA-256: `084effbfe77314ff2cce6a0e2ad23ce3284ecd925e34e3d96c7575ef9f0a1d94`.
- APK contents: 8 WOFF2 fonts, 0 `sw.js`/workbox, 0 native `.so`, CSP meta present, relative `../fonts/*.woff2` CSS URLs, zero `/alMathurat-tracker/` subpath text.

## Closure session additions (2026-12-30T19:10+08:00)
- Local toolchain installed outside repo: `~/.local/jdk21` (Temurin 21.0.13.1), `~/Android/Sdk` (platform-tools, platforms;android-35, build-tools;35.0.0).
- Local release APK: `BUILD SUCCESSFUL in 55s`, `Maximum resident set size (kbytes): 120524`, size 2,650,077 B, SHA-256 `4eb0c786...b20662`, apksigner v2/v3 true.
- Downloaded release APK re-verified locally with `apkanalyzer` and `apksigner`: manifest permissions `android.permission.INTERNET`, `android.permission.VIBRATE`, `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; allowBackup=true; usesCleartextTraffic=false; v2/v3 true.
- Emulator attempt stopped: `dl.google.com` download ~150 KB/s; system image + emulator (~1.7 GB) would take hours and risk stale/hang. No USB Android device present.
- New automated test: `src/storage/__tests__/crossOriginMigration.test.ts` (T-036 logic) PASS.
- `npm run verify:all` exit 0; eslint ignores `android` and `release-artifacts` build folders.
