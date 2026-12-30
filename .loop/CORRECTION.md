# CORRECTION — Round 1 -> Round 2 (Tier E0)

Reviewer (`agy-reviewer`, E0) returned `VERDICT: FAIL` on `ROUND_SHA = be1f2ac13220d9636ada732574e09fe4689683a0`.
All 5 findings were independently reproduced by the Orchestrator. Fix every finding in `docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`, commit a single new `ROUND_SHA`, and write `.loop/RESPONSE.md` with one line per finding (`Fn FIXED <sha> <verification command: output path>`).

## Verified Findings

- **F1 [DEFECT] (`AC-4`/`AC-6`/`AC-8`/`AC-9`) — Capacitor 7 requires JDK 21, not JDK 17**:
  - Local host has OpenJDK `17.0.21.1` (sufficient ONLY for local `keytool` keystore generation in `T-023`).
  - Capacitor 7 (`@capacitor/android ^7.0.0`) compiles with `JavaVersion.VERSION_21` and requires **Temurin JDK 21** for Gradle `assembleRelease`.
  - **Fix**: Update `.github/workflows/build-android-apk.yml` (`Setup Temurin JDK 21`, `java-version: 21`), `NFR-013`, Section 5.1, Section 5.4 Flow 1, Section 5.7, Metadata, `T-001`, `T-026`, `T-027`, and Risk Register to require **JDK 21** for Capacitor 7 Android Gradle builds, while clearly noting local **OpenJDK 17** is used only for `keytool` keystore generation (and JDK 21 is required if opting into the local CLI-only Gradle build).

- **F2 [DEFECT] (`AC-8`/`AC-9`) — Capacitor 7 CLI requires Node.js >= 20, incompatible with local Node `v18.19.1`**:
  - Local host `node -v` is `v18.19.1`, and `package.json` currently has `"node": ">=18.0.0"`.
  - `@capacitor/cli ^7.0.0` requires **Node.js >= 20**.
  - **Fix**: Explicitly document the local `v18.19.1` -> `Node >= 20` upgrade prerequisite (via `nvm` / `fnm` / Node 20 LTS) in Hardware/Toolchain Constraints, Section 5.1, `T-001`, `T-008`, and `T-019`, and note updating `package.json` `engines.node` to `>=20.0.0` (matching CI's `node-version: 20`).

- **F3 [DEFECT] (`AC-4`/`AC-6`/`AC-8`) — Unconditional removal of `android.permission.INTERNET` risks blank-screen WebView failure**:
  - `AndroidManifest.xml` (L764) and `T-021` (L1107) unconditionally strip `android.permission.INTERNET` via `tools:node="remove"`, which can break Capacitor `WebViewLocalServer` (`https://localhost`) on Android System WebView builds.
  - **Fix**: Retain `android.permission.INTERNET` (clearly documenting it is a **normal, non-dangerous** Android permission required for Capacitor's local `https://localhost` WebView loopback server) while enforcing **zero outbound network traffic** via strict CSP (`default-src 'self'; connect-src 'none'`), `android:usesCleartextTraffic="false"`, zero runtime `fetch()` calls, and mandatory Airplane Mode on-device verification (`PoC-2` / `T-035`). Update `Break dogma #5`, `NFR-010`, `AndroidManifest.xml`, `T-021`, and Risk Register consistently so there is zero contradiction.

- **F4 [DEFECT] (`AC-3`) — `PoC-4` CSS filename mismatch**:
  - L215 comment says `/* src/styles/safeArea.css */` while L226 greps `src/styles/global.css` and `T-016` edits `src/styles/global.css`.
  - **Fix**: Change L215 comment to `/* src/styles/global.css */` so the snippet, `PoC-4` command, and `T-016` match.

- **F5 [UNPROVEN] (`AC-8`) — `T-008` `npm install` command omits `@7` / `@3` major-version pins**:
  - L1090 installs `@capacitor/*` and `@capacitor/assets` without major-version pins, risking drift from Section 5.1 (`^7.0.0` / `^3.0.5`) and `T-008`'s `7.x.x` AC.
  - **Fix**: Pin `@7` on every `@capacitor/*` and `@capacitor-community/keep-awake@7` package and `@3` on `@capacitor/assets@3` in `T-008`.
