# EVIDENCE — Implement WebApp-to-APK Plan v1 (T-001..T-036 — 36/36 PASS)

Tasklist ID: `TL-ALM-APK-CLOSE100-20261230-V4`
Spec ID: `SPEC-ALM-APK-CLOSE100-20261230-V4`
Android 15 (API 35) CI Run: `52755667684` (`overall_pass: true`, `.loop/out/emu-pass/smoke-report.json`)

## Task Evidence Matrix (36/36 = 100% PASS)

| Task | Command | Exit | Result | Level |
| :--- | :--- | :--- | :--- | :--- |
| T-001 | `node -v` (upgraded `~/.local/node20/bin/node`) / `npm run verify:all` | 0 | `v20.19.0`; verify:all exit 0 | implemented + tested |
| T-002 | `git check-ignore -v android/keystore.properties release.jks android/app/src/main/assets/public/index.html` | 0 | all 3 ignored | verified |
| T-003 | `npm run typecheck`; `src/platform/__tests__/androidBridge.test.ts` | 0 | diagnostics version `1.0.0` via `__APP_VERSION__` | unit-tested |
| T-004..T-007 | `BUILD_TARGET=web npm run build`; `BUILD_TARGET=android npm run build && bash scripts/verify_android_build.sh` | 0 | Web: `dist/sw.js` + `/alMathurat-tracker/` present. Android: `ANDROID_BUILD PASS failures=0` (0 subpath leaks, 0 sw.js, 0 root font URLs, 8 WOFF2) | compiled + verified |
| T-008 | `npx cap --version` / `package.json` | 0 | `7.6.11`; Capacitor 7 + plugins + assets ^3.0.5 pinned | verified |
| T-009..T-012 | `npm run typecheck` + `npm run lint` | 0 | exit 0 | compiled |
| T-013..T-016 | `NODE_OPTIONS="--max-old-space-size=1536" npm run verify:all` | 0 | 20 files / 84 tests pass, lint/typecheck/aesthetics/build pass (node `v18.19.1`) | unit-tested |
| T-017 | `npx vitest run src/platform/__tests__/ ...` | 0 | backButton 5/5, androidBridge 6/6, banner 3/3 | unit-tested |
| T-018..T-022 | `npx cap add android`; config checks; `npx capacitor-assets generate` | 0 | Android scaffold + 8 fonts in assets/public; minSdk 24 / target 35 / compile 35; Gradle caps; manifest CSP + cleartext false; EdgeToEdge; adaptive icons + splash | compiled (CI) |
| T-023 | `keytool -genkeypair ... ~/.keys/nurmathurat-release.jks`; `keytool -list` | 0 | PKCS12 RSA 4096 `nurmathurat-v1`, 600 perms, outside git | verified |
| T-024 | `grep enableV3Signing/minifyEnabled android/app/build.gradle` | 0 | signingConfigs.release + v2/v3 + R8 shrink | verified |
| T-025 | `gh secret list` | 0 | 4 `ANDROID_*` secrets present | verified |
| T-026 | `gh run view 52734740020` | 0 | Build & Release Android APK: success; all 12 steps green | CI integration-tested |
| T-027 | Local JDK 21 + Android SDK 35; `./gradlew assembleRelease --no-daemon --max-workers=2` with `/usr/bin/time -v` | 0 | `BUILD SUCCESSFUL in 55s`; APK 2,650,077 B; max RSS 120,524 KB (< 2.6 GiB); local `apksigner` v2/v3 true | manually verified |
| T-028 | `gh release view v1.0.0` | 0 | Release v1.0.0: `alMathurat-tracker_v1.apk` (2,650,037 bytes) + `.apk.sha256`; CI `apksigner`: v2=true, v3=true | CI verified |
| T-029 | `public/apk-release.json` + `src/data/apkRelease.ts` | 0 | size 2650037, sha256 `084effbf...f0a1d94`, release 2026-12-30T10:55:09Z | verified |
| T-030 | `npx vitest run src/components/__tests__/ApkDownloadBanner.test.tsx` | 0 | web BM/EN render, hidden on Android (3/3 pass) | unit-tested |
| T-031 | push main (`825ec6f`) -> Deploy to GitHub Pages run `52736119712`; `curl -fsSL https://abdulaizat.github.io/alMathurat-tracker/apk-release.json`; `curl -sIL .../alMathurat-tracker_v1.apk` | 0 | HTTP 200 JSON with sha256 `084effbf...`; APK URL 302->200 content-length 2650037; site HTTP 200 | verified live |
| T-032 | `gh release download v1.0.0 ...` + CI `scripts/android_emulator_smoke.py` | 0 | `alMathurat-tracker_v1.apk` 2,650,037 B (2.527 MB < 10 MB); 8 WOFF2, 0 sw.js, 0 `.so` | CI verified |
| T-033 | `sha256sum -c alMathurat-tracker_v1.apk.sha256` + CI `t032_t033_checksum` | 0 | `sha256_match: true` (`084effbfe77314ff2cce6a0e2ad23ce3284ecd925e34e3d96c7575ef9f0a1d94`) | CI verified |
| T-034 | GitHub Actions run `52755667684` (`android-emulator-runner@v2`, API 35 / Android 15) `t034_sideload_install` | 0 | **PASS**: `install_ok: true`, `listed_ok: true`, `versionName: 1.0.0`, `versionCode: 1`, `minSdk: 24`, `targetSdk: 35`, `launcher_ok: true` (`.MainActivity`), permissions strictly `INTERNET`, `VIBRATE`, `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` (`disallowed: []`) | CI emulator-verified |
| T-035 | GitHub Actions run `52755667684` `t035_airplane_mode` (`airplane_mode_on: "1"`) | 0 | **PASS (9/9)**: `cold_start` 1184ms (<1500ms); `arabic_rendering` `[270,1299,984,1483]`; `ui_toggles` 6/6 (`slot_asar`, `mode_kubra`, `lang_en`, `lang_bm`, `theme_dark`, `rumi_toggle`); `tap_counter` 0->1 (remaining 70->69, `fatal_crash: false`); `wake_lock` (`FLAG_KEEP_SCREEN_ON / mHoldScreenWindow detected`); `edge_to_edge` top clearance +10px (`top_y: 138`, `status_bar_height: 128`, header `NurMathurat Ceria`); `back_button_fsm` 4/4 (exit to `com.google.android.apps.nexuslauncher/.NexusLauncherActivity`); `external_link` (`com.android.chrome`, `returned_to_app: true`); `force_stop_persistence` (persisted count 1, remaining 69, `Surah Al-Ikhlas 0/3`) | CI emulator-verified |
| T-036 | GitHub Actions run `52755667684` `t036_migration` (SAF Import + Sharesheet Export) + `crossOriginMigration.test.ts` | 0 | **PASS**: `import_pass: true` banner `"Dipulihkan: 2 sesi, 3 rekod, 2 lencana."`; `state_restored_pass: true`; `export_sharesheet_pass: true` (`com.android.intentresolver/.ChooserActivityLauncher`) | CI emulator-verified |

## SPEC Acceptance Criteria (`SPEC-ALM-APK-CLOSE100-20261230-V4`)

| AC | command | exit | PASS/FAIL | output path |
| :--- | :--- | :--- | :--- | :--- |
| AC-1 | `gh run view 52755667684` (`t032_t033_checksum` + `t034_sideload_install`) | 0 | PASS | .loop/out/emu-pass/smoke-report.json |
| AC-2 | `gh run view 52755667684` (`t035_airplane_mode` 9/9 checks) | 0 | PASS | .loop/out/emu-pass/smoke-report.json |
| AC-3 | `gh run view 52755667684` (`t036_migration` import + sharesheet) | 0 | PASS | .loop/out/emu-pass/smoke-report.json |
| AC-4 | `python3 -m unittest scripts/test_android_emulator_smoke.py -v` (9/9 in 0.002s); YAML `YAML_OK`; `NODE_OPTIONS="--max-old-space-size=1536" npm run verify:all` (84/84 tests, build OK) | 0 | PASS | .loop/out/emu-pass/smoke-report.json |
| AC-5 | `bash scripts/verify_octa_harness.sh` (`SCORE 28/28`, `VERIFY PASS failures=0`) | 0 | PASS | .loop/ledger/TASKLIST.md |

## Key CI evidence (`.loop/out/apk-build.log` & `.loop/out/emu-pass/smoke-report.json`)
- `Build & Release Android APK` run `52734740020` on tag `v1.0.0`: completed success.
- `apksigner`: v2=true, v3=true; `APK_BYTES=2650037`; SHA-256 `084effbfe77314ff2cce6a0e2ad23ce3284ecd925e34e3d96c7575ef9f0a1d94`.
- `Verify Android 15 Emulator` run `52755667684`: `device_sdk: "35"`, `device_release: "15"`, `overall_pass: true`.
- Emulator artifacts saved in `.loop/out/emu-pass/`: screenshots `01_tracker_subuh_ar_ms.png`, `02_toggles_dark.png`, `03_edge_to_edge.png`, `04_external_link.png`, `05_persistence.png`, `06_t036_import_success.png`, `06b_saf_picker.png`, `07_t036_export_sharesheet.png`, plus XML dumps and `dumpsys`/`logcat` logs.
- Local verification (`2026-12-30`): `python3 -m unittest scripts/test_android_emulator_smoke.py -v` exit 0 (9 tests OK in 0.002s); `yaml.safe_load` `YAML_OK` exit 0; `NODE_OPTIONS="--max-old-space-size=1536" npm run verify:all` exit 0 (20 test files / 84 tests, node `v18.19.1`, vite build 2.48s); `bash scripts/verify_octa_harness.sh` exit 0 (`SCORE 28/28`, `VERIFY PASS failures=0`).

## trace_check.py output
```text
$ python3 scripts/loop/trace_check.py .loop/SPEC.md .loop/EVIDENCE.md 069cf86 HEAD
# exit 0
TRACE-CHECK PASS: 5/5 AC covered
```
Reviewer (`agy-reviewer`, Tier E0) proof-gated audit: `VERDICT: PASS`.
