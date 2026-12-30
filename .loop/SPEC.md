# SPEC — `alMathurat-tracker_v1.apk` End-to-End Implementation Plan

- **Plan ID**: `PLAN-ALM-APK-20261230-V1`
- **Target Deliverable**: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`
- **Source WebApp**: `https://abdulaizat.github.io/alMathurat-tracker` (repo: `/home/aizat/projects/alMathurat_tracker`, React 19.0.0 + Vite 6.0.6 + TypeScript 5.7.2 + `vite-plugin-pwa` 0.21.1 + `idb` 8.0.2 + Vitest 3.0.0)
- **Methodology**: Antigravity CLI Agent Role Escalation Loop (E0–E5 until PASS) + Einstein 9-Phase Scientific Workflow (`docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md`) + Quote-Backed Research Discipline.

---

## SCOPE-IN

Traced directly to verbatim quotes from `.loop/INTENT.md`:

1. `"use agy cli agent role escalation loop until pass. use einstein skill and research skill to devise this plan end to end:"`
   - Full Einstein 9-phase scientific workflow (phases 1–9 explicitly mapped to WebApp-to-APK packaging).
   - Quote-backed research discipline: competing architectural hypotheses with calibrated confidence, verbatim repository citations (file + line), and `[]` markers for unverified runtime/live-device claims.
2. `"devise implementation plan (exhaustively in utmost detail, step by step, end to end, comprehensive breakdown. The plan also must include these 4 points: 1) Proofs of concept, 2) requirements, 3) designs the technical architecture by outlines component hierarchies, data flows, API contracts, interfaces, and database schemas tailored to project stack and 4) step-by-step task list)"`
   - Pillar 1: Concrete, runnable Proofs of Concept (PoCs) with commands, expected outputs, and pass/fail thresholds.
   - Pillar 2: Exhaustive Requirements (Functional, Non-Functional, Android/OS compatibility, Signing/Keystore & Security, Distribution & Download-Install UX, Hardware/Toolchain constraints).
   - Pillar 3: Technical Architecture tailored specifically to React 19 + Vite 6 + TypeScript 5.7 + `idb` 8.0.2 + Capacitor 7 Android (Component Hierarchies, Data Flows, API Contracts, Complete TypeScript Interfaces & Android Config Schemas, Database & Client-Side Storage Schemas).
   - Pillar 4: Exhaustive milestone-grouped, atomic Step-by-Step Task List (`T-001`..`T-0xx`) with exact files, commands, dependencies, and verifiable acceptance criteria.
3. `"export implementation plan as /home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md regarding this:"`
   - Single authoritative, self-contained Markdown plan at `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`.
4. `"i want alMathurat-tracker_v1.apk regarding this: https://abdulaizat.github.io/alMathurat-tracker to download and install onto android mobile phone"`
   - End-to-end packaging, signing, verification, hosting/distribution (`https://abdulaizat.github.io/alMathurat-tracker` download CTA + GitHub Releases asset `alMathurat-tracker_v1.apk` + SHA-256 checksum), and Android mobile phone sideload/install + WebApp-to-APK data migration workflow.

## SCOPE-OUT

1. **No application source code modifications in this planning deliverable**: Do NOT modify `src/`, `vite.config.ts`, `package.json`, `index.html`, `public/`, `.github/workflows/deploy-pages.yml`, or existing plans (`docs/plan/alMathurat_tracker_plan_v1.md`, `docs/plan/alMathurat_tracker_plan_v2.md`). Those edits belong to the subsequent execution phase guided by this plan.
2. **No actual APK compilation or Android SDK installation during this planning phase**: Host lacks Android SDK/Gradle/`adb`/Docker; this deliverable produces the exhaustive blueprint, exact commands, and CI/local configurations rather than executing the Android build now.
3. **No Google Play Store / AAB / iOS IPA / backend server / user authentication**: The intent specifically requests `alMathurat-tracker_v1.apk` for direct download and installation onto an Android mobile phone, preserving the offline-first, no-login architecture.
4. **No speculative refactors or framework rewrites**: Preserve the existing React 19 + Vite 6 + `idb` 8.0.2 codebase (`dist/` = 796 KB total, `public/fonts/` = 280 KB WOFF2, `public/icons/` = 40 KB PNG) and GitHub Pages WebApp compatibility.

---

## STEPS

- S1 (AC-1, AC-2): Author Document Header, Executive Summary, Einstein 9-Phase Scientific Workflow (all 9 phases mapped to verified repo asymmetries), and Quote-Backed Research Analysis (competing hypotheses: Capacitor 7 Offline-First APK vs TWA/Bubblewrap vs Custom Android WebView vs React Native, with calibrated confidence, verbatim repo quotes, and `[]` markers for unverified device/runtime claims); files: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`.
- S2 (AC-3): Author Pillar 1 — Proofs of Concept (`PoC-1` through `PoC-6`): target-aware Vite build (`BUILD_TARGET=android` vs `web`), Capacitor 7 Android shell & font/asset resolution, native JSON export/share bridge replacing `<a download>`, Android 15 edge-to-edge safe-area insets + hardware Back button state machine, release signing & `apksigner verify` + SHA-256 checksum, and RAM-capped Gradle/CI build; files: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`.
- S3 (AC-4): Author Pillar 2 — Exhaustive Requirements: Functional (`FR-*`), Non-Functional (`NFR-*`), Android/OS Compatibility (`minSdk`/`targetSdk`/`compileSdk`, universal APK, offline-first), Signing/Keystore & Security (`APK Signature Scheme v2/v3`, `keytool`, `apksigner`, SHA-256, Play Protect/sideloading UX), Distribution & Download-Install UX for `alMathurat-tracker_v1.apk`, and Hardware/Toolchain Constraints; files: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`.
- S4 (AC-5, AC-6, AC-7): Author Pillar 3 — Technical Architecture tailored to React 19 + Vite 6 + TypeScript 5.7 + `idb` 8.0.2 + Capacitor 7 Android:
  - Component Hierarchies (Web UI, `PlatformBridge` layer, Android Native `MainActivity`/WebView/Plugins)
  - Data Flows (Build/Signing/Release pipeline, Runtime Tap/Storage/Export/Back-Button/External-Link flows, WebApp-to-APK `ExportPayloadV2` migration flow)
  - API Contracts & Complete TypeScript Interfaces + Android Config Schemas (`BUILD_TARGET`, `PlatformBridge`, Capacitor plugins, `capacitor.config.ts`, `MainActivity.java`, `AndroidManifest.xml`, `app/build.gradle`, `.github/workflows/build-android-apk.yml`)
  - Database & Client-Side Storage Schemas (`alMathuratTrackerDB` v1 stores/indexes, `localStorage` `nmc:v1:*`, Android `SharedPreferences`/Keystore metadata, `ExportPayloadV2`, APK release manifest/checksum schema);
  files: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`.
- S5 (AC-8): Author Pillar 4 — Exhaustive Step-by-Step Task List grouped by milestones (`M0`..`M7`+) with `>= 30` atomic tasks (`T-001`..`T-0xx`), each specifying exact files, shell commands, dependencies, and verifiable acceptance criteria, end-to-end through `alMathurat-tracker_v1.apk` download and Android phone installation verification; files: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`.
- S6 (AC-9, AC-10): Author Hardware/Toolchain Execution Strategy (5.8 GiB RAM i5-8350U anti-OOM caps, GitHub Actions primary CI pipeline, optional local CLI-only Android SDK path), Formal Risk & Verification Matrix (build, signing, storage, routing, back-button state machine), and verify zero unintended edits to existing source/plan files; files: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md`.

---

## ACCEPTANCE CRITERIA

- AC-1: Deliverable `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md` exists, is non-empty, has `>= 700` lines, has balanced fenced code blocks (even count of triple-backtick delimiters), has zero malformed/unclosed markdown table headers, and contains top-level sections for Einstein Scientific Workflow, Research Analysis, Pillar 1 (Proofs of Concept), Pillar 2 (Requirements), Pillar 3 (Technical Architecture), and Pillar 4 (Step-by-Step Task List).
- AC-2: The plan explicitly maps all 9 Einstein Scientific Workflow phases (`1.` Incubate the paradox through `9.` Sustain), evaluates at least 4 competing architectural hypotheses with calibrated confidence (Capacitor 7 offline-first APK, TWA/Bubblewrap, Custom Android WebView, React Native), cites verbatim repository evidence (`vite.config.ts`, `index.html`, `src/styles/tokens.css`, `PreferencesModal.tsx`, `src/App.tsx`, `package.json`, `soundFx.ts`, `wakeLock.ts`, `BrandFooter.tsx`), and marks unverified runtime/live-device claims with `[]`.
- AC-3: Pillar 1 (Proofs of Concept) defines at least 6 concrete, runnable PoCs (`PoC-1`..`PoC-6`), each with explicit shell commands, expected outputs, and quantitative pass/fail thresholds covering: (1) target-aware Vite build (`BUILD_TARGET=android` vs `web`), (2) Capacitor 7 Android shell & font/asset resolution, (3) native JSON export/share bridge replacing `<a download>`, (4) Android 15 safe-area insets & hardware Back button handler, (5) release APK signing + `apksigner verify` + SHA-256 checksum, and (6) RAM-capped CI/local Gradle build.
- AC-4: Pillar 2 (Requirements) defines numbered Functional (`FR-`), Non-Functional (`NFR-`), Android/OS compatibility (`minSdk`, `targetSdk`, `compileSdk`, universal APK, offline-first), Signing/Keystore & Security (`APK Signature Scheme v2/v3`, `keytool`, `apksigner`, SHA-256 checksum, Play Protect/sideloading UX), and Distribution & Download-Install UX requirements for `alMathurat-tracker_v1.apk` via `https://abdulaizat.github.io/alMathurat-tracker` and GitHub Releases.
- AC-5: Pillar 3 (Technical Architecture — Component Hierarchies & Data Flows) is tailored to React 19 + Vite 6 + TypeScript 5.7 + `idb` 8.0.2 + Capacitor 7 Android and includes explicit component hierarchies (Web UI, `PlatformBridge`, Android Native `MainActivity`/WebView/Plugins) and end-to-end data flows (build/signing/distribution pipeline, runtime tap/storage/export/back-button/external-link flows, and WebApp-to-APK `ExportPayloadV2` migration flow).
- AC-6: Pillar 3 (Technical Architecture — API Contracts & Interfaces) provides concrete API contracts and complete code-level TypeScript interfaces & Android config schemas for: Vite `BUILD_TARGET` contract, `PlatformBridge` TypeScript interface, Capacitor plugins (`@capacitor/app`, `@capacitor/filesystem`, `@capacitor/share`, `@capacitor/haptics`, `@capacitor/browser`), `capacitor.config.ts`, `MainActivity`, `AndroidManifest.xml`, `app/build.gradle`, and GitHub Actions APK release workflow.
- AC-7: Pillar 3 (Technical Architecture — Database & Client-Side Storage Schemas) explicitly specifies schemas for IndexedDB `alMathuratTrackerDB` v1 (`sessions`, `streaks`, `badges`, `meta`), `localStorage` keys (`nmc:v1:prefs`, `nmc:v1:lastSlot`, `nmc:v1:lang`), Android `SharedPreferences` & Keystore metadata, `ExportPayloadV2` cross-origin migration (`https://abdulaizat.github.io` vs `https://localhost`), and APK release artifact/checksum manifest schema.
- AC-8: Pillar 4 (Exhaustive Step-by-Step Task List) is organized into milestones (`M0`..`M7`+) containing at least 30 atomic tasks (`T-001`..`T-030`+), where every task specifies target files, shell commands, dependencies, and verifiable acceptance criteria covering end-to-end execution through signed `alMathurat-tracker_v1.apk` download and Android phone installation verification.
- AC-9: The plan explicitly accounts for host hardware & toolchain constraints (Intel i5-8350U 4c/8t, 5.8 GiB RAM, 3.0 GiB swap, OpenJDK 17 installed, no local Android SDK/Gradle/`adb`/Docker) with concrete anti-OOM Gradle/JVM flags (`org.gradle.jvmargs`, `org.gradle.workers.max`, `NODE_OPTIONS`), GitHub Actions (`ubuntu-latest`) as primary CI APK builder, optional local CLI-only Android SDK setup path, and formal risk checks for build, signing, storage, routing, and back-button state machine.
- AC-10: Zero unintended mutations to existing application code or prior plans (`src/`, `vite.config.ts`, `package.json`, `index.html`, `public/`, `.github/workflows/deploy-pages.yml`, `docs/plan/alMathurat_tracker_plan_v1.md`, `docs/plan/alMathurat_tracker_plan_v2.md` have zero diff in `git status --porcelain`).

---

## TEST COMMANDS

All test commands write deterministic verification evidence to `.loop/out/ac-{1..10}.out` and return exit code `0` on PASS, non-zero on FAIL.

```bash
# Setup evidence output directory
mkdir -p .loop/out
```

- **AC-1** (Existence, >= 700 lines, balanced fences, required top-level pillars):
```bash
python3 - <<'PY' > .loop/out/ac-1.out
import os, re, sys
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
assert os.path.isfile(p), f"Missing deliverable: {p}"
txt = open(p, encoding="utf-8").read()
lines = txt.splitlines()
assert len(lines) >= 700, f"Too short: {len(lines)} lines (< 700)"
fences = [l for l in lines if l.strip().startswith("```")]
assert len(fences) % 2 == 0, f"Unbalanced code fences: {len(fences)}"
required = ["Einstein", "Research", "Proofs of Concept", "Requirements", "Technical Architecture", "Task List"]
missing = [r for r in required if r.lower() not in txt.lower()]
assert not missing, f"Missing required sections: {missing}"
print(f"PASS AC-1: {len(lines)} lines, {len(fences)//2} fenced blocks, all required sections present")
PY
```

- **AC-2** (Einstein 9 phases, 4 competing hypotheses, repo quotes, `[]` markers):
```bash
python3 - <<'PY' > .loop/out/ac-2.out
import re
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
einstein_terms = ["Incubate", "Combinatory", "Break dogma", "asymmetry", "principle theory", "Postulates", "formalization", "Empirical validation", "Sustain"]
miss_e = [t for t in einstein_terms if t.lower() not in txt.lower()]
assert not miss_e, f"Missing Einstein phases: {miss_e}"
hypotheses = ["Capacitor", "Bubblewrap", "WebView", "React Native"]
miss_h = [h for h in hypotheses if h.lower() not in txt.lower()]
assert not miss_h, f"Missing competing hypotheses: {miss_h}"
citations = ["vite.config.ts", "index.html", "tokens.css", "PreferencesModal.tsx", "App.tsx", "package.json", "soundFx.ts", "wakeLock.ts", "BrandFooter.tsx"]
miss_c = [c for c in citations if c not in txt]
assert not miss_c, f"Missing repo citations: {miss_c}"
assert "[]" in txt, "Missing [] marker for unverified runtime/device claims"
print(f"PASS AC-2: 9/9 Einstein phases, 4/4 hypotheses, {len(citations)} repo citations, [] markers present")
PY
```

- **AC-3** (Pillar 1 — >= 6 runnable PoCs with commands, expected outputs, pass/fail thresholds):
```bash
python3 - <<'PY' > .loop/out/ac-3.out
import re
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
pocs = sorted(set(re.findall(r"\bPoC-[1-9]\d*\b", txt)))
assert len(pocs) >= 6, f"Expected >= 6 PoCs, found {pocs}"
terms = ["BUILD_TARGET", "apksigner", "safe-area-inset", "backButton", "sha256sum", "Pass/Fail"]
miss = [t for t in terms if t.lower() not in txt.lower()]
assert not miss, f"Missing PoC key elements: {miss}"
print(f"PASS AC-3: {len(pocs)} PoCs ({', '.join(pocs)}) with runnable commands & pass/fail thresholds")
PY
```

- **AC-4** (Pillar 2 — Requirements: FR, NFR, Android SDK, Signing/Security, Distribution):
```bash
python3 - <<'PY' > .loop/out/ac-4.out
import re
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
frs = set(re.findall(r"\bFR-\d+\b", txt))
nfrs = set(re.findall(r"\bNFR-\d+\b", txt))
assert len(frs) >= 8, f"Expected >= 8 FRs, found {len(frs)}"
assert len(nfrs) >= 6, f"Expected >= 6 NFRs, found {len(nfrs)}"
terms = ["minSdk", "targetSdk", "compileSdk", "Signature Scheme", "Play Protect", "alMathurat-tracker_v1.apk", "abdulaizat.github.io/alMathurat-tracker", "GitHub Releases"]
miss = [t for t in terms if t.lower() not in txt.lower()]
assert not miss, f"Missing Pillar 2 requirement terms: {miss}"
print(f"PASS AC-4: {len(frs)} FRs, {len(nfrs)} NFRs, Android SDK + signing + distribution requirements complete")
PY
```

- **AC-5** (Pillar 3a — Component Hierarchies & Data Flows):
```bash
python3 - <<'PY' > .loop/out/ac-5.out
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
terms = ["Component Hierarch", "Data Flow", "PlatformBridge", "MainActivity", "ExportPayloadV2", "GitHub Pages", "WebView"]
miss = [t for t in terms if t.lower() not in txt.lower()]
assert not miss, f"Missing Pillar 3a architecture terms: {miss}"
assert ("```mermaid" in txt or "├──" in txt or "-->" in txt), "Missing visual diagram (Mermaid or ASCII tree/flow)"
print("PASS AC-5: Component hierarchies, data flows, and visual architecture diagrams present")
PY
```

- **AC-6** (Pillar 3b — API Contracts & Interfaces):
```bash
python3 - <<'PY' > .loop/out/ac-6.out
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
terms = ["interface PlatformBridge", "@capacitor/app", "@capacitor/filesystem", "@capacitor/share", "@capacitor/haptics", "@capacitor/browser", "capacitor.config.ts", "AndroidManifest.xml", "build.gradle", "build-android-apk.yml"]
miss = [t for t in terms if t not in txt]
assert not miss, f"Missing Pillar 3b contracts/interfaces: {miss}"
print(f"PASS AC-6: All {len(terms)} API contracts, TypeScript interfaces, and Android/CI config schemas present")
PY
```

- **AC-7** (Pillar 3c — Database & Client-Side Storage Schemas):
```bash
python3 - <<'PY' > .loop/out/ac-7.out
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
terms = ["alMathuratTrackerDB", "sessions", "streaks", "badges", "meta", "nmc:v1:prefs", "nmc:v1:lastSlot", "nmc:v1:lang", "SharedPreferences", "https://localhost", "ExportPayloadV2", "sha256"]
miss = [t for t in terms if t not in txt]
assert not miss, f"Missing Pillar 3c storage/DB schema terms: {miss}"
print(f"PASS AC-7: All {len(terms)} database, storage, cross-origin migration, and release manifest schemas present")
PY
```

- **AC-8** (Pillar 4 — Exhaustive Step-by-Step Task List: milestones + >= 30 atomic tasks):
```bash
python3 - <<'PY' > .loop/out/ac-8.out
import re
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
milestones = sorted(set(re.findall(r"\bM[0-9]\b", txt)))
tasks = sorted(set(re.findall(r"\bT-\d{3}\b", txt)))
assert len(milestones) >= 6, f"Expected >= 6 milestones, found {milestones}"
assert len(tasks) >= 30, f"Expected >= 30 atomic tasks, found {len(tasks)}"
print(f"PASS AC-8: {len(milestones)} milestones ({', '.join(milestones)}), {len(tasks)} atomic tasks ({tasks[0]}..{tasks[-1]})")
PY
```

- **AC-9** (Hardware & Toolchain Realism + Formal Risk Matrix):
```bash
python3 - <<'PY' > .loop/out/ac-9.out
p = "/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md"
txt = open(p, encoding="utf-8").read()
terms = ["i5-8350U", "5.8 GiB", "OpenJDK 17", "org.gradle.jvmargs", "org.gradle.workers.max", "ubuntu-latest", "ANDROID_HOME", "state machine"]
miss = [t for t in terms if t.lower() not in txt.lower()]
assert not miss, f"Missing hardware/toolchain/risk terms: {miss}"
print(f"PASS AC-9: Host hardware limits, anti-OOM Gradle flags, CI/local strategy, and formal risk matrix present")
PY
```

- **AC-10** (Zero unintended mutations to existing app source & prior plans):
```bash
python3 - <<'PY' > .loop/out/ac-10.out
import subprocess
out = subprocess.check_output(["git", "status", "--porcelain"], text=True)
forbidden = ("src/", "vite.config.ts", "package.json", "index.html", "public/", ".github/workflows/deploy-pages.yml", "docs/plan/alMathurat_tracker_plan_v1.md", "docs/plan/alMathurat_tracker_plan_v2.md")
bad = []
for line in out.splitlines():
    path = line[3:].strip()
    if any(path == f or path.startswith(f) for f in forbidden):
        bad.append(line)
assert not bad, f"Forbidden files modified: {bad}"
print("PASS AC-10: Zero unintended mutations to existing app source or prior plan documents")
PY
```

---

## RISKS

Formal risk checks that MUST be explicitly analyzed and mitigated inside the plan deliverable:

1. **Build & Base-Path Asymmetry (Build Formal Check)**:
   - *Verified Fact*: `vite.config.ts:6` sets `BASE_PATH = '/alMathurat-tracker/'`, `index.html:11-12` hardcodes `/alMathurat-tracker/favicon.svg` and `/alMathurat-tracker/icons/apple-touch-icon.png`, `src/styles/tokens.css:2-49` uses root-absolute `/fonts/*.woff2`, and `dist/sw.js` hardcodes `navigateFallback: "/alMathurat-tracker/index.html"`.
   - *Failure Mode*: Bundling the GitHub Pages `dist/` unmodified into Capacitor (`android/app/src/main/assets/public/`) causes blank screen / 404 assets / broken Arabic `Scheherazade New` fonts / Workbox SW interception bugs.
   - *Formal Invariant*: `BUILD_TARGET=web` (default) MUST produce byte-compatible GitHub Pages output with `base: '/alMathurat-tracker/'` + `VitePWA` enabled; `BUILD_TARGET=android` MUST produce `base: './'`, relative font/asset URLs, and `VitePWA` disabled (no `sw.js` inside APK).
2. **Release Signing, Keystore Custody & Sideloading Trust (Signing Formal Check)**:
   - *Failure Mode*: Unsigned or debug-signed APK fails Play Protect / blocks in-place v2 upgrades (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`); committing `.jks` keystore to git leaks signing identity permanently.
   - *Formal Invariant*: Release keystore (`release.jks`) MUST stay outside git (`.gitignore` + encrypted GitHub Actions Secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`); every release APK MUST pass `apksigner verify --verbose --print-certs` with APK Signature Scheme v2/v3 enabled and publish a matching `alMathurat-tracker_v1.apk.sha256`.
3. **Storage Persistence, Origin Isolation & Backup Export (Storage Formal Check)**:
   - *Verified Fact*: `alMathuratTrackerDB` v1 + `localStorage` (`nmc:v1:*`) live under `https://abdulaizat.github.io` in Chrome, whereas Capacitor WebView serves from `https://localhost`. `PreferencesModal.tsx:36-78` uses `<a download>` inside a silent `try/catch`, which silently drops downloads in Android WebView.
   - *Formal Invariant*: In native APK mode, `PlatformBridge.exportBackup()` MUST write JSON via `@capacitor/filesystem` to `Directory.Cache` and invoke `@capacitor/share` (Android system Share sheet / Save to Files). Cross-origin migration from WebApp to APK MUST be lossless via `ExportPayloadV2` import/export.
4. **Routing, Modals & Android Hardware Back Button (Routing & State-Machine Formal Check)**:
   - *Verified Fact*: `src/App.tsx:17-46` uses hash routing (`#/`, `#/progress`, `#/guide`) and modals close only on `Escape`.
   - *Formal Invariant*: Hardware Back button state machine MUST follow deterministic priority: `(1) Open Modal/Dialog -> close modal` -> `(2) Route != '#/' -> navigate to '#/'` -> `(3) Route == '#/' -> toast "Press back again to exit" within 2000ms -> exitApp()`. No unexpected instant app termination while viewing a modal or sub-route.
5. **Android 15 Edge-to-Edge Safe Areas & External Links (UI/WebView Formal Check)**:
   - *Verified Fact*: `index.html:5` sets `viewport-fit=cover` with zero `env(safe-area-inset-*)` CSS rules; `BrandFooter.tsx` uses `target="_blank"` and `mailto:`.
   - *Formal Invariant*: Root layout MUST apply `env(safe-area-inset-top/bottom/left/right)` with Capacitor `StatusBar` / Android 15 edge-to-edge padding; external links MUST open via `@capacitor/browser` or Android `ACTION_VIEW` intent rather than trapping the user inside the app WebView.
6. **Host RAM & Toolchain Constraints (Execution Formal Check)**:
   - *Verified Fact*: Local Linux host has 5.8 GiB RAM + 3.0 GiB swap, OpenJDK 17, and NO Android SDK/Gradle/`adb`/Docker.
   - *Formal Invariant*: Primary APK build & signing MUST run on GitHub Actions (`ubuntu-latest`, 7 GiB RAM, preinstalled Android SDK + JDK 17). Any optional local Android build MUST enforce `org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m`, `org.gradle.daemon=false`, `org.gradle.workers.max=2`, and `NODE_OPTIONS=--max-old-space-size=1536` to prevent OOM kills.

---

## OPEN-QUESTIONS

1. **Android Application ID (`applicationId`)**: Plan will default to `io.github.abdulaizat.almathurat` (reverse-DNS of `https://abdulaizat.github.io/alMathurat-tracker`). Should the user prefer a custom domain reverse-DNS before first public release (immutable once installed on devices)?
2. **Version Alignment**: `package.json:4` is `"1.0.0"` while `src/App.tsx:50` reports `appVersion: '2.0.0'`. Plan will recommend aligning `versionName = "1.0.0"` / `versionCode = 1` for `alMathurat-tracker_v1.apk` (with a dedicated task `T-0xx` to reconcile `package.json` vs `src/App.tsx:50` via Vite `__APP_VERSION__` injection).
3. **Keystore Generation Custody**: Should the release keystore be generated locally with the already-installed OpenJDK 17 `keytool` and uploaded to GitHub Actions Secrets, or kept strictly offline for local signing only? Plan will specify local `keytool` generation + GitHub Actions Secrets upload with offline backup checklist.
4. **Update Notification Channel**: Since sideloaded APKs do not auto-update via Play Store, should v1 include a lightweight optional check against GitHub Releases API (only when online) or remain 100% zero-network? Plan will keep v1 100% zero-network offline-first by default and document optional opt-in update check as a future v1.1 enhancement.
