# Step Task List — 100%/100% Closure of WebApp-to-APK Plan v1 (36/36)

- ID: TASKLIST-20261230-195700
- Date/time: 2026-12-30T19:57:00+08:00
- **Tasklist ID**: `TL-ALM-APK-CLOSE100-20261230-V4`
- **Target**: 36/36 (100%) tasks in `docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md` closed with empirical tool/CI evidence.

## Baseline Tasks (Already Verified PASS — 33/36)
- [x] T-001..T-007 M0–M1: Pre-flight hygiene, `__APP_VERSION__`, `BUILD_TARGET=web|android`, `%BASE_URL%`, relative fonts, `scripts/verify_android_build.sh`
- [x] T-008..T-017 M2: Capacitor 7 deps, `PlatformBridge` (`webBridge`, `androidBridge`, `backButton`), modal/haptics/wakeLock/footer/App wiring, unit tests
- [x] T-018..T-022 M3: `capacitor.config.ts`, `android/` scaffold, SDK 24/35/35, anti-OOM `gradle.properties`, hardened `AndroidManifest.xml`, `MainActivity` EdgeToEdge, adaptive icons & splash
- [x] T-023..T-025 M4: RSA 4096 PKCS12 keystore (`~/.keys/`), `signingConfigs.release` v2/v3 + R8, 4 GitHub Actions secrets
- [x] T-026..T-028 M5: `.github/workflows/build-android-apk.yml`, local RAM-capped Gradle build (`120,524 KB` RSS), GitHub Release `v1.0.0` (`alMathurat-tracker_v1.apk` + `.sha256`, `apksigner` v2/v3 PASS)
- [x] T-029..T-033 M6–M7a: `public/apk-release.json`, `ApkDownloadBanner.tsx`, live GitHub Pages deploy, release download & `sha256sum -c` OK

## Remaining Closure Tasks (Closed: 36/36 = 100%)
- [x] T-034 Sideload install `alMathurat-tracker_v1.apk` on Android 15 (API 35) emulator in GitHub Actions run `52755667684`; verified package `io.github.abdulaizat.almathurat`, `versionName=1.0.0`, `versionCode=1`, `minSdk=24`, `targetSdk=35`, launcher `.MainActivity`, least-privilege permissions (`INTERNET`, `VIBRATE`, `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` only)
- [x] T-035 Execute all 9 Airplane Mode offline smoke checks on Android 15 (API 35) emulator run `52755667684`: `cold_start` 1184ms, `arabic_rendering`, `ui_toggles` 6/6, `tap_counter` 70->69, `wake_lock` (`FLAG_KEEP_SCREEN_ON`), `edge_to_edge` +10px clearance, `back_button_fsm` 4/4, `external_link` (`com.android.chrome`), `force_stop_persistence` (69) + screenshots & dumps in `.loop/out/emu-pass/`
- [x] T-036 Execute WebApp-to-APK `ExportPayloadV2` migration round-trip on Android 15 (API 35) emulator run `52755667684`: import banner `"Dipulihkan: 2 sesi, 3 rekod, 2 lencana."`, state restored, export opens `com.android.intentresolver/.ChooserActivityLauncher`
- [x] T-037 Run Reviewer (`agy-reviewer`) proof-gated audit (`VERDICT: PASS`), verify `scripts/verify_octa_harness.sh` 28/28, update `.loop/EVIDENCE.md` & `.loop/ledger/EINSTEIN.md`, commit + push
