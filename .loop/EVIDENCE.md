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
| T-027 | optional local CLI build | NOT RUN: host has no Android SDK / JDK 21; CI is primary (plan Section 5.7) | documented |
| T-028 | `gh release view v1.0.0` | Release v1.0.0: `alMathurat-tracker_v1.apk` (2,650,037 bytes) + `.apk.sha256`; CI `apksigner`: v2=true, v3=true | CI verified |
| T-029 | `public/apk-release.json` + `src/data/apkRelease.ts` | size 2650037, sha256 `084effbf...f0a1d94`, release 2026-12-30T10:55:09Z | verified |
| T-030 | `npx vitest run src/components/__tests__/ApkDownloadBanner.test.tsx` | web BM/EN render, hidden on Android (3/3 pass) | unit-tested |
| T-031 | push main (`825ec6f`) -> Deploy to GitHub Pages run `52736119712`; `curl -fsSL https://abdulaizat.github.io/alMathurat-tracker/apk-release.json`; `curl -sIL .../alMathurat-tracker_v1.apk` | HTTP 200 JSON with sha256 `084effbf...`; APK URL 302->200 content-length 2650037; site HTTP 200 | verified live |
| T-032 | `gh release download v1.0.0 ...` | `alMathurat-tracker_v1.apk` 2,650,037 bytes < 10 MB; APK has 8 WOFF2, 0 sw.js, 0 `.so` | verified (host) |
| T-033 | `cd release-artifacts && sha256sum -c alMathurat-tracker_v1.apk.sha256` | `alMathurat-tracker_v1.apk: OK` | verified (host) |
| T-034 | Sideload install on physical Android phone | BLOCKED: no physical Android device in this environment | not executed |
| T-035 | Airplane Mode on-device smoke checklist | BLOCKED: no physical Android device | not executed |
| T-036 | WebApp-to-APK migration on device | BLOCKED: no physical Android device | not executed |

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
