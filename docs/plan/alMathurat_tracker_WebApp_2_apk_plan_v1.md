# Al-Mathurat Daily Tracker — Exhaustive WebApp-to-APK End-to-End Implementation Plan (`alMathurat-tracker_v1.apk`)

## Document Control & Metadata

| Field | Value |
| :--- | :--- |
| **Plan ID** | `PLAN-ALM-APK-20261230-V1` |
| **Version** | `v1.0` |
| **Date** | `2026-12-30` |
| **Target Deliverable Artifact** | `alMathurat-tracker_v1.apk` (Release-signed universal Android APK + `alMathurat-tracker_v1.apk.sha256`) |
| **Source WebApp URL** | `https://abdulaizat.github.io/alMathurat-tracker` (GitHub Pages static SPA, repository `/home/aizat/projects/alMathurat_tracker`) |
| **Baseline Plan References (Immutable)** | `docs/plan/alMathurat_tracker_plan_v1.md` (`PLAN-ALM-20261230-V1`), `docs/plan/alMathurat_tracker_plan_v2.md` (`PLAN-ALM-20261230-V2`) |
| **Brand Name** | **NurMathurat Ceria** |
| **Android Application ID (`applicationId`)** | `io.github.abdulaizat.almathurat` *(reverse-DNS of `https://abdulaizat.github.io/alMathurat-tracker`; immutable once installed on devices — see Open Question #1)* |
| **Android Version Alignment** | `versionCode = 1`, `versionName = "1.0.0"` *(aligned with `package.json:4` `"version": "1.0.0"`; reconciles `src/App.tsx:50` `appVersion: '2.0.0'` via Vite `__APP_VERSION__`)* |
| **Android SDK Targets** | `minSdk = 24` (Android 7.0 Nougat), `targetSdk = 35` (Android 15), `compileSdk = 35`, Universal APK (all ABIs, zero native C++ NDK libs) |
| **Packaging Architecture** | **Capacitor 7 Offline-First Hybrid Android APK** (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`, native plugins) |
| **Primary Build & Signing Host** | GitHub Actions (`ubuntu-latest`, 7 GiB RAM, preinstalled Android SDK + **Temurin JDK 21** + Node 20) via `.github/workflows/build-android-apk.yml` |
| **Local Developer Hardware Profile** | Intel Core i5-8350U (4 cores / 8 threads @ 1.70 GHz), **5.8 GiB RAM**, **3.0 GiB swap**, Linux, **OpenJDK 17** installed (sufficient for local `keytool` keystore generation; **JDK 21** required if opting into local Capacitor 7 Gradle builds), local Node `v18.19.1` (must upgrade to **Node >= 20 LTS** via `nvm`/`fnm` before running `@capacitor/cli ^7.0.0`); no local Android SDK / Gradle / `adb` / Docker preinstalled |
| **Distribution Channels** | 1. **GitHub Releases** (`https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk` + `.sha256`)<br>2. **GitHub Pages Download CTA** on `https://abdulaizat.github.io/alMathurat-tracker` (`public/apk-release.json` + in-app download/install guide card) |
| **Grounding Methodology** | Antigravity CLI Agent Role Escalation Loop (E0–E5), Einstein 9-Phase Scientific Workflow (`docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md`), Quote-Backed Research Discipline, 4-Phase R&D-to-Market Workflow |

### Executive Summary
This plan specifies the complete, step-by-step engineering blueprint to package, sign, verify, distribute, download, and install **`alMathurat-tracker_v1.apk`** from the existing **NurMathurat Ceria** WebApp (`https://abdulaizat.github.io/alMathurat-tracker`) onto any Android 7.0+ (API 24–35) mobile phone without breaking the existing GitHub Pages web deployment.

The existing React 19 + Vite 6 + TypeScript 5.7 + `idb` 8.0.2 codebase is already compact (`dist/` is ~796 KB total, including self-hosted WOFF2 fonts in `public/fonts/` and PNG icons in `public/icons/`) and 100% offline-capable. However, verbatim inspection of the repository reveals **five exact Web-vs-Android asymmetries** that would cause silent runtime failures if `dist/` were naively wrapped in a WebView:
1. **Subpath & Service Worker lock-in**: `vite.config.ts:6` hardcodes `BASE_PATH = '/alMathurat-tracker/'`, `index.html:11-12` hardcodes `/alMathurat-tracker/` icon paths, `src/styles/tokens.css:4-46` hardcodes root-absolute `/fonts/*.woff2`, and Workbox precaching intercepts navigation inside a bundled WebView.
2. **Broken WebView `<a download>` export**: `src/components/Settings/PreferencesModal.tsx:41-52` exports JSON backups via a synthetic `<a download>` click inside a silent `try/catch`, which Android WebView silently drops.
3. **Missing Android Hardware Back Button state machine**: `src/App.tsx:17-46` uses hash routing (`#/`, `#/progress`, `#/guide`) and modals listen only for keyboard `Escape` (`PreferencesModal.tsx:28`).
4. **Android 15 Edge-to-Edge safe-area gap**: `index.html:5` declares `viewport-fit=cover`, yet CSS lacks `env(safe-area-inset-*)` padding for Android 15 system bars and display cutouts.
5. **Cross-origin storage isolation & external link trapping**: Chrome stores `alMathuratTrackerDB` under `https://abdulaizat.github.io` whereas Capacitor serves bundled assets from `https://localhost`, and `BrandFooter.tsx` uses `target="_blank"` links that can trap users inside a WebView.

By introducing a minimal, target-aware build contract (`BUILD_TARGET=web|android`), a thin `PlatformBridge` adapter (`src/platform/`), Capacitor 7 native plugins, deterministic APK v2/v3 release signing in GitHub Actions, and a guided sideload + `ExportPayloadV2` migration UX, **`alMathurat-tracker_v1.apk`** achieves 100% offline parity, `< 10 MB` universal APK size, zero unnecessary Android permissions, and zero regressions to the live GitHub Pages WebApp.

---

## Section 1: Einstein 9-Phase Scientific Workflow & Quote-Backed Research Methodology

### 1.1 Quote-Backed Evidence & Research Disclosure
Per `docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md`:
> `"Every claim must carry a direct quote. If no supporting quote exists, remove the claim and mark it with []. If no relevant quotes exist, state 'No relevant quotes found.' Only base analysis on extracted quotes."`

- **Verified Repository Ground Truth (Direct Quotes)**:
  - `package.json:2-19`: `"name": "nurmathurat-ceria"`, `"version": "1.0.0"`, `"engines": { "node": ">=18.0.0" }`, `"build": "NODE_OPTIONS=\"--max-old-space-size=1536 --experimental-global-webcrypto\" UV_THREADPOOL_SIZE=4 vite build"`.
  - `package.json:22-26`: `"idb": "^8.0.2"`, `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`.
  - `package.json:41-47`: `"typescript": "^5.7.2"`, `"vite": "^6.0.6"`, `"vite-plugin-pwa": "^0.21.1"`, `"vitest": "^3.0.0"`.
  - `vite.config.ts:5-9`: `"export const BASE_PATH = '/alMathurat-tracker/';"` and `"base: BASE_PATH,"` with `VitePWA` (`vite.config.ts:12-43`) setting `navigateFallback: \`${BASE_PATH}index.html\``.
  - `index.html:5,11-12`: `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`, `<link rel="icon" type="image/svg+xml" href="/alMathurat-tracker/favicon.svg" />`, `<link rel="apple-touch-icon" href="/alMathurat-tracker/icons/apple-touch-icon.png" />`.
  - `src/styles/tokens.css:4-46`: `src: url('/fonts/fredoka-500.woff2') format('woff2');`, `src: url('/fonts/nunito-400.woff2') format('woff2');`, `src: url('/fonts/scheherazade-400.woff2') format('woff2');`.
  - `src/App.tsx:17-21,50`: `function viewFromHash(hash: string): View` supporting `#/progress`, `#/calendar`, `#/guide`, `#/`; and `appVersion: '2.0.0'`.
  - `src/components/Settings/PreferencesModal.tsx:27-30,41-52`: `if (event.key === 'Escape') onClose();` and `anchor.download = filename; ... anchor.click(); ... } catch { /* download unavailable in this environment */ }`.
  - `src/services/soundFx.ts:10-12,62-66`: Uses `window.AudioContext` (`webkitAudioContext`) for zero-asset Web Audio chimes and `navigator.vibrate(ms)` for haptics.
  - `src/services/wakeLock.ts:13-17`: Uses `'wakeLock' in navigator` (`navigator.wakeLock.request('screen')`) with `visibilitychange` re-acquisition.
  - `src/components/Layout/BrandFooter.tsx:46-114`: Uses `<a href="https://..." target="_blank" rel="noopener noreferrer">` and `<a href="mailto:salam@nurmathurat.example.my">`.
  - `src/storage/db.ts:9-10,41-56`: `DB_NAME = 'alMathuratTrackerDB'`, `DB_VERSION = 1`, object stores `sessions` (indexes `'by-date'`, `'by-updated'`), `streaks`, `badges`, `meta`.
  - `src/storage/repository.ts:10-12`: `PREFS_KEY = 'nmc:v1:prefs'`, `LAST_SLOT_KEY = 'nmc:v1:lastSlot'`, `LANG_KEY = 'nmc:v1:lang'`.
  - `.github/workflows/deploy-pages.yml:18-41`: Runs on `ubuntu-latest`, Node 20, `NODE_OPTIONS: "--max-old-space-size=1536 --experimental-global-webcrypto"`, uploads `dist` to GitHub Pages.
- **Unverified Runtime / Live-Device Disclosure (`[]`)**:
  - Live OEM Android System WebView behavior (Samsung One UI, Xiaomi HyperOS/MIUI, Pixel Android 15), exact Google Play Protect scanning heuristics for freshly signed sideloaded APKs, real-device cold-start milliseconds, and exact Android WebView IndexedDB eviction behavior under extreme low-storage conditions have **not** been measured on a physical Android phone in this planning phase (`[]` — `"No relevant quotes found."`). All such assertions are explicitly marked `[]` and paired with falsifiable verification tests in Pillar 1 (`PoC-1`..`PoC-6`) and Milestone `M8` on-device smoke checks.

### 1.2 Mapping All 9 Einstein Scientific Workflow Phases to WebApp-to-APK Packaging

| # | Einstein Phase (`EINSTEIN_SCIENTIFIC_WORKFLOW.md`) | Concrete Application to `alMathurat-tracker_v1.apk` |
| :--- | :--- | :--- |
| **1** | **Incubate the paradox** — *"record the anomaly as a thought experiment"* | **Paradox**: The WebApp at `https://abdulaizat.github.io/alMathurat-tracker` is already a 796 KB offline-first PWA, yet families in Malaysia/abroad still ask for an installable `.apk` (`alMathurat-tracker_v1.apk`) because Android "Add to Home Screen" is hard to discover, varies across OEM browsers, and cannot be shared directly via WhatsApp/Telegram. Conversely, wrapping a GitHub Pages SPA naively in a WebView breaks assets, fonts, JSON export, Back navigation, and Android 15 safe areas — and building Android Gradle projects locally on a 5.8 GiB RAM laptop risks OOM kills. |
| **2** | **Combinatory play** — *"freely list competing hypotheses before writing code"* | Evaluate 4 competing Android packaging architectures (`H1`: Capacitor 7 offline-first hybrid APK; `H2`: Bubblewrap TWA APK; `H3`: Custom Android WebView wrapper; `H4`: React Native full rewrite) against offline reliability, asset bundling, native export/haptics/wake-lock parity, codebase preservation, and 5.8 GiB RAM build constraints (Section 1.3). |
| **3** | **Break dogma** — *"check which assumed constraints are merely habit"* | Break 5 dogmas: (1) *"You must install Android Studio (10+ GB) locally to build an APK"* -> False; GitHub Actions `ubuntu-latest` builds and signs APKs cleanly with zero local RAM pressure, and local fallback needs only CLI `cmdline-tools`. (2) *"TWA is always better than Capacitor for PWAs"* -> False; TWA requires Chrome installed, Digital Asset Links (`/.well-known/assetlinks.json`), and first-launch online fetch — breaking zero-network sideloaded APK reliability. (3) *"Keep `VitePWA` enabled inside a Capacitor APK"* -> Harmful; bundled `android/app/src/main/assets/public/` is already local, and Workbox SW conflicts with Capacitor's `WebViewLocalServer`. (4) *"Android WebView supports `<a download>` and `navigator.wakeLock` identically to Chrome"* -> False; WebView silently drops `<a download>` blobs and has inconsistent Wake Lock support `[]`. (5) *"Retaining `android.permission.INTERNET` means the app is secretly phoning home"* -> False; `INTERNET` is a **normal (non-dangerous)** Android permission required by Capacitor's local `https://localhost` WebView loopback server (`WebViewLocalServer`), whereas zero outbound traffic is enforced via strict CSP (`default-src 'self'; connect-src 'none'`), `usesCleartextTraffic="false"`, zero runtime `fetch()` calls, and mandatory Airplane Mode verification. |
| **4** | **Find the asymmetry** — *"locate the exact contradictory behaviour (one file/line)"* | Pinpoint 5 exact file/line asymmetries: (1) `vite.config.ts:6` (`BASE_PATH = '/alMathurat-tracker/'`) & `index.html:11-12` vs Capacitor `https://localhost/` root. (2) `src/styles/tokens.css:4-46` (`/fonts/*.woff2`) vs relative asset bundling. (3) `PreferencesModal.tsx:41-52` (`<a download>`) vs Android WebView file download restriction. (4) `App.tsx:17-46` (hash routes + `Escape`-only modal dismissal) vs Android hardware Back button. (5) `BrandFooter.tsx:46-114` (`target="_blank"`) vs WebView navigation trapping. |
| **5** | **Shift to principle theory** — *"prefer macro constraints over constructive hacks"* | Establish 5 inviolable macro principles: (P1) **Dual-Target Build Purity** (`BUILD_TARGET=web` stays byte-compatible with GitHub Pages; `BUILD_TARGET=android` outputs relative assets with zero SW). (P2) **Thin Platform Bridge** (all native differences isolated behind `src/platform/PlatformBridge` — zero `Capacitor.*` imports scattered in UI components). (P3) **True Zero-Network Offline APK** (all 41 items, Uthmani fonts, icons, audio chimes bundled inside APK; zero analytics/trackers). (P4) **Cryptographic Supply-Chain Integrity** (APK Signature Scheme v2 + v3, `apksigner verify`, published SHA-256 checksum, keystore never committed to git). (P5) **Hardware-Aware Build Discipline** (CI-first on `ubuntu-latest`, strict JVM/Node memory caps locally). |
| **6** | **Postulates + operational definitions** — *"write observable acceptance criteria"* | Operationalize measurable pass/fail thresholds: `BUILD_TARGET=android` produces `0` occurrences of `/alMathurat-tracker/` in `dist/index.html` and `0` `sw.js` files; universal release APK `< 10 MB`; `apksigner verify --verbose` reports `Verified using v2 scheme (APK Signature Scheme v2): true` and `v3: true`; cold-start `< 1.5s` `[]`; Back button closes modal -> returns to `#/` -> double-tap exits; JSON export opens Android Share sheet; `npm run verify:all` passes 100% with zero web regressions. |
| **7** | **Laborious formalization** — *"make the smallest precise change"* | Formalize `BUILD_TARGET` Vite contract, `interface PlatformBridge`, `WebPlatformBridge` vs `AndroidPlatformBridge`, `capacitor.config.ts`, `AndroidManifest.xml`, `android/app/build.gradle`, `MainActivity.java`, `.github/workflows/build-android-apk.yml`, `apk-release.json`, and storage/migration schemas (Section 5). |
| **8** | **Empirical validation** — *"run tests; confirm with command output"* | Execute `PoC-1`..`PoC-6`, Vitest unit tests for `PlatformBridge` + Back button state machine, GitHub Actions signed APK build + `apksigner verify` + `sha256sum`, and physical Android phone sideload + Airplane Mode + WebApp-to-APK migration smoke tests (Milestones `M0`..`M8`). |
| **9** | **Sustain** — *"record lessons for long-horizon effort"* | Maintain keystore backup custody SOP, deterministic semantic versioning (`versionCode` monotonic increment), GitHub Releases changelog + SHA-256 manifest, and privacy-preserving Android feedback template (Section 7.3). |

### 1.3 Competing Architectural Hypotheses (Calibrated Confidence)

| Hypothesis | Architecture | Confidence | Pros | Cons | Evidence / Quote Basis |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **H1 (Selected)** | **Capacitor 7 Offline-First Hybrid Android APK** (`@capacitor/core`, `@capacitor/android`, `@capacitor/app`, `@capacitor/filesystem`, `@capacitor/share`, `@capacitor/haptics`, `@capacitor/browser`, `@capacitor/status-bar`, `@capacitor/splash-screen`, `@capacitor-community/keep-awake`) | **0.91** | Bundles 100% of `dist/` (~796 KB incl. WOFF2 fonts) directly inside APK (`assets/public/`) for instant offline cold start with zero first-launch internet needed; reuses 99% of existing React 19 + Vite 6 + TypeScript 5.7 + `idb` 8.0.2 code; solves WebView `<a download>`, hardware Back button, haptics, wake lock, status bar, and external links via clean official plugins; builds headless in GitHub Actions `ubuntu-latest`; `< 10 MB` universal APK. | Requires thin `PlatformBridge` abstraction (~150 LOC), `BUILD_TARGET=android` branch in `vite.config.ts`, and `android/` Gradle project (~100 KB tracked config). Runs on Android System WebView (requires API 24+ / modern WebView) `[]`. | Existing app is already pure client-side React 19 + Vite 6 + `idb` (`package.json:22-47`). `AGENTS.md`: `"Make the smallest coherent change that satisfies the requirement."` Exact on-device cold-start ms to be verified in `M8` `[]`. |
| **H2 (Rejected)** | **Bubblewrap TWA (Trusted Web Activity) APK** wrapping `https://abdulaizat.github.io/alMathurat-tracker` | **0.42** | Tiny APK (~1–2 MB); shares Chrome origin (`https://abdulaizat.github.io`) so existing Chrome IndexedDB is shared automatically; uses Chrome's full engine (Wake Lock, `<a download>`). | **Fails offline-first sideload requirement**: TWA does NOT bundle web assets inside the APK — first launch after sideloading requires internet to fetch from GitHub Pages; requires Chrome/supported browser installed; requires hosting `/.well-known/assetlinks.json` at GitHub Pages root (`https://abdulaizat.github.io/.well-known/assetlinks.json`, which requires a separate `abdulaizat.github.io` user-site repo outside `/alMathurat-tracker/`), otherwise Chrome shows an ugly browser URL bar permanently. | Repo deploys to subpath `BASE_PATH = '/alMathurat-tracker/'` (`vite.config.ts:6`), not root domain. OEM devices without Chrome or with disabled Chrome fall back to Custom Tabs `[]` ("No relevant quotes found."). |
| **H3 (Rejected)** | **Custom Android WebView Wrapper (Manual Kotlin/Java Activity)** | **0.35** | Minimal third-party dependencies; full low-level control over `WebViewClient` and `WebViewAssetLoader`. | Reinvents Capacitor's battle-tested `WebViewLocalServer`, `FileProvider` share intents, `OnBackPressedDispatcher` bridge, `HapticFeedback`, `KeepScreenOn`, and `StatusBar` edge-to-edge plumbing manually in Java/Kotlin — dramatically higher bug surface and maintenance burden. | Violates smallest-coherent-change discipline (`AGENTS.md`: `"Do not add unrelated features, refactors, abstractions..."`). Maintenance cost on Android 15 edge-to-edge APIs unbenchmarked `[]`. |
| **H4 (Rejected)** | **React Native / Expo Full Rewrite** | **0.12** | Native Android widgets (`Text`, `Pressable`, `AsyncStorage`/`SQLite`). | Requires rewriting 100% of UI components, CSS custom properties (`tokens.css`), atmospheric dawn/dusk styling, `idb` storage layer, Web Audio chime synthesizer (`soundFx.ts`), and all existing Vitest suites; creates two diverging codebases (Web vs Android); Expo/Metro/RN native C++ binaries bloat APK to 35–60+ MB `[]` and heavily strain 5.8 GiB RAM. | Directly contradicts preserving the verified React 19 + Vite 6 codebase (`package.json:22-47`). Exact RN APK size for this app unmeasured `[]` ("No relevant quotes found."). |

---

## Section 2: 4-Phase R&D-to-Market Workflow (WebApp -> Android APK)

```mermaid
flowchart TD
    subgraph P1["1. RESEARCH PHASE: ASYMMETRY & CONSTRAINT DISCOVERY"]
        R1["1.1 Audit WebApp Repo Assets, Routing, Storage, Plugins"] --> R2["1.2 Evaluate H1-H4 Packaging Hypotheses"]
        R2 --> R3["1.3 Identify 5 Exact Web-vs-Android Asymmetries"]
        R3 --> R4["1.4 Define Host RAM & Android 15 Constraints"]
    end

    subgraph P2["2. INVENTION PHASE: BRIDGE & PROTOTYPING"]
        I1["2.1 Design BUILD_TARGET=web|android Contract"] --> I2["2.2 Architect PlatformBridge & Back-Button FSM"]
        I2 --> I3["2.3 Execute PoC-1 through PoC-6 with Pass/Fail Gates"]
        I3 --> I4["2.4 Validate Release Signing & Offline Asset Integrity"]
    end

    subgraph P3["3. INNOVATION PHASE: CI BUILD, SIGNING & DISTRIBUTION"]
        N1["3.1 Automate Signed APK Build on GitHub Actions ubuntu-latest"] --> N2["3.2 Publish alMathurat-tracker_v1.apk + .sha256 on GitHub Releases"]
        N2 --> N3["3.3 Add Download APK CTA & Sideload Guide to GitHub Pages"]
        N3 --> N4["3.4 Verify WebApp-to-APK ExportPayloadV2 Migration on Device"]
    end

    subgraph P4["4. SYSTEMIC FEEDBACK LOOP: POST-INSTALL SUSTAINABILITY"]
        F1["4.1 Real-Device Android 7-15 Sideload & Play Protect Feedback"] --> F2["4.2 Diagnostics JSON & GitHub Issue Triage (Android Label)"]
        F2 --> F3["4.3 Monotonic versionCode Releases & v1.1 Hypotheses"]
    end

    R4 --> I1
    I4 --> N1
    N4 --> F1
    F3 -.-> R1
```

| Phase | Core Deliverables | Exit Gate |
| :--- | :--- | :--- |
| **1. Research** | Quote-backed repo audit, H1–H4 decision matrix, 6 formal risk invariants | All 5 Web-vs-Android asymmetries traced to exact file/line; H1 selected |
| **2. Invention** | `BUILD_TARGET` Vite contract, `PlatformBridge` interface, `PoC-1`..`PoC-6` scripts | All 6 PoCs pass quantitative pass/fail thresholds; `npm run verify:all` green |
| **3. Innovation** | `.github/workflows/build-android-apk.yml`, signed `alMathurat-tracker_v1.apk` + `.sha256`, GitHub Releases + Pages Download CTA | `apksigner verify` v2/v3 PASS; APK `< 10 MB`; on-device Airplane Mode & migration smoke tests PASS |
| **4. Systemic Feedback** | Copy-diagnostics includes `platform: 'android'`, `appVersion`, `androidSdk`; GitHub Issue template; release checklist | Keystore backup verified; update SOP ready for `v1.1.0` (`versionCode = 2`) |

---

## Section 3: Pillar 1 — Proofs of Concept (PoCs)

Each Proof of Concept isolates one high-risk WebApp-to-APK asymmetry before full implementation. Every PoC includes exact runnable commands, minimal verification code/config, expected output, and quantitative **Pass/Fail** thresholds.

### PoC-1: Target-Aware Vite Build (`BUILD_TARGET=android` vs `BUILD_TARGET=web`)
- **Risk Mitigated**: Subpath `/alMathurat-tracker/` leaks, root-absolute `/fonts/*.woff2` 404s, and Workbox `sw.js` interception inside Capacitor WebView (`vite.config.ts:6`, `index.html:11-12`, `src/styles/tokens.css:4-46`).
- **Verification Hypothesis**: Building with `BUILD_TARGET=android` produces a self-contained relative-path `dist/` with zero `/alMathurat-tracker/` references and zero Service Worker files, while default `BUILD_TARGET=web` remains 100% compatible with GitHub Pages.
- **Minimal Config Pattern**:
  - `vite.config.ts`: `const isAndroid = process.env.BUILD_TARGET === 'android';`, `base: isAndroid ? './' : BASE_PATH`, conditional `...(isAndroid ? [] : [VitePWA(...)])`.
  - `index.html`: Replace hardcoded `/alMathurat-tracker/favicon.svg` with `%BASE_URL%favicon.svg` and `/alMathurat-tracker/icons/apple-touch-icon.png` with `%BASE_URL%icons/apple-touch-icon.png` (Vite substitutes `%BASE_URL%` automatically with `/alMathurat-tracker/` for web and `./` for android).
  - `src/styles/tokens.css`: Move or reference fonts cleanly so Vite resolves `./fonts/*.woff2` relative to `dist/` (or bundle via `@fontsource/*` / `url('../fonts/...')` / public base-relative resolution verified in `dist/assets/*.css`).
- **Runnable Commands**:
```bash
# 1. Build Web target (GitHub Pages regression check)
BUILD_TARGET=web npm run build
test -f dist/sw.js && grep -q '/alMathurat-tracker/' dist/index.html && echo "WEB_TARGET_OK"

# 2. Build Android target (Capacitor asset check)
BUILD_TARGET=android npm run build
! test -f dist/sw.js && echo "NO_SW_OK"
! grep -q '/alMathurat-tracker/' dist/index.html && echo "NO_SUBPATH_LEAK_OK"
! grep -rnE "url\(['\"]?/fonts/" dist/assets/*.css && echo "NO_ROOT_FONT_LEAK_OK"
du -sh dist/
```
- **Expected Output**:
  - `WEB_TARGET_OK`, `NO_SW_OK`, `NO_SUBPATH_LEAK_OK`, `NO_ROOT_FONT_LEAK_OK`, and `dist/` total size `<= 1.2M`.
- **Pass/Fail Threshold**:
  - **PASS**: `0` matches for `/alMathurat-tracker/` in Android `dist/index.html`; `0` `sw.js` / `workbox-*.js` files in Android `dist/`; `0` root-absolute `/fonts/` URLs in `dist/assets/*.css`; Web build retains `dist/sw.js` and `/alMathurat-tracker/`.
  - **FAIL**: Any subpath leak, root-absolute font URL in Android CSS, or missing `sw.js` in Web build.

### PoC-2: Capacitor 7 Android Shell, Offline Font Rendering & Storage Persistence
- **Risk Mitigated**: Bundled assets failing to load under `https://localhost`, Arabic `Scheherazade New` font falling back to system serif, or IndexedDB (`alMathuratTrackerDB`) failing to persist across app restarts inside Android System WebView `[]`.
- **Runnable Commands**:
```bash
# Sync Android web assets into Capacitor Android project
BUILD_TARGET=android npm run build
npx cap sync android

# Verify bundled assets & fonts exist inside Android APK asset tree
test -f android/app/src/main/assets/public/index.html && echo "ASSETS_INDEX_OK"
ls -1 android/app/src/main/assets/public/fonts/*.woff2 | wc -l
grep -q "androidScheme: 'https'" capacitor.config.ts && echo "HTTPS_ORIGIN_OK"
```
- **Expected Output**:
  - `ASSETS_INDEX_OK`, font file count `== 8` (Fredoka 500/600/700, Nunito 400/600/700, Scheherazade New 400/700), `HTTPS_ORIGIN_OK`.
- **Pass/Fail Threshold**:
  - **PASS**: All 8 WOFF2 font files present in `android/app/src/main/assets/public/fonts/`; `capacitor.config.ts` enforces `server.androidScheme = 'https'`; on-device Airplane Mode launch renders Arabic Uthmani glyphs in `Scheherazade New` (`document.fonts.check('16px "Scheherazade New"') === true`) and retains tap count after force-close + relaunch `[]`.
  - **FAIL**: Missing font files, blank WebView screen, or IndexedDB reset on relaunch.

### PoC-3: Native JSON Export & Share Bridge (Replacing WebView `<a download>`)
- **Risk Mitigated**: `src/components/Settings/PreferencesModal.tsx:41-52` uses `<a download>` which Android WebView silently ignores without throwing an error, making backup export impossible on Android.
- **Verification Code Pattern (`src/platform/androidBridge.ts`)**:
```ts
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function exportJsonNative(filename: string, jsonText: string): Promise<string> {
  const written = await Filesystem.writeFile({
    path: filename,
    data: jsonText,
    directory: Directory.Cache,
    encoding: Encoding.UTF8
  });
  await Share.share({
    title: filename,
    text: 'NurMathurat Ceria Backup JSON',
    url: written.uri,
    dialogTitle: 'Save or Share Backup'
  });
  return written.uri;
}
```
- **Runnable Commands (Unit Test + Static Contract Check)**:
```bash
# Run mocked PlatformBridge unit test verifying Filesystem.writeFile + Share.share invocation
npx vitest run src/platform/__tests__/androidBridge.test.ts --maxWorkers=2 --pool=forks
```
- **Expected Output**:
  - Vitest reports `1 passed` verifying `Filesystem.writeFile` called with `Directory.Cache`, `Encoding.UTF8`, valid JSON payload, and `Share.share` called with the returned `file://` URI.
- **Pass/Fail Threshold**:
  - **PASS**: Unit test passes 100%; on Android device, tapping **Eksport / Export** opens the native Android Share sheet with `nurmathurat-backup-YYYY-MM-DD.json`, and saving/re-importing that file via **Import** restores exact session/streak/badge counts `[]`.
  - **FAIL**: Silent no-op on Android tap, `FileUriExposedException` crash, or corrupted UTF-8 Arabic/Malay characters on re-import.

### PoC-4: Android 15 Edge-to-Edge Safe-Area Insets & Hardware Back Button State Machine
- **Risk Mitigated**: Android 15 (`targetSdk 35`) enforces edge-to-edge rendering (`index.html:5` has `viewport-fit=cover` without `env(safe-area-inset-*)`), causing the top header to overlap the status bar / punch-hole camera and bottom controls to overlap the gesture navigation pill. Simultaneously, pressing Android's hardware/gesture Back button exits the app abruptly while a modal or `#/progress` view is open (`src/App.tsx:17-46`).
- **Verification CSS & State Machine Pattern**:
```css
/* src/styles/global.css */
.app-shell {
  padding-top: max(env(safe-area-inset-top, 0px), var(--android-status-bar-height, 0px));
  padding-bottom: max(env(safe-area-inset-bottom, 0px), 12px);
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: env(safe-area-inset-right, 0px);
}
```
- **Runnable Commands**:
```bash
# 1. Verify safe-area CSS rules exist
grep -q "safe-area-inset-top" src/styles/global.css && echo "SAFE_AREA_CSS_OK"

# 2. Verify backButton listener & deterministic priority state machine unit tests
npx vitest run src/platform/__tests__/backButton.test.ts --maxWorkers=2 --pool=forks
```
- **Expected Output**:
  - `SAFE_AREA_CSS_OK` and Vitest reports all 4 state transitions passing:
    1. Modal open (`settingsOpen || guideOpen || celebrationOpen`) -> `backButton` closes modal, does NOT navigate or exit.
    2. No modal, `view !== 'tracker'` (`#/progress` or `#/guide`) -> `backButton` navigates to `#/`.
    3. No modal, `view === 'tracker'`, first press -> shows localized toast (`"Tekan sekali lagi untuk keluar"` / `"Press back again to exit"`), sets 2000 ms armed window.
    4. Second press within `<= 2000 ms` -> invokes `App.exitApp()`.
- **Pass/Fail Threshold**:
  - **PASS**: 4/4 state-machine unit tests pass; on Android 15 device/emulator, `TopBar` sits strictly below the status bar (`y >= statusBarHeight`) with zero overlap `[]`.
  - **FAIL**: Instant app exit from modal/sub-route, or status bar overlapping `TopBar` buttons.

### PoC-5: Release Keystore Generation, APK v2/v3 Signing, `apksigner verify` & SHA-256 Checksum
- **Risk Mitigated**: Unsigned or debug-signed APKs fail Play Protect trust checks and block future in-place upgrades (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`).
- **Runnable Commands (Keystore Generation using already-installed OpenJDK 17 `keytool` + Post-Build Verification)**:
```bash
# 1. Generate PKCS12 release keystore locally (store OUTSIDE git, e.g., ~/.keys/)
mkdir -p ~/.keys && chmod 700 ~/.keys
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore ~/.keys/nurmathurat-release.jks \
  -alias nurmathurat-v1 \
  -keyalg RSA \
  -keysize 4096 \
  -validity 10000 \
  -dname "CN=NurMathurat Ceria, OU=Mobile, O=abdulaizat, L=Kuala Lumpur, ST=WP, C=MY"

# 2. Verify APK signature after Gradle assembleRelease (CI or local build-tools 35.0.0)
"${ANDROID_HOME}/build-tools/35.0.0/apksigner" verify --verbose --print-certs \
  release-artifacts/alMathurat-tracker_v1.apk

# 3. Generate and verify deterministic SHA-256 checksum
(cd release-artifacts && sha256sum alMathurat-tracker_v1.apk > alMathurat-tracker_v1.apk.sha256)
(cd release-artifacts && sha256sum -c alMathurat-tracker_v1.apk.sha256)
```
- **Expected Output**:
  - `Verifies`
  - `Verified using v1 scheme (JAR signing): false` (or `true`)
  - `Verified using v2 scheme (APK Signature Scheme v2): true`
  - `Verified using v3 scheme (APK Signature Scheme v3): true`
  - `alMathurat-tracker_v1.apk: OK`
- **Pass/Fail Threshold**:
  - **PASS**: `apksigner verify` exits `0` with both v2 and v3 schemes `true`; `sha256sum -c` exits `0`; `git status --porcelain` shows `0` `.jks`/`.keystore`/`keystore.properties` files tracked.
  - **FAIL**: Missing v2/v3 signature, non-zero `apksigner` exit code, or keystore file inside git tree.

### PoC-6: Anti-OOM RAM-Capped Gradle/JVM Build & GitHub Actions CI APK Pipeline
- **Risk Mitigated**: Local Intel i5-8350U host has only **5.8 GiB RAM + 3.0 GiB swap**; default Gradle daemon + parallel workers + Node build easily spikes > 4.5 GiB RSS and triggers Linux OOM killer.
- **Runnable Commands**:
```bash
# Local RAM-capped build profile (if optional CLI-only Android SDK is installed)
export NODE_OPTIONS="--max-old-space-size=1536 --experimental-global-webcrypto"
export GRADLE_OPTS="-Dorg.gradle.daemon=false -Dorg.gradle.jvmargs=-Xmx2048m -Dorg.gradle.workers.max=2"

BUILD_TARGET=android npm run build
npx cap sync android
/usr/bin/time -v bash -c "cd android && ./gradlew assembleRelease --no-daemon --max-workers=2" \
  2> .loop/out/gradle-rss.log
grep "Maximum resident set size" .loop/out/gradle-rss.log
```
- **Expected Output**:
  - `BUILD SUCCESSFUL` and `Maximum resident set size (kbytes)` `<= 2621440` (2.5 GiB) for Gradle JVM, keeping total host RAM well under 5.8 GiB.
  - On GitHub Actions (`ubuntu-latest`, 7 GiB RAM), `.github/workflows/build-android-apk.yml` completes end-to-end (Node build -> `cap sync` -> Gradle `assembleRelease` -> `apksigner verify` -> `sha256sum` -> GitHub Release upload) in `< 6 minutes` `[]`.
- **Pass/Fail Threshold**:
  - **PASS**: Exit code `0`, zero OOM kill (`SIGKILL` / exit 137), peak Gradle RSS `< 2.6 GiB` locally, output APK size `< 10 MB` (`10485760` bytes).
  - **FAIL**: OOM exit `137`, swap thrashing stall, or APK size `>= 10 MB`.

---

## Section 4: Pillar 2 — Comprehensive Requirements Specification

### 4.1 Functional Requirements (`FR-001` .. `FR-024`)

#### A. Offline Core Parity with WebApp (`https://abdulaizat.github.io/alMathurat-tracker`)
| ID | Requirement | Verification Method |
| :--- | :--- | :--- |
| **FR-001** | The Android APK SHALL bundle 100% of the Al-Mathurat dataset (41 canonical items: 25 Al-Sughra, 41 Al-Kubra) for daily recitation after **Solat Subuh (Pagi)** and **Solat Asar (Petang)** with zero network dependency. | Airplane Mode cold start + full item traversal |
| **FR-002** | The APK SHALL preserve Dual Translation Language Mode (`ar-ms` Arabic + Bahasa Malaysia default; `ar-en` Arabic + English alternate), always-on Uthmani Arabic (`dir="rtl" lang="ar"`), independent Rumi toggle, and Light/Dark + Subuh/Asar themes. | Toggle `BM \| EN`, Rumi, Dark mode offline |
| **FR-003** | The APK SHALL bundle all 8 self-hosted WOFF2 fonts (`Fredoka`, `Nunito`, `Scheherazade New`) locally inside `android/app/src/main/assets/public/fonts/` so Arabic diacritics (*harakat*) render crisply offline. | `PoC-2` font check + on-device visual check |
| **FR-004** | The APK SHALL preserve tactile tap-to-count, undo, item reset, session reset, auto-advance, daily *istiqamah* calendar, streak summaries, and all 6 badges (`first_subuh`, `first_asar`, `streak_3`, `streak_7`, `kubra_complete`, `streak_30`). | Vitest suite + on-device completion test |
| **FR-005** | The APK SHALL preserve zero-asset Web Audio API chimes (`src/services/soundFx.ts`), unlocking `AudioContext` on the first user tap gesture in Android WebView. | On-device tap chime & completion fanfare test |

#### B. Native Android Bridge & UX Enhancements
| ID | Requirement | Verification Method |
| :--- | :--- | :--- |
| **FR-006** | In Android APK mode, tapping **Eksport / Export** in `PreferencesModal` SHALL serialize `ExportPayloadV2` JSON via `@capacitor/filesystem` (`Directory.Cache`) and open the native Android Share/Save sheet via `@capacitor/share`. | `PoC-3` unit test + on-device share/save test |
| **FR-007** | In Android APK mode, tapping **Import** in `PreferencesModal` SHALL accept `.json` files via Android's document picker (`<input type="file" accept="application/json,.json">`), validate `ExportPayloadV1`/`ExportPayloadV2`, and restore sessions, streaks, badges, and preferences losslessly. | Cross-origin WebApp -> APK import test |
| **FR-008** | In Android APK mode, haptics SHALL invoke `@capacitor/haptics` (`ImpactStyle.Light` on tap, `NotificationType.Success` on item/session completion) when `preferences.hapticsEnabled` is `true`, falling back to `navigator.vibrate` on Web. | Unit test + on-device vibration check |
| **FR-009** | In Android APK mode, Screen Wake Lock SHALL invoke `@capacitor-community/keep-awake` (`KeepAwake.keepAwake()` / `KeepAwake.allowSleep()`) when `preferences.wakeLockEnabled` is `true`, avoiding Android WebView's unreliable `navigator.wakeLock` support `[]`. | Unit test + 2-minute screen-on idle check |
| **FR-010** | The Android hardware/gesture Back button (`@capacitor/app` `backButton` event) SHALL follow a deterministic 4-level priority state machine: (1) close open modal (`PreferencesModal`, `GuideModal`, `CelebrationModal`), (2) navigate from `#/progress` or `#/guide` back to `#/`, (3) on `#/` show localized 2000 ms double-tap toast, (4) second press within 2000 ms calls `App.exitApp()`. | `PoC-4` unit test + on-device Back test |
| **FR-011** | External HTTP/HTTPS links in `BrandFooter.tsx` (`tanzil.net`, `quran.com`, `islam.gov.my`, GitHub, Instagram, YouTube) SHALL open in Android Custom Tabs / external browser via `@capacitor/browser` rather than replacing or trapping the app WebView. `mailto:` links SHALL dispatch Android's native email chooser. | Unit test + on-device link click check |
| **FR-012** | The APK SHALL apply Android 15 edge-to-edge safe-area padding (`env(safe-area-inset-top/bottom/left/right)`) and dynamically sync the Android status bar style/color (`@capacitor/status-bar`) with active Subuh/Asar and Light/Dark themes. | Android 15 device/emulator visual check |
| **FR-013** | The APK SHALL display a branded Adaptive Launcher Icon (foreground + `#FFF6DC` background) and Launch Splash Screen (`@capacitor/splash-screen`) that auto-hides once React mounts (`ready === true`) with zero white flash. | Cold-start visual check on Android 8–15 |
| **FR-014** | Diagnostics copy (`App.tsx:48-64`) SHALL include `platform: 'web' | 'android'`, `appVersion` (synced from `package.json` via `__APP_VERSION__`), and `storageEngine` for accurate Android bug triage. | Unit test + diagnostics clipboard check |

#### C. Dual-Target Build, Distribution & Sideload Installation UX
| ID | Requirement | Verification Method |
| :--- | :--- | :--- |
| **FR-015** | `BUILD_TARGET=web` (default) SHALL produce byte-compatible GitHub Pages output (`base: '/alMathurat-tracker/'`, `VitePWA` enabled) with zero regressions to `https://abdulaizat.github.io/alMathurat-tracker`. | `npm run verify:all` + `PoC-1` |
| **FR-016** | `BUILD_TARGET=android` SHALL produce relative-path output (`base: './'`, `VitePWA` disabled, zero `sw.js`, zero `/alMathurat-tracker/` leaks). | `PoC-1` |
| **FR-017** | The GitHub Actions APK pipeline (`.github/workflows/build-android-apk.yml`) SHALL produce a release-signed universal APK named exactly **`alMathurat-tracker_v1.apk`** alongside **`alMathurat-tracker_v1.apk.sha256`**. | CI workflow run & Release asset inspection |
| **FR-018** | Both `alMathurat-tracker_v1.apk` and `alMathurat-tracker_v1.apk.sha256` SHALL be published as immutable assets on **GitHub Releases** (`v1.0.0`) under `https://github.com/abdulaizat/alMathurat-tracker/releases`. | `curl -I` / browser download verification |
| **FR-019** | The live WebApp at `https://abdulaizat.github.io/alMathurat-tracker` SHALL display a non-intrusive, bilingual (`ar-ms` / `ar-en`) **"Muat Turun Aplikasi Android (.apk)" / "Download Android App (.apk)"** CTA (hidden when already running inside the Android APK!) linking directly to `alMathurat-tracker_v1.apk` + SHA-256 + 4-step sideload installation instructions. | Web vs APK conditional rendering test |
| **FR-020** | The WebApp download guide SHALL include a 3-step **WebApp-to-APK Data Migration** guide explaining how to tap **Export JSON** on `https://abdulaizat.github.io/alMathurat-tracker` and **Import JSON** inside `alMathurat-tracker_v1.apk` to transfer existing streaks and badges across the `https://abdulaizat.github.io` -> `https://localhost` origin boundary. | On-device end-to-end migration test |
| **FR-021** | `package.json:4` (`"1.0.0"`) and `src/App.tsx:50` (`appVersion: '2.0.0'`) SHALL be reconciled via Vite `define: { __APP_VERSION__: JSON.stringify(pkg.version) }` so WebApp, APK `versionName`, and diagnostics report a single source of truth (`1.0.0`). | Typecheck + unit test |
| **FR-022** | The APK SHALL NOT bundle or expose the "Download APK" CTA inside itself (`platform.isNativeAndroid === true` hides the web-only download banner). | Unit test (`AndroidPlatformBridge`) |
| **FR-023** | The APK SHALL preserve active session progress and preferences across Android backgrounding (`onPause`/`onStop`), screen rotation, and process recreation without data loss. | On-device background + rotate + reopen test |
| **FR-024** | The APK SHALL publish a static `public/apk-release.json` manifest on GitHub Pages containing version, `versionCode`, download URL, byte size, and SHA-256 checksum for transparent verification. | JSON schema validation + HTTP check |

### 4.2 Non-Functional Requirements (`NFR-001` .. `NFR-016`)

#### A. Android OS Compatibility & Performance
| ID | Category | Requirement | Target / Threshold |
| :--- | :--- | :--- | :--- |
| **NFR-001** | Android API Levels | `minSdk = 24` (Android 7.0 Nougat), `targetSdk = 35` (Android 15), `compileSdk = 35`. | Covers > 97% active Android devices while meeting Android 15 security & edge-to-edge compliance `[]` |
| **NFR-002** | ABI Packaging | Universal APK (pure Java/Kotlin + WebView assets, zero native `.so` binaries). | Single `alMathurat-tracker_v1.apk` works on `arm64-v8a`, `armeabi-v7a`, `x86_64` |
| **NFR-003** | APK Size Budget | Release-signed `alMathurat-tracker_v1.apk` with R8/ProGuard resource shrinking (`minifyEnabled true`, `shrinkResources true`). | **`< 10 MB`** (expected ~3.5–5.5 MB `[]`) |
| **NFR-004** | Cold Start Latency | Time from launcher tap to interactive Recitation Stage on mid-range Android phone. | **`< 1.5 s`** `[]` |
| **NFR-005** | Tap-to-Paint Latency | Tap counter response time inside Android System WebView. | **`< 50 ms`** `[]` |
| **NFR-006** | WebView Compatibility | Compatible with Android System WebView Chromium 90+ (ES2020 target matching `vite.config.ts:47`). | Zero ES2022+ syntax crashes on older Android 7–10 WebViews |

#### B. Signing, Keystore Custody, Permissions & Security
| ID | Category | Requirement | Target / Threshold |
| :--- | :--- | :--- | :--- |
| **NFR-007** | APK Signing Scheme | Sign release APK with **APK Signature Scheme v2 + v3** using RSA 4096-bit PKCS12 keystore (`validity 10000` days / ~27 years). | `apksigner verify --verbose` reports v2=`true`, v3=`true` |
| **NFR-008** | Keystore Secrecy | Release keystore (`*.jks`, `*.keystore`) and `keystore.properties` MUST NEVER be committed to git; CI uses encrypted GitHub Actions Secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`). | `git log --all -- '*.jks' '*.keystore'` returns empty |
| **NFR-009** | Deterministic Checksum | Every published APK MUST ship with `alMathurat-tracker_v1.apk.sha256` generated via `sha256sum` in CI. | `sha256sum -c` returns `OK` |
| **NFR-010** | Least-Privilege Permissions | `AndroidManifest.xml` SHALL declare **zero dangerous permissions** (no `ACCESS_FINE_LOCATION`, `CAMERA`, `READ_CONTACTS`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `RECORD_AUDIO`). Retain `android.permission.INTERNET` (**normal, non-dangerous** permission required for Capacitor's local `https://localhost` WebView loopback server) and `android.permission.VIBRATE` (haptics), while enforcing **zero outbound network traffic** via strict CSP (`default-src 'self'; connect-src 'none'`), `android:usesCleartextTraffic="false"`, zero runtime `fetch()` calls, and mandatory Airplane Mode testing (`PoC-2` / `T-035`). | `0` dangerous permissions; `android:allowBackup="true"`, `android:usesCleartextTraffic="false"`, `0` outbound requests in Airplane Mode |
| **NFR-011** | Play Protect & Sideload UX | Because `alMathurat-tracker_v1.apk` is sideloaded outside Google Play, the install guide MUST transparently explain Android's **"Install unknown apps"** permission and **"Google Play Protect — Unrecognized app developer"** prompt (`More details -> Install anyway`) and how users can verify the SHA-256 hash before installing. | Clear bilingual 4-step guide on GitHub Pages |
| **NFR-012** | Zero PII & Child Safety | Zero analytics SDKs, zero ad SDKs, zero crash-reporting telemetry, zero network calls during normal recitation. | Offline packet capture = `0` outbound requests `[]` |

#### C. Hardware & Toolchain Constraints
| ID | Category | Requirement | Target / Threshold |
| :--- | :--- | :--- | :--- |
| **NFR-013** | Primary CI Builder | All production signed APKs SHALL build reproducibly on GitHub Actions (`ubuntu-latest`, 7 GiB RAM, preinstalled Android SDK + **Temurin JDK 21** required by Capacitor 7 `JavaVersion.VERSION_21` + Node 20). | Zero dependency on local Android Studio |
| **NFR-014** | Local Anti-OOM & Toolchain Caps | Local host (Intel i5-8350U, **5.8 GiB RAM**, **3.0 GiB swap**, **OpenJDK 17** for local `keytool`, local Node `v18.19.1`) MUST upgrade local Node to **>= 20 LTS** (matching `package.json` `engines.node: ">=20.0.0"` and `@capacitor/cli ^7.0.0`), install **JDK 21** if running optional local Gradle builds, and enforce `org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m`, `org.gradle.daemon=false`, `org.gradle.workers.max=2`, and `NODE_OPTIONS=--max-old-space-size=1536`. | Peak local RSS `< 2.6 GiB`; zero OOM (`exit 137`) |
| **NFR-015** | Test & Lint Parity | Existing `npm run verify:all` (`typecheck`, `lint`, `test:run`, `verify_aesthetics_tokens.sh`, `build`) MUST remain 100% green after all Capacitor/PlatformBridge additions. | `exit 0` on every commit |
| **NFR-016** | Upgrade Compatibility | Future releases (`v1.1.0`, `v2.0.0`) MUST reuse the exact same `applicationId` (`io.github.abdulaizat.almathurat`) and release signing key while strictly incrementing `versionCode` (`1 -> 2 -> 3`). | In-place Android upgrade preserves `alMathuratTrackerDB` |

---

## Section 5: Pillar 3 — Technical Architecture Design (Tailored to Project Stack)

### 5.1 Recommended Tech Stack & Exact Package Versions
Tailored strictly to existing `package.json` (`react: ^19.0.0`, `vite: ^6.0.6`, `typescript: ^5.7.2`, `idb: ^8.0.2`, `vitest: ^3.0.0`), upgraded to **Node.js >= 20 LTS** (required by `@capacitor/cli ^7.0.0`; local host `v18.19.1` upgraded via `nvm`/`fnm`) and **Temurin JDK 21** (required by `@capacitor/android ^7.0.0` `JavaVersion.VERSION_21`; local **OpenJDK 17** used only for `keytool` keystore generation):

| Layer | Package / Tool | Pinned Version | Role |
| :--- | :--- | :--- | :--- |
| **Native Runtime Core** | `@capacitor/core` | `^7.0.0` | JS-to-Native bridge (`Capacitor.isNativePlatform()`) |
| **Android Platform** | `@capacitor/android` | `^7.0.0` | `BridgeActivity`, `WebViewLocalServer` (`https://localhost`), Gradle template (`compileSdk 35`, `targetSdk 35`, `minSdk 24`) |
| **Capacitor CLI** | `@capacitor/cli` *(devDep)* | `^7.0.0` | `npx cap add android`, `npx cap sync android` |
| **Hardware Back & Lifecycle** | `@capacitor/app` | `^7.0.0` | `App.addListener('backButton', ...)`, `App.exitApp()`, `App.getInfo()` |
| **Native File Export** | `@capacitor/filesystem` | `^7.0.0` | Write `ExportPayloadV2` JSON to `Directory.Cache` |
| **Native Share Sheet** | `@capacitor/share` | `^7.0.0` | Android `ACTION_SEND` / Save to Files via `FileProvider` |
| **Native Haptics** | `@capacitor/haptics` | `^7.0.0` | Tactile tap & completion feedback (`ImpactStyle.Light`, `NotificationType.Success`) |
| **External Links** | `@capacitor/browser` | `^7.0.0` | Chrome Custom Tabs for `tanzil.net`, `quran.com`, `islam.gov.my`, GitHub |
| **Status Bar & Edge-to-Edge** | `@capacitor/status-bar` | `^7.0.0` | Sync status bar light/dark icons & Subuh/Asar background color |
| **Launch Splash** | `@capacitor/splash-screen` | `^7.0.0` | Branded launch screen hidden on React mount |
| **Screen Wake Lock** | `@capacitor-community/keep-awake` | `^7.0.0` | Native `FLAG_KEEP_SCREEN_ON` replacement for WebView Wake Lock |
| **Icon/Splash Generator** | `@capacitor/assets` *(devDep)* | `^3.0.5` | Generates Android adaptive icons (`mipmap-*`) and splash drawables from `public/icons/icon-512.png` |
| **Android Build Toolchain** | Temurin JDK 21 + Android Gradle Plugin 8.7+ + Build-Tools `35.0.0` + Node.js >= 20 | JDK 21 / SDK 35 / Node 20 | Runs on GitHub Actions `ubuntu-latest` (local OpenJDK 17 is used only for `keytool` keystore generation; JDK 21 required for optional local Gradle builds) |

### 5.2 Complete Target Directory & File Tree

```text
alMathurat_tracker/
├── .github/
│   └── workflows/
│       ├── deploy-pages.yml              # [EXISTING] GitHub Pages web deploy (BUILD_TARGET=web)
│       └── build-android-apk.yml         # [NEW] CI: build, sign, apksigner verify, sha256, Release
├── android/                              # [NEW] Capacitor 7 Android Gradle project (tracked; NO *.jks!)
│   ├── app/
│   │   ├── build.gradle                  # applicationId, versionCode=1, versionName="1.0.0", signingConfigs
│   │   ├── proguard-rules.pro            # R8 keep rules for Capacitor WebView bridge
│   │   └── src/main/
│   │       ├── AndroidManifest.xml       # Minimal permissions, FileProvider, adaptive icon, edge-to-edge
│   │       ├── assets/public/            # [GITIGNORED] Generated by `BUILD_TARGET=android npm run build && npx cap sync`
│   │       ├── java/io/github/abdulaizat/almathurat/
│   │       │   └── MainActivity.java     # Extends BridgeActivity + Android 15 edge-to-edge setup
│   │       └── res/
│   │           ├── mipmap-anydpi-v26/    # Adaptive launcher icon XML
│   │           ├── drawable/             # Splash screen & adaptive foreground/background
│   │           └── xml/file_paths.xml    # FileProvider cache-path for JSON backup sharing
│   ├── build.gradle                      # Root Gradle config
│   ├── gradle.properties                 # Anti-OOM JVM caps (-Xmx2048m, workers.max=2)
│   ├── variables.gradle                  # minSdkVersion=24, compileSdkVersion=35, targetSdkVersion=35
│   └── gradlew                           # Gradle wrapper script
├── assets/                               # [NEW] Source 1024x1024 icon & 2732x2732 splash for @capacitor/assets
├── capacitor.config.ts                   # [NEW] appId, appName, webDir='dist', androidScheme='https'
├── public/
│   ├── fonts/                            # [EXISTING] 8 WOFF2 fonts (280 KB)
│   ├── icons/                            # [EXISTING] PWA icons (40 KB)
│   └── apk-release.json                  # [NEW] Static metadata (version, URL, sha256, size) for WebApp CTA
├── scripts/
│   └── verify_android_build.sh           # [NEW] Automated PoC-1 + asset leak + APK verify script
├── src/
│   ├── platform/                         # [NEW] Thin platform abstraction layer
│   │   ├── bridge.ts                     # interface PlatformBridge + singleton factory
│   │   ├── webBridge.ts                  # Web/PWA implementation (<a download>, navigator.vibrate, wakeLock)
│   │   ├── androidBridge.ts              # Capacitor 7 native implementation (Filesystem, Share, Haptics, Browser, KeepAwake)
│   │   ├── backButton.ts                 # Deterministic 4-level Android hardware Back button FSM
│   │   └── __tests__/
│   │       ├── androidBridge.test.ts     # Mocked Capacitor plugin unit tests
│   │       └── backButton.test.ts        # 4-state Back button FSM unit tests
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── BrandFooter.tsx           # [UPDATE] Route external links via platform.openExternalUrl()
│   │   │   └── ApkDownloadBanner.tsx     # [NEW] Web-only bilingual APK download + sideload + migration CTA
│   │   └── Settings/
│   │       └── PreferencesModal.tsx      # [UPDATE] Call platform.exportJsonBackup() instead of raw <a download>
│   ├── services/
│   │   ├── soundFx.ts                    # [UPDATE] Delegate vibrate() to platform.hapticTap()
│   │   └── wakeLock.ts                   # [UPDATE] Delegate acquire/release to platform.setWakeLock()
│   ├── styles/
│   │   ├── tokens.css                    # [UPDATE] Relative font URL resolution for dual web/android targets
│   │   └── global.css                    # [UPDATE] Android 15 env(safe-area-inset-*) padding rules
│   └── App.tsx                           # [UPDATE] Register Back button FSM, sync StatusBar, hide SplashScreen, __APP_VERSION__
├── index.html                            # [UPDATE] %BASE_URL% favicon/apple-touch-icon
├── vite.config.ts                        # [UPDATE] BUILD_TARGET=web|android conditional base & VitePWA
└── package.json                          # [UPDATE] Add Capacitor deps + build:android / cap:sync scripts
```

### 5.3 Component Hierarchy Diagram (Web UI -> `PlatformBridge` -> Android Native)

```mermaid
graph TD
    subgraph ReactApp["React 19 SPA (Bundled inside android/app/src/main/assets/public/)"]
        Main["src/main.tsx"] --> App["App.tsx (HashRouter + BackButton FSM + StatusBar Sync)"]
        App --> Provider["TrackerProvider (RecitationSession, Streaks, Badges, Prefs)"]
        App --> TopBar["TopBar (Slot, Mode, BM|EN, Settings)"]
        App --> Stage["RecitationStage (ArabicCard, TapCounterButton, WiridDrawer)"]
        App --> Progress["IstiqamahCalendar & BadgeGallery"]
        App --> Modals["PreferencesModal / GuideModal / CelebrationModal"]
        App --> Footer["BrandFooter + ApkDownloadBanner (Web-only)"]
    end

    subgraph BridgeLayer["Platform Abstraction Layer (src/platform/)"]
        PB["interface PlatformBridge (src/platform/bridge.ts)"]
        WB["WebPlatformBridge (webBridge.ts)"]
        AB["AndroidPlatformBridge (androidBridge.ts)"]
        FSM["BackButtonStateMachine (backButton.ts)"]
        PB --> WB
        PB --> AB
    end

    subgraph NativeLayer["Capacitor 7 Android Native Shell (android/)"]
        Act["MainActivity.java (extends BridgeActivity)"]
        WV["Android System WebView (Origin: https://localhost)"]
        PApp["@capacitor/app (backButton, exitApp)"]
        PFS["@capacitor/filesystem + @capacitor/share (FileProvider)"]
        PHap["@capacitor/haptics (Vibrator)"]
        PBrw["@capacitor/browser (Chrome Custom Tabs)"]
        PStat["@capacitor/status-bar + @capacitor/splash-screen"]
        PWake["@capacitor-community/keep-awake (FLAG_KEEP_SCREEN_ON)"]
        Act --> WV
        Act --> PApp
        Act --> PFS
        Act --> PHap
        Act --> PBrw
        Act --> PStat
        Act --> PWake
    end

    Modals --> PB
    Footer --> PB
    Stage --> PB
    App --> FSM
    FSM --> PApp
    AB --> PApp
    AB --> PFS
    AB --> PHap
    AB --> PBrw
    AB --> PStat
    AB --> PWake
```

### 5.4 End-to-End Data Flow & State Machine Diagrams

#### Flow 1: Build, Sign, Verify & Distribute Pipeline (`alMathurat-tracker_v1.apk`)
```mermaid
flowchart LR
    Tag["git tag v1.0.0 / workflow_dispatch"] --> CI["GitHub Actions (ubuntu-latest, JDK 21, Node 20)"]
    CI --> Vite["BUILD_TARGET=android npm run build (base='./', no SW)"]
    Vite --> Cap["npx cap sync android -> assets/public/"]
    Cap --> Decode["Decode ANDROID_KEYSTORE_BASE64 -> /tmp/release.jks"]
    Decode --> Gradle["./gradlew assembleRelease (R8 shrink + v2/v3 sign)"]
    Gradle --> Rename["Copy -> alMathurat-tracker_v1.apk"]
    Rename --> Verify["apksigner verify --verbose --print-certs"]
    Verify --> Hash["sha256sum -> alMathurat-tracker_v1.apk.sha256"]
    Hash --> Release["GitHub Releases v1.0.0 (APK + .sha256)"]
    Release --> Pages["GitHub Pages Download CTA (public/apk-release.json)"]
    Pages --> Phone["Android Phone Browser -> Download -> Verify -> Install"]
```

#### Flow 2: Runtime Tap, Storage, Native Export/Share & External Link Flow
```mermaid
sequenceDiagram
    actor User as Android User
    participant UI as React UI (WebView)
    participant Repo as Storage Repository
    participant IDB as IndexedDB (alMathuratTrackerDB)
    participant Bridge as AndroidPlatformBridge
    participant OS as Android OS Plugins

    User->>UI: Tap Counter Button
    UI->>Repo: dispatch(TAP) -> saveSession()
    Repo->>IDB: put('sessions', session)
    UI->>Bridge: hapticTap('light')
    Bridge->>OS: @capacitor/haptics ImpactStyle.Light
    UI->>UI: SoundFXService.playTap() (Web Audio)

    User->>UI: Tap "Eksport / Export JSON"
    UI->>Repo: exportAllData() -> ExportPayloadV2
    UI->>Bridge: exportJsonBackup(filename, jsonText)
    Bridge->>OS: Filesystem.writeFile(Directory.Cache)
    OS-->>Bridge: file://.../nurmathurat-backup-YYYY-MM-DD.json
    Bridge->>OS: Share.share({ url }) via FileProvider
    OS-->>User: Android Share / Save to Files Sheet

    User->>UI: Tap External Link (tanzil.net / GitHub)
    UI->>Bridge: openExternalUrl(url)
    Bridge->>OS: Browser.open({ url }) (Chrome Custom Tab)
```

#### Flow 3: Android Hardware Back Button Deterministic State Machine
```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> CheckModal: Hardware/Gesture backButton event
    CheckModal --> CloseModal: settingsOpen || guideOpen || celebrationOpen
    CloseModal --> Idle: Close top modal (no navigation, no exit)

    CheckModal --> CheckRoute: No modal open
    CheckRoute --> NavigateRoot: view == 'progress' || view == 'guide'
    NavigateRoot --> Idle: window.location.hash = '#/'

    CheckRoute --> CheckExitArm: view == 'tracker' (root '#/')
    CheckExitArm --> ArmExit: armed == false
    ArmExit --> Idle: Show toast "Press back again to exit" + start 2000ms timer
    CheckExitArm --> ExitApp: armed == true (<= 2000ms)
    ExitApp --> [*]: App.exitApp()
```

#### Flow 4: Origin-Isolation & WebApp-to-APK Data Migration (`ExportPayloadV2`)
```mermaid
flowchart LR
    WebApp["Chrome Browser\nOrigin: https://abdulaizat.github.io\n(alMathuratTrackerDB + nmc:v1:*)"]
    WebApp -->|"1. Tap Settings -> Export JSON"| File["Downloads/nurmathurat-backup-YYYY-MM-DD.json\n(ExportPayloadV2)"]
    File -->|"2. Open installed alMathurat-tracker_v1.apk\nTap Settings -> Import JSON"| APK["Android APK WebView\nOrigin: https://localhost\n(alMathuratTrackerDB + nmc:v1:*)"]
    APK -->|"3. validateImportPayload() + importAllData('replace')"| Restored["100% Restored Sessions, Streaks,\nBadges & Dual-Language Prefs"]
```

### 5.5 API Contracts & Complete TypeScript Interfaces

#### 1. Vite `BUILD_TARGET` Contract (`vite.config.ts`)
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json';

export const BASE_PATH = '/alMathurat-tracker/';

export default defineConfig(() => {
  const buildTarget = process.env.BUILD_TARGET === 'android' ? 'android' : 'web';
  const isAndroid = buildTarget === 'android';

  return {
    base: isAndroid ? './' : BASE_PATH,
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __BUILD_TARGET__: JSON.stringify(buildTarget)
    },
    plugins: [
      react(),
      ...(isAndroid
        ? []
        : [
            VitePWA({
              registerType: 'autoUpdate',
              minify: false,
              includeAssets: ['favicon.svg', 'icons/*.png', 'fonts/*.woff2'],
              manifest: {
                name: 'NurMathurat Ceria — Al-Mathurat Tracker',
                short_name: 'NurMathurat',
                start_url: BASE_PATH,
                scope: BASE_PATH,
                display: 'standalone',
                background_color: '#FFF6DC',
                theme_color: '#0F8B6D',
                icons: [
                  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                  { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
                ]
              },
              workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,json,woff2,webmanifest}'],
                navigateFallback: `${BASE_PATH}index.html`,
                maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
              }
            })
          ])
    ],
    build: {
      sourcemap: false,
      minify: 'esbuild',
      target: 'es2020'
    }
  };
});
```

#### 2. `PlatformBridge` TypeScript Interface & Supporting Types (`src/platform/bridge.ts`)
```ts
export type PlatformRuntime = 'web' | 'android';

export interface ExportFileResult {
  ok: boolean;
  filename: string;
  method: 'browser-download' | 'android-share-sheet';
  uri?: string;
  error?: string;
}

export interface AppVersionInfo {
  appVersion: string;
  buildTarget: PlatformRuntime;
  nativeBuild?: string;
  androidSdkInt?: number;
}

export interface BackButtonContext {
  hasOpenModal: () => boolean;
  closeTopModal: () => void;
  getCurrentView: () => 'tracker' | 'progress' | 'guide';
  navigateToTracker: () => void;
  showExitToast: () => void;
}

export interface BackButtonHandle {
  remove: () => Promise<void>;
}

export interface PlatformBridge {
  readonly runtime: PlatformRuntime;
  readonly isNativeAndroid: boolean;

  /** Export JSON backup via browser download (Web) or Filesystem + Share (Android). */
  exportJsonBackup(filename: string, jsonText: string, dialogTitle: string): Promise<ExportFileResult>;

  /** Trigger tactile feedback via navigator.vibrate (Web) or @capacitor/haptics (Android). */
  hapticTap(intensity: 'light' | 'medium' | 'success'): Promise<void>;

  /** Keep screen awake via navigator.wakeLock (Web) or @capacitor-community/keep-awake (Android). */
  setWakeLock(enabled: boolean): Promise<boolean>;

  /** Open external links via window.open (Web) or @capacitor/browser Custom Tabs (Android). */
  openExternalUrl(url: string): Promise<void>;

  /** Sync Android status bar color & icon contrast with active Subuh/Asar + Light/Dark theme. */
  syncStatusBar(themeMode: 'light' | 'dark', slot: 'subuh' | 'asar'): Promise<void>;

  /** Hide Android native splash screen once React hydration finishes. */
  hideSplashScreen(): Promise<void>;

  /** Register deterministic Android hardware Back button state machine. */
  registerBackButton(ctx: BackButtonContext): Promise<BackButtonHandle>;

  /** Return runtime diagnostics metadata for support & bug reports. */
  getVersionInfo(): Promise<AppVersionInfo>;
}

export interface ApkReleaseMetadata {
  app: 'nurmathurat-ceria';
  applicationId: 'io.github.abdulaizat.almathurat';
  versionName: string;
  versionCode: number;
  filename: 'alMathurat-tracker_v1.apk';
  releaseDateIso: string;
  minSdk: number;
  targetSdk: number;
  sizeBytes: number;
  sha256: string;
  downloadUrl: string;
  checksumUrl: string;
  releaseNotesUrl: string;
}
```

#### 3. Capacitor 7 Configuration Contract (`capacitor.config.ts`)
```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.abdulaizat.almathurat',
  appName: 'NurMathurat Ceria',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    hostname: 'localhost'
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#FFF6DC',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
      backgroundColor: '#0F8B6D'
    }
  }
};

export default config;
```

#### 4. Android Native Contracts (`AndroidManifest.xml`, `android/app/build.gradle`, `android/gradle.properties`, `MainActivity.java`)

**`android/app/src/main/AndroidManifest.xml` (Key Security & FileProvider Contract)**:
```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Zero dangerous permissions. Normal permissions only:
         - INTERNET: required by Capacitor WebViewLocalServer (https://localhost loopback);
           zero outbound network traffic enforced via CSP (connect-src 'none'), usesCleartextTraffic="false", and Airplane Mode testing.
         - VIBRATE: optional tactile tap/completion haptics. -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:usesCleartextTraffic="false"
        android:theme="@style/AppTheme">

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
            android:exported="true"
            android:label="@string/title_activity_main"
            android:launchMode="singleTask"
            android:theme="@style/AppTheme.NoActionBarLaunch">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>
</manifest>
```

**`android/app/build.gradle` (Signing, SDK Targets & R8 Shrinking Contract)**:
```groovy
apply plugin: 'com.android.application'

def keystorePropsFile = rootProject.file("keystore.properties")
def keystoreProps = new Properties()
if (keystorePropsFile.exists()) {
    keystoreProps.load(new FileInputStream(keystorePropsFile))
}

android {
    namespace "io.github.abdulaizat.almathurat"
    compileSdk rootProject.ext.compileSdkVersion // 35

    defaultConfig {
        applicationId "io.github.abdulaizat.almathurat"
        minSdkVersion rootProject.ext.minSdkVersion       // 24
        targetSdkVersion rootProject.ext.targetSdkVersion // 35
        versionCode 1
        versionName "1.0.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        release {
            def storePath = System.getenv("ANDROID_KEYSTORE_PATH") ?: keystoreProps['storeFile']
            if (storePath) {
                storeFile file(storePath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD") ?: keystoreProps['storePassword']
                keyAlias System.getenv("ANDROID_KEY_ALIAS") ?: keystoreProps['keyAlias']
                keyPassword System.getenv("ANDROID_KEY_PASSWORD") ?: keystoreProps['keyPassword']
                enableV1Signing false
                enableV2Signing true
                enableV3Signing true
            }
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

**`android/gradle.properties` (Anti-OOM Memory Caps for 5.8 GiB RAM Host & CI)**:
```properties
org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8
org.gradle.daemon=false
org.gradle.parallel=false
org.gradle.workers.max=2
android.useAndroidX=true
android.enableJetifier=false
```

**`android/app/src/main/java/io/github/abdulaizat/almathurat/MainActivity.java`**:
```java
package io.github.abdulaizat.almathurat;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        EdgeToEdge.enable(this);
        super.onCreate(savedInstanceState);
    }
}
```

#### 5. GitHub Actions CI APK Release Workflow Contract (`.github/workflows/build-android-apk.yml`)
```yaml
name: Build & Release Android APK

on:
  push:
    tags:
      - 'v*'
  workflow_dispatch:
    inputs:
      release_tag:
        description: 'Release tag (e.g. v1.0.0)'
        required: true
        default: 'v1.0.0'

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Setup Temurin JDK 21
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21

      - name: Install npm dependencies
        run: npm ci

      - name: Run full verification suite
        run: npm run verify:all
        env:
          NODE_OPTIONS: "--max-old-space-size=1536 --experimental-global-webcrypto"

      - name: Build Android Web Bundle (BUILD_TARGET=android)
        run: |
          BUILD_TARGET=android npm run build
          bash scripts/verify_android_build.sh
          npx cap sync android
        env:
          NODE_OPTIONS: "--max-old-space-size=1536 --experimental-global-webcrypto"

      - name: Decode Release Keystore to ephemeral runner temp path
        run: |
          echo "$ANDROID_KEYSTORE_BASE64" | base64 --decode > /tmp/nurmathurat-release.jks
          chmod 600 /tmp/nurmathurat-release.jks
        env:
          ANDROID_KEYSTORE_BASE64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}

      - name: Assemble Release APK (Gradle)
        working-directory: android
        run: ./gradlew assembleRelease --no-daemon --max-workers=2
        env:
          ANDROID_KEYSTORE_PATH: /tmp/nurmathurat-release.jks
          ANDROID_KEYSTORE_PASSWORD: ${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          ANDROID_KEY_ALIAS: ${{ secrets.ANDROID_KEY_ALIAS }}
          ANDROID_KEY_PASSWORD: ${{ secrets.ANDROID_KEY_PASSWORD }}

      - name: Package, Verify Signature (v2/v3) & Generate SHA-256
        run: |
          mkdir -p release-artifacts
          cp android/app/build/outputs/apk/release/app-release.apk release-artifacts/alMathurat-tracker_v1.apk
          "${ANDROID_HOME}/build-tools/35.0.0/apksigner" verify --verbose --print-certs release-artifacts/alMathurat-tracker_v1.apk
          APK_BYTES=$(stat -c%s release-artifacts/alMathurat-tracker_v1.apk)
          test "$APK_BYTES" -lt 10485760
          (cd release-artifacts && sha256sum alMathurat-tracker_v1.apk > alMathurat-tracker_v1.apk.sha256)
          (cd release-artifacts && sha256sum -c alMathurat-tracker_v1.apk.sha256)
          rm -f /tmp/nurmathurat-release.jks

      - name: Upload CI Artifact
        uses: actions/upload-artifact@v4
        with:
          name: alMathurat-tracker-apk
          path: |
            release-artifacts/alMathurat-tracker_v1.apk
            release-artifacts/alMathurat-tracker_v1.apk.sha256

      - name: Publish GitHub Release
        uses: softprops/action-gh-release@v2
        with:
          tag_name: ${{ inputs.release_tag || github.ref_name }}
          name: "NurMathurat Ceria Android APK (${{ inputs.release_tag || github.ref_name }})"
          files: |
            release-artifacts/alMathurat-tracker_v1.apk
            release-artifacts/alMathurat-tracker_v1.apk.sha256
```

### 5.6 Complete Client-Side Database & Storage Schemas

#### 1. IndexedDB Schema — `alMathuratTrackerDB` (Version 1, `src/storage/db.ts:9-56`)
Stored inside Android System WebView's app-private data directory (`/data/data/io.github.abdulaizat.almathurat/app_webview/Default/IndexedDB/https_localhost_0.indexeddb.leveldb/`):

| Object Store | `keyPath` | Indexes | Value Schema (`src/types/mathurat.ts`) |
| :--- | :--- | :--- | :--- |
| **`sessions`** | `id` (`"YYYY-MM-DD:subuh"` \| `"YYYY-MM-DD:asar"`) | `'by-date'` (`dateKey`), `'by-updated'` (`updatedAt`) | `RecitationSession { id, schemaVersion: 1, dateKey, slot, activeMode, activeItemId, items: Record<string, ItemProgress>, startedAt, updatedAt, completedAt, lastTapAtMs? }` |
| **`streaks`** | `dateKey` (`"YYYY-MM-DD"`) | *(primary key only)* | `DailyStreakRecord { dateKey, subuhCompleted, subuhMode, asarCompleted, asarMode, totalTaps, updatedAt }` |
| **`badges`** | `badgeId` (`'first_subuh'` .. `'streak_30'`) | *(primary key only)* | `BadgeRecord { badgeId, unlockedAt }` |
| **`meta`** | `key` (`string`) | *(primary key only)* | `MetaRecord { key, value: unknown }` |

#### 2. `localStorage` Hot-Cache Schema (`src/storage/repository.ts:10-12`, `index.html:18-41`)
Bound to origin `https://abdulaizat.github.io` on Web and `https://localhost` inside Capacitor Android WebView:

| Key | Format | Purpose |
| :--- | :--- | :--- |
| **`nmc:v1:prefs`** | JSON (`UserPreferences`, `schemaVersion: 2`) | Pre-paint theme/font-scale hydration & dual-language preferences (`translationLanguageMode`, `themeMode`, `arabicFontScale`, `showRumi`, `soundEnabled`, `hapticsEnabled`, `wakeLockEnabled`, `dayBoundaryMode`, `translationPosition`) |
| **`nmc:v1:lastSlot`** | `'subuh'` \| `'asar'` | Instant pre-paint dawn/dusk sky palette (`data-slot`) without FOUC |
| **`nmc:v1:lang`** | `'ar-ms'` \| `'ar-en'` | Instant pre-paint `<html lang="ms|en">` hydration |

#### 3. Cross-Origin Migration Schema — `ExportPayloadV2` (`src/storage/backupService.ts:26-41`)
Bridges the origin isolation boundary between Chrome (`https://abdulaizat.github.io`) and Capacitor APK (`https://localhost`):
```json
{
  "app": "nurmathurat-ceria",
  "schemaVersion": 2,
  "exportedAt": "2026-12-30T09:00:00.000Z",
  "preferences": {
    "schemaVersion": 2,
    "defaultMode": "sughra",
    "translationLanguageMode": "ar-ms",
    "showRumi": true,
    "arabicFontScale": "md",
    "autoAdvance": true,
    "soundEnabled": true,
    "hapticsEnabled": true,
    "wakeLockEnabled": true,
    "tapDebounceMs": 80,
    "dayBoundaryMode": "fajr_0430",
    "themeMode": "light",
    "translationPosition": "below"
  },
  "sessions": [],
  "streaks": [],
  "badges": []
}
```

#### 4. Android `SharedPreferences` & Keystore Signing Metadata Schema
- **Android `SharedPreferences` (`CapacitorStorage` / WebView prefs)**: Used internally by Capacitor plugins (`@capacitor/app`, `@capacitor/status-bar`) and Android's `allowBackup="true"` Auto Backup. Application data stays in `alMathuratTrackerDB` + `localStorage` so Web and Android share a 100% identical repository layer.
- **Local Keystore Properties (`android/keystore.properties` — strictly `.gitignore`d, never committed)**:
```properties
storeFile=/home/aizat/.keys/nurmathurat-release.jks
storePassword=<STRONG_STORE_PASSWORD>
keyAlias=nurmathurat-v1
keyPassword=<STRONG_KEY_PASSWORD>
```
- **GitHub Actions Secrets Schema** (configured in Repository Settings -> Secrets and variables -> Actions):
  - `ANDROID_KEYSTORE_BASE64`: Output of `base64 -w 0 ~/.keys/nurmathurat-release.jks`
  - `ANDROID_KEYSTORE_PASSWORD`: Release keystore password
  - `ANDROID_KEY_ALIAS`: `nurmathurat-v1`
  - `ANDROID_KEY_PASSWORD`: Release key password

#### 5. APK Release Artifact & Checksum Manifest Schema (`public/apk-release.json`)
Served statically on GitHub Pages at `https://abdulaizat.github.io/alMathurat-tracker/apk-release.json` to power the bilingual Download CTA and checksum display:
```json
{
  "app": "nurmathurat-ceria",
  "applicationId": "io.github.abdulaizat.almathurat",
  "versionName": "1.0.0",
  "versionCode": 1,
  "filename": "alMathurat-tracker_v1.apk",
  "releaseDateIso": "2026-12-30T10:00:00Z",
  "minSdk": 24,
  "targetSdk": 35,
  "sizeBytes": 4500000,
  "sha256": "<64-hex-char-sha256-from-ci>",
  "downloadUrl": "https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk",
  "checksumUrl": "https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk.sha256",
  "releaseNotesUrl": "https://github.com/abdulaizat/alMathurat-tracker/releases/tag/v1.0.0"
}
```

### 5.7 Hardware & Anti-OOM Execution Blueprint (Intel i5-8350U, 5.8 GiB RAM)

| Strategy | Host | RAM / Toolchain | When to Use |
| :--- | :--- | :--- | :--- |
| **Primary (Recommended)** | GitHub Actions `ubuntu-latest` | 7 GiB RAM, preinstalled Android SDK 35, `build-tools;35.0.0`, **Temurin JDK 21**, Node 20 | All production builds, release signing, `apksigner verify`, SHA-256 generation, and GitHub Releases publishing |
| **Optional Local CLI-Only Fallback** | Local Linux (Intel i5-8350U, **5.8 GiB RAM**, **3.0 GiB swap**, **OpenJDK 17** for `keytool` + **Node >= 20** + **JDK 21** for Gradle) | No Android Studio! Upgrade local Node `v18.19.1` -> `>= 20` via `nvm`/`fnm`, install Temurin JDK 21 + Android `commandlinetools-linux` (~150 MB) + `sdkmanager "platforms;android-35" "build-tools;35.0.0" "platform-tools"` (~600 MB) under `ANDROID_HOME="$HOME/Android/Sdk"` | Local debugging, `adb install`, or offline APK builds with strict anti-OOM caps (`org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m`, `org.gradle.daemon=false`, `org.gradle.workers.max=2`, `NODE_OPTIONS=--max-old-space-size=1536`) |

---

## Section 6: Pillar 4 — Exhaustive Step-by-Step Implementation Task List (`M0` .. `M8`, `T-001` .. `T-036`)

Every task below is atomic, ordered by dependency, and specifies exact target files, shell/CLI commands, and verifiable acceptance criteria.

### Milestone M0 — Pre-Flight Hygiene, Version Alignment & Baseline Snapshot
| Task ID | Task Description | Target Files | Exact Shell / CLI Commands | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-001** | Verify clean git tree, upgrade local Node `v18.19.1` -> **Node >= 20 LTS** (via `nvm`/`fnm`, required by `@capacitor/cli ^7.0.0`), update `package.json` `engines.node` to `">=20.0.0"`, confirm OpenJDK 17 (`keytool`) / JDK 21 (if local Gradle), and run green baseline WebApp test suite. | `package.json`, `scripts/` | `nvm install 20 && nvm use 20 && git status --short && node -v && java -version && npm run verify:all` | None | `node -v` reports `v20.x.x+`; `package.json` `engines.node` is `">=20.0.0"`; `npm run verify:all` exits `0`; OpenJDK 17 (`keytool`) confirmed. |
| **T-002** | Update `.gitignore` to strictly exclude release keystores, signing configs, Android build outputs, and synced Capacitor `assets/public/`. | `.gitignore` | `printf '\n# Android / Capacitor secrets & build artifacts\n*.jks\n*.keystore\nandroid/keystore.properties\nandroid/app/build/\nandroid/build/\nandroid/.gradle/\nandroid/app/src/main/assets/public/\nrelease-artifacts/\n' >> .gitignore` | T-001 | `git check-ignore -v android/keystore.properties release.jks android/app/src/main/assets/public/index.html` ignores all 3 paths. |
| **T-003** | Reconcile `package.json` (`1.0.0`) with `src/App.tsx:50` (`appVersion: '2.0.0'`) via Vite `__APP_VERSION__` and `src/vite-env.d.ts`. | `vite.config.ts`, `src/vite-env.d.ts`, `src/App.tsx` | `npm run typecheck && npm run test:run` | T-001 | Diagnostics JSON reports `appVersion: "1.0.0"` matching `package.json:4`. |

### Milestone M1 — Dual-Target Vite Build Contract (`BUILD_TARGET=web|android`)
| Task ID | Task Description | Target Files | Exact Shell / CLI Commands | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-004** | Refactor `vite.config.ts` to read `process.env.BUILD_TARGET` (`android` -> `base: './'`, `VitePWA` disabled; default `web` -> `base: '/alMathurat-tracker/'`, `VitePWA` enabled). | `vite.config.ts` | `BUILD_TARGET=web npm run build && BUILD_TARGET=android npm run build` | T-003 | Web build contains `dist/sw.js`; Android build contains `0` `sw.js` files. |
| **T-005** | Replace hardcoded `/alMathurat-tracker/` links in `index.html:11-12` with `%BASE_URL%favicon.svg` and `%BASE_URL%icons/apple-touch-icon.png`. | `index.html` | `BUILD_TARGET=android npm run build && ! grep -q '/alMathurat-tracker/' dist/index.html` | T-004 | `0` occurrences of `/alMathurat-tracker/` in Android `dist/index.html`; Web `dist/index.html` still resolves `/alMathurat-tracker/favicon.svg`. |
| **T-006** | Fix root-absolute `/fonts/*.woff2` URLs in `src/styles/tokens.css:4-46` so fonts resolve cleanly under both `/alMathurat-tracker/` (Web) and `./` (Android `https://localhost/`). | `src/styles/tokens.css` | `BUILD_TARGET=android npm run build && ! grep -rnE "url\(['\"]?/fonts/" dist/assets/*.css` | T-004 | Zero root-absolute `/fonts/` leaks in Android CSS; all 8 WOFF2 fonts load in both Web preview and Android build. |
| **T-007** | Add npm scripts (`build:android`, `cap:sync`, `verify:android-assets`) to `package.json` and create `scripts/verify_android_build.sh` automating `PoC-1`. | `package.json`, `scripts/verify_android_build.sh` | `chmod +x scripts/verify_android_build.sh && npm run build:android && bash scripts/verify_android_build.sh` | T-004..T-006 | Script exits `0` confirming `0` subpath leaks, `0` `sw.js` files, and `8` WOFF2 font files in `dist/fonts/`. |

### Milestone M2 — Platform Abstraction Layer (`src/platform/`) & Native UX Wiring
| Task ID | Task Description | Target Files | Exact Shell / CLI Commands | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-008** | Install Capacitor 7 core, CLI, Android platform, and official native plugins pinned to major versions (`@7`, `@3` for `@capacitor/assets`) using **Node >= 20**. | `package.json`, `package-lock.json` | `node -v && npm install @capacitor/core@7 @capacitor/android@7 @capacitor/app@7 @capacitor/filesystem@7 @capacitor/share@7 @capacitor/haptics@7 @capacitor/browser@7 @capacitor/status-bar@7 @capacitor/splash-screen@7 @capacitor-community/keep-awake@7 && npm install -D @capacitor/cli@7 @capacitor/assets@3` | T-007 | `node -v` is `>= 20`; `npx cap --version` prints `7.x.x`; `package.json` pins `^7.x` and `^3.x`; `npm run typecheck` exits `0`. |
| **T-009** | Define `interface PlatformBridge`, `ExportFileResult`, `BackButtonContext`, `AppVersionInfo`, and `getPlatformBridge()` factory in `src/platform/bridge.ts`. | `src/platform/bridge.ts` | `npm run typecheck` | T-008 | Zero TypeScript errors; `getPlatformBridge()` switches cleanly on `Capacitor.isNativePlatform()`. |
| **T-010** | Implement `WebPlatformBridge` (`src/platform/webBridge.ts`) preserving existing `<a download>`, `navigator.vibrate`, `navigator.wakeLock`, and `window.open`. | `src/platform/webBridge.ts` | `npm run typecheck` | T-009 | 100% behavioral parity with existing WebApp. |
| **T-011** | Implement `AndroidPlatformBridge` (`src/platform/androidBridge.ts`) using `@capacitor/filesystem` (`Directory.Cache`), `@capacitor/share`, `@capacitor/haptics`, `@capacitor/browser`, `@capacitor/status-bar`, `@capacitor/splash-screen`, and `@capacitor-community/keep-awake`. | `src/platform/androidBridge.ts` | `npm run typecheck` | T-009 | All 8 `PlatformBridge` methods implemented with defensive `try/catch` error reporting. |
| **T-012** | Implement deterministic 4-level Android hardware Back button state machine (`src/platform/backButton.ts`) using `@capacitor/app` `backButton` listener + 2000 ms double-tap exit window. | `src/platform/backButton.ts` | `npm run typecheck` | T-009 | Implements priority: modal -> sub-route (`#/progress`/`#/guide`) -> arm exit toast -> `App.exitApp()`. |
| **T-013** | Update `src/components/Settings/PreferencesModal.tsx` (`handleExport`) to call `platform.exportJsonBackup()` instead of raw `<a download>`. | `src/components/Settings/PreferencesModal.tsx` | `npm run test:run` | T-010, T-011 | Existing `PreferencesModal` tests pass; Android export triggers `Filesystem` + `Share`. |
| **T-014** | Update `src/services/soundFx.ts` (`vibrate`) and `src/services/wakeLock.ts` (`acquire`/`release`) to delegate to `platform.hapticTap()` and `platform.setWakeLock()`. | `src/services/soundFx.ts`, `src/services/wakeLock.ts` | `npm run test:run` | T-010, T-011 | Existing `soundFx` & `wakeLock` unit tests pass with zero regressions. |
| **T-015** | Update `src/components/Layout/BrandFooter.tsx` external HTTP/HTTPS links to intercept clicks on native Android and call `platform.openExternalUrl(href)` (`@capacitor/browser` Custom Tabs). | `src/components/Layout/BrandFooter.tsx` | `npm run test:run` | T-010, T-011 | Clicking external links in Android mode invokes `Browser.open`; Web mode retains standard `<a target="_blank">`. |
| **T-016** | Wire `registerBackButton()`, `syncStatusBar(themeMode, slot)`, `hideSplashScreen()`, and exit-toast UI into `src/App.tsx`; add Android 15 `env(safe-area-inset-*)` padding rules to `src/styles/global.css`. | `src/App.tsx`, `src/styles/global.css`, `src/i18n/strings.ts` | `npm run typecheck && npm run lint && npm run test:run` | T-012..T-015 | Bilingual exit toast (`ar-ms` / `ar-en`) added; `safe-area-inset-top/bottom` present in CSS. |
| **T-017** | Write unit tests `src/platform/__tests__/androidBridge.test.ts` (`PoC-3`) and `src/platform/__tests__/backButton.test.ts` (`PoC-4`) covering all plugin calls and all 4 Back-button FSM transitions. | `src/platform/__tests__/androidBridge.test.ts`, `src/platform/__tests__/backButton.test.ts` | `npx vitest run src/platform/__tests__/ --maxWorkers=2 --pool=forks` | T-016 | 100% of new platform & FSM unit tests pass; `npm run verify:all` exits `0`. |

### Milestone M3 — Capacitor 7 Android Project Scaffold, Icons, Splash & Manifest Hardening
| Task ID | Task Description | Target Files | Exact Shell / CLI Commands | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-018** | Create `capacitor.config.ts` with `appId: 'io.github.abdulaizat.almathurat'`, `appName: 'NurMathurat Ceria'`, `webDir: 'dist'`, `server.androidScheme: 'https'`, and `SplashScreen`/`StatusBar` plugin configs. | `capacitor.config.ts` | `npx tsc --noEmit capacitor.config.ts` | T-008 | Valid TypeScript config; `androidScheme: 'https'` enforced. |
| **T-019** | Scaffold `android/` Gradle project and perform initial web asset sync (`PoC-2`) under **Node >= 20**. | `android/` | `node -v && BUILD_TARGET=android npm run build && npx cap add android && npx cap sync android` | T-018 | `node -v` >= 20; `android/app/src/main/assets/public/index.html` and 8 WOFF2 font files exist. |
| **T-020** | Configure `android/variables.gradle` (`minSdkVersion = 24`, `compileSdkVersion = 35`, `targetSdkVersion = 35`) and `android/gradle.properties` anti-OOM caps (`-Xmx2048m`, `workers.max=2`, `daemon=false`). | `android/variables.gradle`, `android/gradle.properties` | `grep -E "minSdkVersion|targetSdkVersion|compileSdkVersion" android/variables.gradle && grep "org.gradle.jvmargs" android/gradle.properties` | T-019 | Exact SDK versions (24/35/35) and JVM RAM caps verified. |
| **T-021** | Harden `android/app/src/main/AndroidManifest.xml`: keep `INTERNET` (normal loopback permission for Capacitor `https://localhost`) and `VIBRATE` (haptics), enforce zero dangerous permissions + `usesCleartextTraffic="false"` + strict CSP (`default-src 'self'; connect-src 'none'`), configure `FileProvider` (`res/xml/file_paths.xml`), and enable `EdgeToEdge.enable(this)` in `MainActivity.java`. | `android/app/src/main/AndroidManifest.xml`, `android/app/src/main/res/xml/file_paths.xml`, `android/app/src/main/java/io/github/abdulaizat/almathurat/MainActivity.java` | `grep -q 'usesCleartextTraffic="false"' android/app/src/main/AndroidManifest.xml && grep -q 'android.permission.INTERNET' android/app/src/main/AndroidManifest.xml && grep -q 'EdgeToEdge.enable' android/app/src/main/java/io/github/abdulaizat/almathurat/MainActivity.java` | T-019 | Zero dangerous permissions; `INTERNET` retained for `https://localhost` loopback; `FileProvider` cache-path declared; Android 15 edge-to-edge enabled. |
| **T-022** | Prepare 1024×1024 icon & 2732×2732 splash assets in `assets/` from `public/icons/icon-512.png` and generate Android adaptive launcher icons & splash drawables via `@capacitor/assets`. | `assets/`, `android/app/src/main/res/mipmap-*/`, `android/app/src/main/res/drawable/` | `npx capacitor-assets generate --android --iconBackgroundColor '#FFF6DC' --splashBackgroundColor '#FFF6DC'` | T-019 | Adaptive launcher icons (`mipmap-anydpi-v26/ic_launcher.xml`) and splash drawables generated cleanly. |

### Milestone M4 — Release Signing Keystore & GitHub Actions Secrets Custody
| Task ID | Task Description | Target Files | Exact Shell / CLI Commands | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-023** | Generate RSA 4096-bit PKCS12 release keystore (`nurmathurat-release.jks`) locally using OpenJDK 17 `keytool` in `~/.keys/` (strictly outside git) and make an encrypted offline backup (password manager / USB). | `~/.keys/nurmathurat-release.jks` *(outside repo)* | `mkdir -p ~/.keys && chmod 700 ~/.keys && keytool -genkeypair -v -storetype PKCS12 -keystore ~/.keys/nurmathurat-release.jks -alias nurmathurat-v1 -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=NurMathurat Ceria, OU=Mobile, O=abdulaizat, L=Kuala Lumpur, ST=WP, C=MY"` | T-002 | Keystore exists with `600` permissions; `keytool -list -keystore ~/.keys/nurmathurat-release.jks` shows `nurmathurat-v1`; `git status` shows zero keystore files. |
| **T-024** | Configure `signingConfigs.release` (env-var first for CI, `keystore.properties` fallback for local) and R8 shrinking (`minifyEnabled true`, `shrinkResources true`) in `android/app/build.gradle`. | `android/app/build.gradle`, `android/app/proguard-rules.pro` | `grep -q "enableV3Signing true" android/app/build.gradle && grep -q "minifyEnabled true" android/app/build.gradle` | T-020 | Signing config enforces v2 + v3 signing and never hardcodes passwords. |
| **T-025** | Encode `~/.keys/nurmathurat-release.jks` to Base64 and upload all 4 secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) to GitHub Repository Actions Secrets. | GitHub Repo Settings *(remote)* | `base64 -w 0 ~/.keys/nurmathurat-release.jks | gh secret set ANDROID_KEYSTORE_BASE64 && gh secret set ANDROID_KEY_ALIAS --body "nurmathurat-v1"` *(plus password secrets via interactive prompt)* | T-023 | `gh secret list` lists all 4 `ANDROID_*` secrets. |

### Milestone M5 — Automated CI APK Build, Verification & GitHub Releases Pipeline
| Task ID | Task Description | Target Files | Exact Shell / CLI Commands | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-026** | Author `.github/workflows/build-android-apk.yml` (Section 5.5 #5) with Node 20, **Temurin JDK 21** (required by Capacitor 7), `verify:all`, `BUILD_TARGET=android`, `cap sync`, Gradle `assembleRelease`, rename to `alMathurat-tracker_v1.apk`, `apksigner verify`, size `< 10 MB` gate, `sha256sum`, and GitHub Release upload. | `.github/workflows/build-android-apk.yml` | `python3 -c "import yaml; yaml.safe_load(open('.github/workflows/build-android-apk.yml'))"` | T-024, T-025 | Valid YAML syntax; workflow uses `java-version: 21` and `node-version: 20` and triggers on `v*` tags and `workflow_dispatch`. |
| **T-027** | *(Optional Local CLI-Only Fallback)* Document and verify local Android CLI SDK + **JDK 21** setup script (`ANDROID_HOME=$HOME/Android/Sdk`, `cmdline-tools`, `platforms;android-35`, `build-tools;35.0.0`) with anti-OOM RAM caps (`PoC-6`). | `docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md` / optional local env | `java -version && export ANDROID_HOME="$HOME/Android/Sdk" && yes | sdkmanager "platforms;android-35" "build-tools;35.0.0" "platform-tools"` *(requires JDK 21 locally if building offline)* | T-020 | Optional local Gradle build succeeds under JDK 21 with peak RSS `< 2.6 GiB` and zero OOM kills. |
| **T-028** | Commit all Android/Capacitor changes, push to `origin main`, and trigger `.github/workflows/build-android-apk.yml` via tag `v1.0.0` (or `workflow_dispatch`). | GitHub Actions & GitHub Releases | `git tag -a v1.0.0 -m "Release alMathurat-tracker_v1.apk" && git push origin v1.0.0 && gh run watch` | T-026 | Workflow completes green; `apksigner verify` v2/v3 PASS; `alMathurat-tracker_v1.apk` (`< 10 MB`) and `alMathurat-tracker_v1.apk.sha256` published on GitHub Release `v1.0.0`. |

### Milestone M6 — GitHub Pages Download CTA, Sideload Guide & Migration UX
| Task ID | Task Description | Target Files | Exact Shell / CLI Commands | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-029** | Record the published `alMathurat-tracker_v1.apk` byte size and SHA-256 hash into `public/apk-release.json`. | `public/apk-release.json` | `curl -fsSL https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk.sha256` | T-028 | `public/apk-release.json` validates against `ApkReleaseMetadata` schema and matches GitHub Release `.sha256`. |
| **T-030** | Create bilingual (`ar-ms` / `ar-en`) `src/components/Layout/ApkDownloadBanner.tsx` (hidden when `platform.isNativeAndroid === true`) linking directly to `alMathurat-tracker_v1.apk`, displaying SHA-256, 4-step Android sideload instructions (including "Install unknown apps" & Play Protect prompt), and 3-step WebApp-to-APK JSON migration guide. | `src/components/Layout/ApkDownloadBanner.tsx`, `src/i18n/strings.ts`, `src/App.tsx` | `npm run verify:all` | T-029 | Banner renders on Web (`isNativeAndroid === false`) in both `ar-ms` and `ar-en`; returns `null` inside Android APK. |
| **T-031** | Push `public/apk-release.json` and `ApkDownloadBanner.tsx` to `origin main` so `.github/workflows/deploy-pages.yml` deploys the updated WebApp to `https://abdulaizat.github.io/alMathurat-tracker`. | `.github/workflows/deploy-pages.yml` *(unchanged)* | `git push origin main && gh run watch` | T-030 | `curl -fsSL https://abdulaizat.github.io/alMathurat-tracker/apk-release.json` returns HTTP 200 with valid JSON. |

### Milestone M7 — End-User Download, Checksum Verification & Android Phone Installation
| Task ID | Task Description | Target Files / Device | Exact User / CLI Actions | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-032** | **(On Android Mobile Phone)** Open `https://abdulaizat.github.io/alMathurat-tracker` in Chrome/Firefox, tap **"Muat Turun Aplikasi Android (.apk)" / "Download Android App (.apk)"** (or open GitHub Releases `v1.0.0`), and download `alMathurat-tracker_v1.apk`. | Android Mobile Phone (API 24–35) | Browser download -> `Downloads/alMathurat-tracker_v1.apk` | T-031 | File downloads cleanly with exact filename `alMathurat-tracker_v1.apk` and size `< 10 MB`. |
| **T-033** | **(Integrity Check)** Verify the downloaded APK's SHA-256 digest matches `alMathurat-tracker_v1.apk.sha256` (via Termux/computer `sha256sum` or Android checksum app) before installing. | Android Phone / Linux Host | `sha256sum alMathurat-tracker_v1.apk` vs `alMathurat-tracker_v1.apk.sha256` | T-032 | 64-character hex SHA-256 digests match 100%. |
| **T-034** | **(Sideload Install on Android Phone)** Tap `alMathurat-tracker_v1.apk` in Android Files -> if prompted, tap **Settings -> Allow from this source ("Install unknown apps")** -> tap **Install** -> if **Google Play Protect** shows *"Unrecognized app developer"*, tap **More details -> Install anyway** -> tap **Open**. | Android Mobile Phone | Android Package Installer UI | T-033 | App installs cleanly as **NurMathurat Ceria** (`io.github.abdulaizat.almathurat`) with adaptive launcher icon on Home Screen. |

### Milestone M8 — On-Device Smoke Verification & WebApp-to-APK Migration Sign-Off
| Task ID | Task Description | Target Device | Verification Steps | Deps | Verifiable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-035** | Execute full **Airplane Mode Offline Smoke Checklist** on physical Android phone: (1) Cold start `< 1.5s`, (2) Arabic `Scheherazade New` harakat crisp, (3) Subuh/Asar + Sughra/Kubra + `BM \| EN` + Rumi + Dark Mode work, (4) Tap sound + native haptic vibration work, (5) Screen stays awake 2+ min, (6) Android 15 status bar & bottom gesture bar have zero overlap, (7) Hardware Back button closes Settings modal -> returns from `#/progress` to `#/` -> double-tap exits, (8) External link opens Chrome Custom Tab, (9) Force-close & relaunch retains tap counts. | Physical Android Phone (Airplane Mode) | Manual on-device walkthrough + Copy Diagnostics check | T-034 | 9/9 smoke checks PASS `[]`; diagnostics JSON shows `platform: "android"`, `appVersion: "1.0.0"`. |
| **T-036** | Execute **WebApp-to-APK Data Migration Test**: Export JSON from `https://abdulaizat.github.io/alMathurat-tracker` in Chrome -> Open `alMathurat-tracker_v1.apk` -> Settings -> Import JSON -> Verify exact sessions, streaks, badges, and language preference restored; then test Native Export from APK (opens Android Share sheet). | Physical Android Phone | End-to-end `ExportPayloadV2` round-trip | T-035 | Zero data loss across `https://abdulaizat.github.io` -> `https://localhost`; native Share sheet exports valid UTF-8 JSON. |

---

## Section 7: Traceability Matrix, Formal Risk Register & Systemic Feedback Loop

### 7.1 End-to-End Traceability Matrix

| Spec Pillar / Formal Risk | Requirements | Architecture Contracts | PoC | Tasks |
| :--- | :--- | :--- | :--- | :--- |
| **Build & Base-Path Asymmetry** | `FR-015`, `FR-016`, `FR-021` | `BUILD_TARGET=web\|android` (`vite.config.ts`, `index.html`, `tokens.css`) | `PoC-1` | `T-003`..`T-007` |
| **Offline Assets, Fonts & Storage** | `FR-001`..`FR-005`, `FR-023`, `NFR-003`..`NFR-006` | `capacitor.config.ts` (`https://localhost`), `alMathuratTrackerDB` v1, `nmc:v1:*` | `PoC-2` | `T-018`..`T-022`, `T-035` |
| **Native Export/Share & Migration** | `FR-006`, `FR-007`, `FR-020` | `interface PlatformBridge`, `@capacitor/filesystem`, `@capacitor/share`, `ExportPayloadV2` | `PoC-3` | `T-009`..`T-013`, `T-017`, `T-036` |
| **Hardware Back Button & Edge-to-Edge** | `FR-008`..`FR-013`, `NFR-001` | `BackButtonStateMachine`, `MainActivity.java` (`EdgeToEdge`), `env(safe-area-inset-*)`, `@capacitor/browser` | `PoC-4` | `T-012`, `T-014`..`T-017`, `T-021` |
| **Release Signing, Security & Distribution** | `FR-017`..`FR-019`, `FR-022`, `FR-024`, `NFR-007`..`NFR-012`, `NFR-016` | `build.gradle` v2/v3 signing, `AndroidManifest.xml` (`INTERNET` loopback-only + CSP `connect-src 'none'`), `build-android-apk.yml`, `apk-release.json` | `PoC-5` | `T-023`..`T-026`, `T-028`..`T-034` |
| **Hardware RAM & Anti-OOM Execution** | `NFR-013`..`NFR-015` | GitHub Actions `ubuntu-latest` primary + `gradle.properties` (`-Xmx2048m`, `workers.max=2`) | `PoC-6` | `T-020`, `T-026`, `T-027` |

### 7.2 Formal Risk Register (6 Mandatory Formal Invariants)

| # | Formal Check | Root Cause (Verified Fact) | Failure Mode | Enforced Formal Invariant |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Build Formal Check** | `vite.config.ts:6` (`BASE_PATH = '/alMathurat-tracker/'`), `index.html:11-12`, `src/styles/tokens.css:4-46`, `dist/sw.js` | Blank WebView screen, 404 fonts/icons, Workbox SW hijacking local assets | `BUILD_TARGET=web` keeps `/alMathurat-tracker/` + `VitePWA`; `BUILD_TARGET=android` outputs `base: './'`, relative fonts, `0` `sw.js` (`PoC-1`). |
| **2** | **Signing Formal Check** | Sideloaded APK requires stable release key | Debug-signed APK blocks v2 upgrades (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`); committed `.jks` leaks signing identity | Keystore stays strictly outside git (`.gitignore` + GitHub Secrets); CI verifies `apksigner verify` v2=`true`, v3=`true` + `.sha256` (`PoC-5`). |
| **3** | **Storage Formal Check** | Origin split (`https://abdulaizat.github.io` vs `https://localhost`) + `PreferencesModal.tsx:41-52` silent `<a download>` | Users lose streaks moving WebApp -> APK; Android Export button silently fails | `PlatformBridge.exportJsonBackup()` uses `@capacitor/filesystem` + `@capacitor/share`; lossless `ExportPayloadV2` import migrates data (`PoC-3`). |
| **4** | **Routing & State-Machine Formal Check** | `src/App.tsx:17-46` hash routes + `PreferencesModal.tsx:28` `Escape`-only close | Pressing Android Back button kills app mid-session or while reading a modal | Deterministic 4-level Back-button FSM: modal -> `#/` -> 2000 ms toast -> `App.exitApp()` (`PoC-4`). |
| **5** | **UI / WebView Formal Check** | `index.html:5` `viewport-fit=cover` with no `safe-area-inset-*`; `BrandFooter.tsx:46-114` `target="_blank"` | Android 15 status bar overlaps `TopBar`; external links trap user inside WebView | `EdgeToEdge.enable(this)` + `env(safe-area-inset-*)` CSS + `@capacitor/status-bar`; external URLs routed via `@capacitor/browser`. |
| **6** | **Execution / RAM & Toolchain Formal Check** | Host Intel i5-8350U has **5.8 GiB RAM**, **3.0 GiB swap**, **OpenJDK 17** (`keytool` only), local Node `v18.19.1`, no local Android SDK/Gradle/`adb`/Docker; Capacitor 7 requires **JDK 21** + **Node >= 20** | Local Gradle/Android Studio causes Linux OOM kill (`exit 137`); JDK 17 fails Capacitor 7 `JavaVersion.VERSION_21`; Node 18 fails `@capacitor/cli ^7` | Primary build runs on GitHub Actions `ubuntu-latest` (7 GiB RAM, **Temurin JDK 21**, **Node 20**); local `cap` CLI uses Node >= 20 (`nvm`/`fnm`); local fallback requires JDK 21 + `-Xmx2048m`, `daemon=false`, `workers.max=2`, `NODE_OPTIONS=--max-old-space-size=1536` (`PoC-6`). |

### 7.3 Open Questions & Systemic Feedback Loop
- **Open Decisions Confirmed Before `T-018` / `T-023`**:
  1. **`applicationId`**: Defaults to `io.github.abdulaizat.almathurat` (immutable once distributed on devices; confirm before first public release).
  2. **Version Alignment**: Reconcile `package.json:4` (`1.0.0`) and `src/App.tsx:50` (`2.0.0`) to `1.0.0` (`versionCode = 1`) via `__APP_VERSION__` in `T-003`.
  3. **Keystore Custody**: Generate locally with OpenJDK 17 `keytool` (`T-023`), back up offline, and upload to GitHub Actions Secrets (`T-025`).
  4. **Update Channel**: v1.0.0 remains **100% zero-outbound-network offline-first** (`INTERNET` retained strictly for local `https://localhost` WebView loopback with CSP `connect-src 'none'`); an optional opt-in "Check for Updates" feature against `apk-release.json` is deferred to `v1.1.0` (`versionCode = 2`) only if families request it.
- **Post-Release Systemic Feedback Loop (Einstein Phase 9 — Sustain)**:
  - Users copy sanitized diagnostics (`platform: 'android'`, `appVersion`, `mode`, `slot`, `translationLanguageMode`, `viewport`, `storageEngine`) via `BrandFooter` and submit issues to `https://github.com/abdulaizat/alMathurat-tracker/issues`.
  - Every bugfix or `v1.1.0` release increments `versionCode` monotonically (`1 -> 2 -> ...`), reuses the exact same release keystore, passes `npm run verify:all` + `apksigner verify`, and publishes a new immutable `.apk` + `.sha256` on GitHub Releases.
