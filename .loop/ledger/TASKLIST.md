# Step Task List — Close Remaining APK Tasks

- ID: TASKLIST-20261230-191012
- Date/time: 2026-12-30T19:10:12+08:00
- **Tasklist ID**: `TL-ALM-APK-CLOSE-20261230-V3`
- **Snapshot**: 33/36 plan tasks PASS (T-001..T-033 except T-027 now PASS); T-034..T-036 need a physical Android phone.
- **Goal**: 36/36 tasks closed (or documented as hardware-impossible).

## Closure tasks
- [x] T-027 Install local JDK 21 + Android SDK 35, run RAM-capped Gradle release build, measure peak RSS < 2.6 GiB
- [ ] T-034 Sideload install onto Android 15 emulator/device (BLOCKED: no USB device; emulator download ~150 KB/s would take hours -> stopped; APK verified with apkanalyzer/apksigner)
- [ ] T-035 Airplane Mode on-device smoke checklist (BLOCKED on phone; static APK checks PASS: CSP connect-src none, 8 fonts, 0 sw.js, 0 .so, permissions INTERNET+VIBRATE only)
- [ ] T-036 WebApp-to-APK ExportPayloadV2 migration round-trip on device (BLOCKED on phone; automated crossOriginMigration.test.ts PASS 2/2)
- [x] T-037 Re-run harness verify 28/28, update evidence, commit + push
