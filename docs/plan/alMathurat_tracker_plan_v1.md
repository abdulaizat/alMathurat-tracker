# Al-Mathurat Daily Tracker — Exhaustive End-to-End Implementation Plan (v1.0)

## Document Control & Metadata

| Field | Value |
| :--- | :--- |
| **Plan ID** | `PLAN-ALM-20261230-V1` |
| **Version** | `v1.0` |
| **Date** | `2026-12-30` |
| **Brand Name** | **NurMathurat Ceria** |
| **Brand Tagline** | *"Pagi Subuh, Petang Asar — Tap, Zikir & Istiqamah Setiap Hari!"* |
| **Target Deployment URL** | `https://abdulaizat.github.io/alMathurat-tracker` (GitHub Pages static hosting, Vite `base: "/alMathurat-tracker/"`) |
| **UX Counter Inspiration** | `https://amalan-kf.vercel.app/` (tactile tap-to-count recitation progress, target counts, daily *istiqamah* consistency) |
| **Strict Domain Scope** | **ONLY** tracking the recitation counter of **Al-Mathurat** for daily recitation **after Solat Subuh (Pagi / Morning)** and **after Solat Asar (Petang / Evening)** in two reading modes: **Al-Sughra (Short)** and **Al-Kubra (Long)**. Zero unrelated prayer-time/Qibla/multi-amalan SaaS modules. |
| **Canonical Structural Reference** | `docs/archive/Al-Mathurat-JAKIM.pdf` (44 pages, Cetakan Keempat 2013 Edisi Baru, © JAKIM) — structural order & repetition counts only (see Section 2.3 & NFR-008 for copyright compliance) |
| **Target Developer Hardware** | Intel Core i5-8350U (4 cores / 8 threads @ 1.70 GHz), **5.8 GiB RAM**, **3.0 GiB swap**, Linux |
| **Grounding Methodology** | Sync Octa Harness (`AGENTS.md`), Einstein 9-Phase Scientific Workflow (`docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md`), 4-Phase R&D-to-Market Workflow |

### Brand Concept: **NurMathurat Ceria**
- **Brand Story**: Built for young Muslim readers (ages 6–14) and their families, **NurMathurat Ceria** transforms daily morning (*selepas Subuh*) and evening (*selepas Asar*) Al-Mathurat recitation into a warm, tactile, distraction-free habit. Inspired by sunlit dawns and golden twilights, every tap gently counts each verse or zikir, celebrates consistency (*istiqamah*) with stars and badges, and keeps 100% of data private on the family's own device.
- **Useful Links (Footer & Info Drawer)**:
  - *Panduan Ringkas Al-Mathurat (Sughra vs Kubra)* — in-app modal guide (`#/guide`)
  - *Sumber Teks Al-Quran Uthmani (Tanzil.net / Quran.com CC-BY)* — `https://tanzil.net` / `https://quran.com`
  - *Rujukan Struktur Rasmi (JAKIM Malaysia)* — `https://www.islam.gov.my`
  - *Eksport / Sandaran Data JSON* — in-app local backup trigger
  - *Kod Sumber & Maklum Balas (GitHub)* — `https://github.com/abdulaizat/alMathurat-tracker`
- **Social Placeholders (Zero-Tracking Static Links)**:
  - GitHub: `https://github.com/abdulaizat/alMathurat-tracker`
  - Instagram (Placeholder): `@nurmathurat.ceria` (`https://instagram.com/nurmathurat.ceria`)
  - YouTube Kids Recitation Playlist (Placeholder): `@NurMathuratCeria` (`https://youtube.com/@NurMathuratCeria`)
  - Email Feedback (Placeholder): `salam@nurmathurat.example.my`

---

## Section 1: Einstein 9-Phase Scientific Workflow & Research Methodology (Quote-Backed)

### 1.1 Evidence & Research Disclosure
Per `docs/harness/EINSTEIN_SCIENTIFIC_WORKFLOW.md`:
> `"Every claim must carry a direct quote. If no supporting quote exists, remove the claim and mark it with []. If no relevant quotes exist, state 'No relevant quotes found.' Only base analysis on extracted quotes."`

- **Live Web / DOM Inspection Disclosure**: Direct live HTTP/DOM scraping of `https://amalan-kf.vercel.app/` and `https://abdulaizat.github.io/alMathurat-tracker` was unavailable in the offline/sandboxed planning environment (`[]` — `"No relevant quotes found."`). Behavioral UX patterns (tactile tap-to-count, per-item repetition progress, daily *istiqamah* streak tracking) are therefore specified as falsifiable hypotheses to be verified during PoC-1 and Phase 1 usability validation rather than assumed from uninspected DOM markup.
- **Verified Local Primary Source**: `docs/archive/Al-Mathurat-JAKIM.pdf` (44 pages, inspected directly):
  - Title & compiler (p. 1): `"AL-MA’THURAT / ASY-SHAHID IMAM HASSAN AL-BANNA"`
  - Edition & copyright restriction (p. 2): `"© JABATAN KEMAJUAN ISLAM MALAYSIA ... Cetakan Keempat… 2013 (Edisi Baru) ... Hakcipta terpelihara. Tidak dibenarkan mengeluar ulang mana-mana bahagian artikel, ilustrasi, dan isi kandungan buku ini dalam apa juga bentuk dan dengan cara apa jua sama ada secara elektronik, fotokopi, mekanik, rakaman atau cara lain sebelum mendapat izin bertulis daripada Ketua Pengarah, Jabatan Kemajuan Islam Malaysia"`
  - Purpose of Al-Mathurat (p. 5): `"Al-Ma’thurat merupakan satu himpunan zikir dan wirid yang diambil daripada Rasulullah SAW. Nas-nas al-Qur’an dan Sunnah-sunnah Rasulullah SAW."`
  - Pagi/Petang phrasing switch verified in text (p. 30): `"Sesungguhnya kami terjaga di pagi hari (di petang hari) ... (3x)"` and `"Kami terjaga di pagi hari (petang hari) dalam fitrah Islam"`
  - Verified repetition counts in JAKIM PDF (pp. 30–37): `3x` on Doa Pujian Kepada Allah SWT (p. 30), Doa Mensyukuri Nikmat (p. 31), Ikrar (p. 32), Bertasbih Kepada Allah (p. 32), Meninggikan Asma' Allah (p. 33), Doa Terhindar Dari Syirik (p. 33), Berlindung Dari Kejahatan Makhluk (p. 33), Doa Terhindar Dari Belenggu Hutang (p. 34), Doa Terhindar Dari Kemiskinan (p. 35), Istighfar (p. 36); and `100x` on Segala Pujian Bagi Allah (p. 37): `"Maha Suci Allah, dan segala puji bagi Allah, dan tidak ada Tuhan selain Allah, dan Allah Maha Besar. (100x)"`.

### 1.2 Mapping the 9 Einstein Scientific Phases to `alMathurat_tracker`

| # | Einstein Phase (`EINSTEIN_SCIENTIFIC_WORKFLOW.md`) | Concrete Application to NurMathurat Ceria |
| :--- | :--- | :--- |
| **1** | **Incubate the paradox** — *"record the anomaly as a thought experiment"* | **Paradox**: Digital Islamic apps are either (a) bloated super-apps with ads, prayer-time APIs, and adult-dense tables that overwhelm kids, OR (b) paper PDFs (`Al-Mathurat-JAKIM.pdf`) that provide zero tactile counting, zero Subuh/Asar separation, and zero *istiqamah* feedback. Simultaneously, modern JS toolchains often OOM on 5.8 GiB RAM laptops. |
| **2** | **Combinatory play** — *"freely list competing hypotheses before writing code"* | Evaluate three architectural stacks (H1: Vite 6 + React 19 + TS + CSS Variables + `idb` + PWA; H2: Zero-build Vanilla ESM; H3: Next.js static export) against 5.8 GiB RAM constraints, GitHub Pages static hosting, and kids UI richness (see Section 1.3). |
| **3** | **Break dogma** — *"check which assumed constraints are merely habit"* | Break four dogmas: (1) *"Need a backend/auth DB for streaks"* → False; local-first IndexedDB + JSON export is faster, free, offline, and COPPA/PDPA-safe. (2) *"Need Tailwind + heavy animation libraries (Framer Motion)"* → False; CSS Variables + `@keyframes` give 60fps kids motion at 0 KB JS overhead. (3) *"Copy JAKIM PDF text verbatim"* → Illegal without written consent (p. 2). (4) *"Need prayer-time GPS API"* → Violates strict domain scope & child privacy. |
| **4** | **Find the asymmetry** — *"locate the exact contradictory behaviour (one file/line)"* | Identify the two exact domain asymmetries: (1) **Slot asymmetry**: Pagi (*Asbahna* / after Subuh) vs Petang (*Amsaina* / after Asar) share the same canonical sequence but switch Arabic/Malay/English phrasing and dawn/dusk palettes. (2) **Mode asymmetry**: Al-Sughra (~25 items) is a strict canonical subset of Al-Kubra (38 JAKIM sections), so switching modes mid-session must preserve shared item counts without losing progress. |
| **5** | **Shift to principle theory** — *"prefer macro constraints over constructive hacks"* | Establish 4 inviolable macro principles: (P1) **Strict Single-Domain Focus** (Al-Mathurat Subuh & Asar counter only), (P2) **Offline-First & Zero-PII**, (P3) **Legal Content Provenance** (open-licensed Uthmani Quran + original child-friendly translations), (P4) **Hard Memory Ceiling** (dev RSS < 450 MiB, build peak RSS < 1.2 GiB on i5-8350U). |
| **6** | **Postulates + operational definitions** — *"write observable acceptance criteria"* | Operationalize every requirement into measurable pass/fail thresholds: tap-to-paint latency `< 50 ms`, touch targets `>= 48x48 px`, Arabic `line-height >= 2.1`, gzipped bundle `< 150 KB`, Lighthouse Performance/Accessibility/PWA `>= 95`, 100% deterministic unit tests for counter + slot switch + persistence. |
| **7** | **Laborious formalization** — *"make the smallest precise change"* | Formalize canonical JSON schema (`recitations.v1.json`), TypeScript state machine (`RecitationEngine`), IndexedDB schema (`alMathuratTrackerDB` v1), and CSS token tables before building UI screens. |
| **8** | **Empirical validation** — *"run tests; confirm with command output"* | Execute PoCs 1–5, Vitest unit/integration suite, `/usr/bin/time -v` RSS benchmarks on the target i5-8350U laptop, and GitHub Pages base-path smoke tests (`/alMathurat-tracker/`). |
| **9** | **Sustain** — *"record lessons for long-horizon effort"* | Maintain `.loop/ledger/PLAN.md`, `.loop/ledger/TASKLIST.md`, versioned JSON export schemas (`ExportPayloadV1`), and GitHub Issue templates for the Systemic Feedback Loop (Section 7.3). |

### 1.3 Competing Architectural Hypotheses (Calibrated Confidence)

| Hypothesis | Architecture | Confidence | Pros | Cons | Evidence / Quote Basis |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **H1 (Selected)** | **Vite 6 + React 19 + TypeScript 5 + Vanilla CSS Modules & CSS Custom Properties + `idb` (IndexedDB) + `vite-plugin-pwa`** deployed as static SPA to GitHub Pages | **0.88** | Fast esbuild dev/build (< 15s, < 1.2 GiB RSS on 5.8 GiB RAM); strict TS types for 38-item dataset & state machine; zero runtime CSS-in-JS bloat; native Workbox offline PWA; seamless `base: '/alMathurat-tracker/'` routing via HashRouter or 404 fallback. | Requires Node.js build step in local dev and GitHub Actions. | Repo harness discipline requires verifiable typed contracts and minimal coherent changes (`AGENTS.md`: `"Make the smallest coherent change that satisfies the requirement."`). Live benchmark RSS on this exact host to be confirmed in PoC-5 `[]`. |
| **H2** | **Zero-Build Vanilla HTML/CSS/ESM** (no bundler, raw ES modules + `<script type="module">`) | **0.52** | ~0 MiB build memory; instant local preview with `python3 -m http.server`. | No compile-time TypeScript checking for complex Sughra/Kubra subset & `Asbahna`/`Amsaina` state; manual service worker precache hashing is error-prone; harder to maintain modular kids UI & Vitest component tests. | Unverified maintenance cost at 38+ items `[]` ("No relevant quotes found."). |
| **H3 (Rejected)** | **Next.js 15 (App Router + `output: 'export'`) + Tailwind + Framer Motion** | **0.20** | Rich ecosystem, built-in routing. | Heavy webpack/Turbopack memory footprint frequently exceeds 1.5–2.5 GiB RSS on 5.8 GiB RAM laptops, triggering swap thrashing; Framer Motion adds ~35+ KB gzipped for animations achievable in pure CSS; overkill for a pure client-side static counter. | Hardware constraint: Intel i5-8350U, 5.8 GiB RAM, 3.0 GiB swap (verified user hardware profile). Exact Next.js OOM threshold on this machine not benchmarked `[]`. |

---

## Section 2: 4-Phase AI Agent R&D-to-Market Workflow Enforcement

Every milestone in this plan enforces the 4-Phase R&D-to-Market cycle:

```mermaid
flowchart TD
    subgraph P1["1. RESEARCH PHASE: KNOWLEDGE AND DISCOVERY"]
        R1["1.1 Identify Knowledge Gaps"] --> R2["1.2 Formulate Hypotheses and Methodology"]
        R2 --> R3["1.3 Controlled Experiments and Raw Data"]
        R3 --> R4["1.4 Statistical Analysis and Reproducibility"]
        R4 --> R5["1.5 Foundational Data Publication"]
    end

    subgraph P2["2. INVENTION PHASE: CONCEPTS AND PROTOTYPING"]
        I1["2.1 Review Foundational Data"] --> I2["2.2 Brainstorm Technical Mechanisms"]
        I2 --> I3["2.3 Engineering Schematics and System Architecture"]
        I3 --> I4["2.4 First Rough Proof-of-Concept Model"]
        I4 --> I5["2.5 Lab Prototype Testing"]
        I5 --> I6["2.6 Open-License and Novel Utility Protection"]
    end

    subgraph P3["3. INNOVATION PHASE: SCALING AND MARKET VALUE"]
        N1["3.1 Market Demand Assessment"] --> N2["3.2 Zero-Cost Resource Allocation"]
        N2 --> N3["3.3 Redesign for Mass Distribution and Low Cost"]
        N3 --> N4["3.4 Legal Compliance: JAKIM Copyright and Child Safety"]
        N4 --> N5["3.5 Kids UI, Branding and Distribution Strategy"]
        N5 --> N6["3.6 GitHub Pages Public Launch and Scaling"]
    end

    subgraph P4["4. SYSTEMIC FEEDBACK LOOP"]
        F1["4.1 Real-World Family Adoption and Edge Cases"] --> F2["4.2 Privacy-Preserving Feedback and GitHub Issues"]
        F2 --> F3["4.3 New Hypotheses Cycled Back to Phase 1"]
    end

    R5 --> I1
    I6 --> N1
    N6 --> F1
    F3 --> R1
```

### 2.1 Phase 1 — Research Phase: Knowledge & Discovery
1. **Identify Knowledge Gaps**: Audit `docs/archive/Al-Mathurat-JAKIM.pdf` (44 pages) to map all 38 sections, pinpoint exact Sughra vs Kubra differences, identify every Pagi (*Asbahna*) vs Petang (*Amsaina*) phrase variant, and identify child UX friction points (small tap targets, diacritic clipping, accidental resets).
2. **Formulate Hypotheses & Methodology**: Define H1/H2/H3 stack hypotheses (Section 1.3) and 5 falsifiable PoC hypotheses (Section 3).
3. **Controlled Experiments & Raw Data**: Measure real build/dev RSS on i5-8350U (`5.8 GiB RAM`), measure tap-to-render latency, and validate Arabic font glyph rendering (`Scheherazade New` vs `Amiri`) on Linux/Android/iOS browsers.
4. **Statistical Analysis & Reproducibility**: Record 3-run median/max RSS, build time, and gzipped bundle sizes in `.loop/out/benchmarks.json` with deterministic commands.
5. **Foundational Data Publication**: Publish versioned, auditable canonical dataset `src/data/alMathurat.v1.json` + provenance manifest `docs/DATA_PROVENANCE.md` citing open-licensed Quranic text sources and original translations.

### 2.2 Phase 2 — Invention Phase: Concepts & Prototyping
1. **Review Foundational Data**: Verify every item ID, repetition target (`1`, `3`, `10`, `100`), mode membership (`sughra`, `kubra`), and slot variant (`subuh`, `asar`) against `Al-Mathurat-JAKIM.pdf` structural order.
2. **Brainstorm Technical Mechanisms**: Design tactile tap-zone ergonomics (full-card tap + floating thumb button), undo-toast safety net, Web Audio API soft marimba/kalimba chime synthesizer (0 KB audio files), and Screen Wake Lock integration.
3. **Engineering Schematics & System Architectures**: Produce Section 5 component hierarchy, state machines, IndexedDB v1 schema, and TypeScript contracts.
4. **First Rough Proof-of-Concept Model**: Build isolated PoCs 1–5 (`src/pocs/` or feature branches) verifying counter state machine, dual-mode/dual-slot switching, IndexedDB persistence, dawn/dusk theme tokens, and i5-8350U memory limits.
5. **Lab Prototype Testing**: Run Vitest unit/integration tests, keyboard/screen-reader accessibility checks, and offline DevTools network-throttled tests.
6. **IP / Open-License & Novel Utility Protection**: Apply MIT License to original source code, CC-BY-4.0 attribution for Tanzil/Quran.com Uthmani Arabic text, and strict non-infringement isolation from JAKIM's copyrighted Malay prose.

### 2.3 Phase 3 — Innovation Phase: Scaling & Market Value
1. **Market Demand Assessment**: Serve Muslim parents, Islamic preschools/primary schools (*KAFA / PASTI / SRI*), and children seeking a zero-ad, zero-login, joyful daily Subuh & Asar Al-Mathurat counter.
2. **Resource & Budget Allocation**: **$0/month recurring cost** — 100% static hosting on GitHub Pages (`https://abdulaizat.github.io/alMathurat-tracker`), free GitHub Actions CI/CD, free Google Fonts (self-hosted WOFF2 subset for offline PWA).
3. **Redesign for Mass Distribution & Low Cost**: Compress bundle `< 150 KB` gzipped, precache all assets via Service Worker for rural/low-bandwidth Malaysian mobile networks, and support low-end Android phones (`360px` viewport).
4. **Regulatory Approvals, JAKIM Copyright Compliance & Child Safety**:
   - **JAKIM Copyright Compliance**: Per `docs/archive/Al-Mathurat-JAKIM.pdf`, p. 2 (`"Hakcipta terpelihara. Tidak dibenarkan mengeluar ulang mana-mana bahagian artikel, ilustrasi, dan isi kandungan buku ini..."`), **zero** verbatim Malay translations or illustrations from the JAKIM PDF are copied. Quranic Arabic is sourced from Tanzil Uthmani / Quran.com (open license); Malay & English translations are freshly authored in child-friendly language (or formal written permission from Ketua Pengarah JAKIM is obtained prior to any verbatim use).
   - **Child Privacy (COPPA & Malaysia PDPA 2010)**: Zero accounts, zero analytics cookies, zero third-party ad SDKs, zero geolocation/microphone/camera permissions, zero PII transmitted off-device. All streaks and preferences stay in local browser IndexedDB.
5. **UI, Branding & Marketing Strategy**: Launch **NurMathurat Ceria** with distinctive Subuh Sunrise & Asar Twilight kids-attractive themes, shareable printable "30-Day Istiqamah Star Chart" modal, and README/OpenGraph preview cards.
6. **Public Launch & Distribution Scaling**: Automated GitHub Actions deployment to `https://abdulaizat.github.io/alMathurat-tracker` with SPA 404 routing, PWA install prompt ("Add to Home Screen"), and local offline preview kit (`npm run preview:local`).

### 2.4 Phase 4 — Systemic Feedback Loop
1. **Adoption Creates New Needs & Technical Limits**: Real-world family usage surfaces edge cases (e.g., kids tapping too fast, sharing one tablet among siblings, reading after midnight before Subuh, or wanting audio pronunciation).
2. **Privacy-Preserving Feedback & GitHub Issues**: Provide a zero-telemetry "Hantar Cadangan / Report Issue" link to structured GitHub Issue templates (Bug Report, Translation Review, Feature Request) plus a local diagnostics JSON copy button (containing only app version & viewport size, zero PII).
3. **Cycle Back to Phase 1 Researchers**: Triage community issues into new falsifiable hypotheses, update `.loop/ledger/PLAN.md`, and run the Einstein 9-phase cycle for v1.1+.

---

## Section 3: Pillar 1 — Proofs of Concept (PoCs)

All 5 PoCs are falsifiable, runnable on the target i5-8350U laptop, and must pass before full UI integration.

### PoC-1: Tactile Recitation Counter Engine & Auto-Advance State Machine
- **Hypothesis**: A pure TypeScript reducer (`recitationEngine.ts`) can manage `0/1`, `0/3`, `0/10`, and `0/100` targets with `< 16 ms` state transition, 1-step Undo, single-item Reset, debounce-safe rapid tapping (`>= 80 ms` anti-double-bounce option for kids), optional auto-advance after `650 ms` celebration pause, and Web Audio API synthetic chime (`0 KB` audio assets).
- **Pass/Fail Metrics**:
  - `100%` pass on Vitest state-machine tests covering: increment, clamp at target, undo from completed item, reset item, rapid 100x tap sequence, keyboard `Space`/`Enter` + touch tap.
  - State update + DOM paint `< 50 ms` on 4x CPU throttle.
- **Verification Command**:
  ```bash
  NODE_OPTIONS="--max-old-space-size=1536" npx vitest run src/engine/__tests__/recitationEngine.test.ts
  ```

### PoC-2: Dual-Mode (`Al-Sughra` vs `Al-Kubra`) & Dual-Slot (`Subuh/Pagi` vs `Asar/Petang`) Canonical Data Engine
- **Hypothesis**: Modeling `Al-Sughra` as a declarative filter (`modes: ['sughra', 'kubra']`) over the canonical 38-section `Al-Kubra` dataset guarantees zero progress loss when switching between Sughra and Kubra mid-session, while `slot: 'subuh' | 'asar'` cleanly isolates morning and evening daily sessions and deterministically switches every `Asbahna` (Pagi) ↔ `Amsaina` (Petang) phrase.
- **Pass/Fail Metrics**:
  - Switching `sughra → kubra → sughra` preserves `100%` of completed counts on shared items.
  - Switching `subuh ↔ asar` swaps `100%` of time-sensitive phrasing items (`hasSlotVariant === true`) and maintains completely independent progress records for the same calendar day.
  - Dataset schema validator confirms all 38 canonical JAKIM sections + Ta'awwuz opening have valid `id`, `order`, `targetCount`, `modes`, and `arabicUthmani`.
- **Verification Command**:
  ```bash
  NODE_OPTIONS="--max-old-space-size=1536" npx vitest run src/data/__tests__/datasetIntegrity.test.ts
  ```

### PoC-3: Offline-First Local Persistence (IndexedDB + `localStorage` Mirror + JSON Export/Import)
- **Hypothesis**: Using `idb` (`alMathuratTrackerDB` v1) as primary durable storage with a synchronous `localStorage` hot-cache mirror for active preferences/theme prevents theme FOUC (Flash of Unstyled Content), survives offline reloads, enforces a configurable daily boundary (default `04:30` local time so late-night/pre-Subuh readers don't break streaks, or standard `00:00` midnight), and supports full lossless JSON Export/Import (`ExportPayloadV1`).
- **Pass/Fail Metrics**:
  - Simulated reload restores exact active item index, partial count (e.g., `47/100`), slot, mode, and streak history with `0` data loss.
  - Export → Clear DB → Import round-trip produces byte-equivalent logical state.
  - Corrupted/malformed JSON import is cleanly rejected with user-friendly Malay/English error message without corrupting existing IndexedDB records.
- **Verification Command**:
  ```bash
  NODE_OPTIONS="--max-old-space-size=1536" npx vitest run src/storage/__tests__/persistence.test.ts
  ```

### PoC-4: Kids-Attractive Distinctive UI & Atmospheric Dawn/Dusk Theme Prototype
- **Hypothesis**: Pure CSS custom properties (`:root[data-slot="subuh"]` Warm Sunrise vs `:root[data-slot="asar"]` Golden Twilight), self-hosted distinctive Google Fonts (`Fredoka`, `Nunito`, `Scheherazade New`), layered SVG geometric Islamic-star + sunrise/crescent backdrops, and CSS-only staggered `@keyframes` reveals deliver an engaging, non-generic kids UI at `60 fps` with `0 KB` JS animation libraries and WCAG 2.1 AA contrast (`>= 4.5:1` body, `>= 3:1` large UI).
- **Pass/Fail Metrics**:
  - Automated CSS audit confirms zero occurrences of banned generic fonts (`Inter`, `Roboto`, `Arial`, `Space Grotesk`) and zero purple-gradient-on-white SaaS clichés.
  - Arabic text renders with `dir="rtl"`, `lang="ar"`, `line-height >= 2.1`, and zero clipped *harakat* (diacritics) at `360px`, `768px`, and `1440px`.
  - `prefers-reduced-motion: reduce` disables decorative bounce/stagger transitions cleanly.
- **Verification Command**:
  ```bash
  bash scripts/verify_aesthetics_tokens.sh && npm run build
  ```

### PoC-5: Resource-Constrained Build & Runtime Benchmark on Intel i5-8350U (5.8 GiB RAM, 3.0 GiB Swap)
- **Hypothesis**: Capping Node heap (`NODE_OPTIONS="--max-old-space-size=1536"`), libuv threadpool (`UV_THREADPOOL_SIZE=4`), and Vitest workers (`--maxWorkers=2`) keeps local development, testing, and production builds strictly below OOM/swap-thrashing thresholds on a 4c/8t, 5.8 GiB RAM laptop.
- **Pass/Fail Metrics**:
  - `vite dev` steady-state RSS `< 450 MiB`.
  - `npm run build` peak RSS `< 1,200 MiB` (`1.2 GiB`) and wall-clock time `< 15 s`.
  - Swap delta during build `< 100 MiB`.
  - Production gzipped JS+CSS bundle `< 150 KB` (excluding optional self-hosted Arabic WOFF2 font subset, which is `< 120 KB`).
  - Lighthouse mobile audit: Performance `>= 95`, Accessibility `>= 95`, Best Practices `>= 95`, PWA installable.
- **Verification Command**:
  ```bash
  NODE_OPTIONS="--max-old-space-size=1536" UV_THREADPOOL_SIZE=4 /usr/bin/time -v npm run build 2>&1 | tee .loop/out/poc5_build_rss.log
  ```

---

## Section 4: Pillar 2 — Comprehensive Requirements Specification

### 4.1 Functional Requirements (`FR-001` – `FR-026`)

| ID | Category | Requirement Specification | Priority |
| :--- | :--- | :--- | :---: |
| **FR-001** | Dual Slot | Support exactly two daily recitation slots: **Subuh (Pagi / Morning)** and **Asar (Petang / Evening)**, defaulting intelligently by local wall-clock hour (`04:30–14:59` → Subuh, `15:00–04:29` → Asar) with one-tap manual override. | P0 |
| **FR-002** | Dual Mode | Support two reading modes: **Al-Sughra (Ringkas / Short)** and **Al-Kubra (Lengkap / Long)** selectable from the top control bar at any time. | P0 |
| **FR-003** | Mode Preservation | Switching between `Al-Sughra` and `Al-Kubra` mid-session preserves all tap counts already recorded on shared items for the current date and slot. | P0 |
| **FR-004** | Canonical Order | Present recitation items in the exact canonical sequence of `Al-Mathurat-JAKIM.pdf` (Table 4.2 below), including all Quranic verses and Sunnah zikir/doa. | P0 |
| **FR-005** | Pagi/Petang Phrasing | Automatically switch time-sensitive phrases (`Asbahna` / *"di pagi hari"* vs `Amsaina` / *"di petang hari"*, and `nushur` vs `masir`) in Arabic, Rumi, Malay, and English whenever the active slot changes. | P0 |
| **FR-006** | Tactile Tap Counter | Provide a large, kid-friendly tactile counter button (and optional tap-anywhere-on-card mode) displaying `currentCount / targetCount` (e.g., `2 / 3`, `45 / 100`) with a circular progress ring. | P0 |
| **FR-007** | Keyboard & Touch | Support tap/click, `Space`/`Enter` to increment, `Backspace`/`Z` to undo last tap, and `ArrowLeft`/`ArrowRight` to navigate between recitation cards. | P0 |
| **FR-008** | Auto-Advance | When `currentCount === targetCount`, trigger a cheerful visual/audio completion burst and optionally auto-advance to the next incomplete item after `650 ms` (toggleable in settings). | P0 |
| **FR-009** | Undo & Safe Reset | Provide an instant 1-tap **Undo (-1)** button and a **Reset Item / Reset Session** action protected by a kid-safe 2-step confirmation dialog (or press-and-hold 1.5s) to prevent accidental loss. | P0 |
| **FR-010** | Anti-Double-Tap | Include an optional `80 ms` kid-friendly debounce guard so accidental double-taps on a 100x zikir do not over-count. | P1 |
| **FR-011** | Multi-Layer Text | Display **Uthmani Arabic** (primary, large, high-contrast) with independent toggles for **Transliteration (Rumi)**, **Child-Friendly Malay Translation**, and **English Translation**. | P0 |
| **FR-012** | Arabic Font Sizing | Allow adjusting Arabic font scale across 4 presets (`S`, `M`, `L`, `XL`: `1.5rem` to `2.6rem`) persisted in `UserPreferences`. | P1 |
| **FR-013** | Session Progress Bar | Display overall session completion progress (e.g., `12 / 25 zikir selesai` in Sughra or `12 / 41 zikir selesai` in Kubra) plus total taps remaining. | P0 |
| **FR-014** | Item Jump Drawer | Provide a collapsible "Senarai Wirid" (Table of Contents) drawer showing checkmarks, partial badges (`2/3`), and instant jump to any item. | P1 |
| **FR-015** | Subuh & Asar Daily Ring | Show a prominent dual-badge daily status header: **Subuh Star** (complete/incomplete) + **Asar Crescent** (complete/incomplete) for today. | P0 |
| **FR-016** | Istiqamah Streak Engine | Calculate and display: (a) **Current Streak** (consecutive days with at least 1 completed slot, plus Full-Day Streak where BOTH Subuh and Asar are completed), (b) **Best Streak**, and (c) **Total Sessions Completed**. | P0 |
| **FR-017** | 30-Day Istiqamah Calendar | Render a visual monthly/30-day calendar heatmap showing empty, half-day (Subuh OR Asar), and full-day golden star (Subuh AND Asar) tiles. | P1 |
| **FR-018** | Kids Star & Badge Rewards | Award encouraging, Islamic-themed milestone badges (e.g., *Bintang Subuh Pertama*, *Istiqamah 3 Hari*, *Wira 7 Hari*, *Juara Al-Kubra*, *Sahabat 30 Hari*) with celebratory confetti animation. | P1 |
| **FR-019** | Tactile Sound & Haptics | Provide toggleable Web Audio API gentle chime (distinct soft note per tap, warm chord on item completion, celebratory arpeggio on full session completion) and `navigator.vibrate(15)` haptic pulse where supported. | P1 |
| **FR-020** | Screen Wake Lock | Request `navigator.wakeLock.request('screen')` while actively reciting (toggleable, default ON) so the tablet/phone screen does not sleep mid-zikir. | P1 |
| **FR-021** | Local Persistence | Persist every tap immediately to IndexedDB (`alMathuratTrackerDB`) with zero network calls required. | P0 |
| **FR-022** | JSON Backup & Restore | Allow parents/users to **Export** all history/streaks/preferences as a dated `.json` file (`nurmathurat-backup-YYYY-MM-DD.json`) and **Import** with schema validation and preview summary. | P0 |
| **FR-023** | Offline PWA | Installable Progressive Web App with offline caching of all HTML, CSS, JS, JSON dataset, and self-hosted Arabic/display fonts. | P0 |
| **FR-024** | Guide & Mode Explainer | Include a concise child-friendly "Apa itu Al-Mathurat? (Sughra vs Kubra)" guide modal explaining *selepas Subuh* and *selepas Asar* etiquette. | P1 |
| **FR-025** | Brand Footer & Links | Display the **NurMathurat Ceria** brand identity, tagline, useful links, social placeholders, and legal/open-source attribution notice. | P1 |
| **FR-026** | Local Previewability | Provide one-command local preview (`npm run preview:local`) serving the exact production build with `/alMathurat-tracker/` base path on `http://localhost:4173/alMathurat-tracker/`. | P0 |

### 4.2 Canonical Al-Mathurat Item-by-Item Specification (JAKIM Structural Order)

> **Provenance Note**: Structural order and repetition counts verified against `docs/archive/Al-Mathurat-JAKIM.pdf` (pp. 3–4, 9–43). Quranic text will be populated from open-licensed Tanzil Uthmani (`CC-BY`); Malay/English translations will be newly authored in child-friendly wording (zero verbatim JAKIM prose copied). Items marked `Sughra: Yes` represent the standard condensed Al-Sughra routine (25 items); `Kubra: Yes` includes all 41 items (Ta'awwuz opening + 38 canonical JAKIM TOC sections, with Surah Al-Baqarah split into 3 canonical passages).

| # | Item ID | Canonical Section Title (JAKIM Ref Page) | Quran / Zikir Reference | Target Count | Sughra | Kubra | Pagi/Petang Variant (`Asbahna`/`Amsaina`) |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: |
| 0 | `alm-00-taawwuz` | Isti'azah / Ta'awwuz (Opening) | *A'uzu billahis-sami'il 'alim...* | **1x** | Yes | Yes | No |
| 1 | `alm-01-fatihah` | Surah Al-Fatihah (p. 9) | Al-Fatihah: 1–7 | **1x** | Yes | Yes | No |
| 2 | `alm-02-baqarah-1-5` | Surah Al-Baqarah: 1–5 (p. 10) | Al-Baqarah: 1–5 | **1x** | Yes | Yes | No |
| 3 | `alm-03-baqarah-255-257` | Ayat Kursi & Al-Baqarah: 255–257 (p. 11) | Al-Baqarah: 255–257 | **1x** | Yes | Yes | No |
| 4 | `alm-04-baqarah-284-286` | Surah Al-Baqarah: 284–286 (p. 13) | Al-Baqarah: 284–286 | **1x** | Yes | Yes | No |
| 5 | `alm-05-taha` | Surah Taha (p. 15) | Taha: 1–2, 111–112 | **1x** | No | Yes | No |
| 6 | `alm-06-taubah` | Surah At-Taubah (p. 16) | At-Taubah: 129 | **7x** *(or 1x Kubra ref)* | No | Yes | No |
| 7 | `alm-07-israa` | Surah Al-Israa' (p. 17) | Al-Israa': 110–111 | **1x** | No | Yes | No |
| 8 | `alm-08-mukminun` | Surah Al-Mukminun (p. 18) | Al-Mukminun: 115–118 | **1x** | No | Yes | No |
| 9 | `alm-09-rum` | Surah Ar-Rum (p. 19) | Ar-Rum: 17–26 | **1x** | No | Yes | No |
| 10 | `alm-10-mukmin` | Surah Al-Mukmin / Ghafir (p. 22) | Ghafir: 1–3 | **1x** | No | Yes | No |
| 11 | `alm-11-hasyr` | Surah Al-Hasyr (p. 23) | Al-Hasyr: 22–24 | **1x** | No | Yes | No |
| 12 | `alm-12-zalzalah` | Surah Az-Zalzalah (p. 24) | Az-Zalzalah: 1–8 | **1x** | No | Yes | No |
| 13 | `alm-13-kafirun` | Surah Al-Kafirun (p. 25) | Al-Kafirun: 1–6 | **1x** | No | Yes | No |
| 14 | `alm-14-nasr` | Surah An-Nasr (p. 26) | An-Nasr: 1–3 | **1x** | No | Yes | No |
| 15 | `alm-15-ikhlas` | Surah Al-Ikhlas (p. 27) | Al-Ikhlas: 1–4 | **3x** | Yes | Yes | No |
| 16 | `alm-16-falaq` | Surah Al-Falaq (p. 27) | Al-Falaq: 1–5 | **3x** | Yes | Yes | No |
| 17 | `alm-17-nas` | Surah An-Naas (p. 28) | An-Naas: 1–6 | **3x** | Yes | Yes | No |
| 18 | `alm-18-pujian-mulk` | Doa Pujian Kepada Allah SWT (p. 30) | *Asbahna wa asbahal mulku lillah...* | **3x** | Yes | Yes | **Yes** (`Asbahna` / `Amsaina`, `nushur` / `masir`) |
| 19 | `alm-19-fitrah-islam` | Doa Teguh Pendirian Dalam Islam (p. 30) | *Asbahna 'ala fitratil Islam...* | **3x** *(1x in JAKIM p.30, configurable 3x Sughra)* | Yes | Yes | **Yes** (`Asbahna` / `Amsaina`) |
| 20 | `alm-20-syukur-nikmat` | Doa Mensyukuri Nikmat (p. 31) | *Allahumma inni asbahtu minka fi ni'matin...* | **3x** | Yes | Yes | **Yes** (`asbahtu` / `amsaitu`) |
| 21 | `alm-21-pengakuan-nikmat` | Pengakuan Segala Nikmat Dari Allah (p. 31) | *Allahumma ma asbaha bi min ni'matin...* | **3x** *(1x in JAKIM p.31)* | Yes | Yes | **Yes** (`asbaha` / `amsa`) |
| 22 | `alm-22-pujian-wajah` | Pujian Bagi Allah (p. 32) | *Ya Rabbi lakal hamdu kama yanbaghi...* | **3x** *(1x in JAKIM p.32)* | Yes | Yes | No |
| 23 | `alm-23-ikrar-redha` | Ikrar (p. 32) | *Radhitu billahi rabba...* | **3x** | Yes | Yes | No |
| 24 | `alm-24-tasbih-adada` | Bertasbih Kepada Allah (p. 32) | *Subhanallahi wa bihamdihi 'adada khalqihi...* | **3x** | Yes | Yes | No |
| 25 | `alm-25-asma-allah` | Meninggikan Asma' Allah (p. 33) | *Bismillahillazi la yadhurru...* | **3x** | Yes | Yes | No |
| 26 | `alm-26-hindar-syirik` | Doa Terhindar Dari Syirik (p. 33) | *Allahumma inna na'uzu bika an nushrika...* | **3x** | Yes | Yes | No |
| 27 | `alm-27-kejahatan-makhluk` | Berlindung Dari Kejahatan Makhluk (p. 33) | *A'uzu bikalimatillahit-tammati...* | **3x** | Yes | Yes | No |
| 28 | `alm-28-belenggu-hutang` | Doa Terhindar Dari Belenggu Hutang (p. 34) | *Allahumma inni a'uzu bika minal hammi...* | **3x** | Yes | Yes | No |
| 29 | `alm-29-kesihatan` | Doa Dilimpahkan Kesihatan (p. 34) | *Allahumma 'afini fi badani...* | **3x** *(1x in JAKIM p.34)* | Yes | Yes | No |
| 30 | `alm-30-kemiskinan` | Doa Terhindar Dari Kemiskinan (p. 34–35) | *Allahumma inni a'uzu bika minal kufri...* | **3x** | Yes | Yes | No |
| 31 | `alm-31-sayyidul-istighfar` | Doa Memohon Keampunan / Sayyidul Istighfar (p. 35) | *Allahumma anta rabbi la ilaha illa anta...* | **3x** *(1x in JAKIM p.35)* | Yes | Yes | No |
| 32 | `alm-32-istighfar` | Istighfar — Mohon Keampunan (p. 36) | *Astaghfirullahal 'azim allazi la ilaha illa huwa...* | **3x** | Yes | Yes | No |
| 33 | `alm-33-selawat-ibrahimiyah` | Selawat Atas Nabi Muhammad SAW (p. 36–37) | *Allahumma salli 'ala Sayyidina Muhammad...* | **10x** *(Sughra standard; 1x in JAKIM p.36)* | Yes | Yes | No |
| 34 | `alm-34-tasbih-100` | Segala Pujian Bagi Allah (p. 37) | *Subhanallahi walhamdulillahi wa la ilaha illallahu wallahu akbar* | **100x** | No | Yes | No |
| 35 | `alm-35-keesaan-allah` | Keesaan Allah (p. 37) | *La ilaha illallahu wahdahu la syarika lah...* | **10x** *(or 1x Kubra ref)* | No | Yes | No |
| 36 | `alm-36-pujian-taubat` | Pujian Dan Mohon Taubat (p. 37–38) | *Subhanakallahumma wa bihamdika...* | **3x** *(1x in JAKIM p.38)* | No | Yes | No |
| 37 | `alm-37-selawat-ummi` | Selawat Ke Atas Nabi (p. 38–39) | *Allahumma salli 'ala Sayyidina Muhammadin 'abdika...* | **1x** | No | Yes | No |
| 38 | `alm-38-doa-selepas-wirid` | Doa Selepas Wirid Ma'thurat (p. 39–41) | *Allahummarzuqna lisanan ratban...* | **1x** | No | Yes | No |
| 39 | `alm-39-ali-imran-26-27` | Pengakuan Kepada Kekuasaan Allah (p. 41–42) | Ali 'Imraan: 26–27 | **1x** | No | Yes | No |
| 40 | `alm-40-doa-rabitah` | Doa Rabitah (p. 42–43) | *Allahumma inna haza iqbalu lailika / naharika...* | **1x** | Yes | Yes | **Yes** (`iqbalu naharika` Pagi / `iqbalu lailika` Petang) |

*(Note: During M1 T-006, each item's `targetCount` will store both `jakimPrintedCount` and `standardRecitationCount` metadata so `Al-Sughra` and `Al-Kubra` accurately honor traditional Al-Mathurat counts while transparently noting JAKIM's printed edition counts.)*

### 4.3 Non-Functional Requirements (`NFR-001` – `NFR-016`)

| ID | Category | Measurable Requirement |
| :--- | :--- | :--- |
| **NFR-001** | Performance | First Contentful Paint (FCP) `< 1.2 s` on Fast 3G; Tap-to-counter-update latency `< 50 ms`; Total gzipped app JS+CSS `< 150 KB`. |
| **NFR-002** | Offline PWA | 100% functional with Airplane Mode enabled after first visit; Service Worker precaches all static assets and JSON dataset. |
| **NFR-003** | Touch Ergonomics | All primary interactive controls (Tap Counter, Next/Prev, Undo, Slot Switcher, Mode Toggle) `>= 48x48 px` (primary Tap Counter `>= 120x120 px` circular button). |
| **NFR-004** | Arabic Typography | Arabic script rendered with `dir="rtl"`, `lang="ar"`, `line-height >= 2.1`, Uthmani font (`Scheherazade New` or `Amiri`), zero overlapping or clipped *harakat*. |
| **NFR-005** | WCAG 2.1 AA | Minimum `4.5:1` text contrast for normal text, `3:1` for large headings/UI icons; full keyboard focus rings (`:focus-visible`); ARIA live region (`aria-live="polite"`) announcing tap progress. |
| **NFR-006** | Reduced Motion | Respect `@media (prefers-reduced-motion: reduce)` by disabling floating clouds, staggered entrances, and confetti while retaining clear state feedback. |
| **NFR-007** | Child Privacy | **Zero PII**, zero login, zero cookies, zero third-party analytics/trackers, zero ads — compliant by design with COPPA and Malaysia PDPA 2010. |
| **NFR-008** | JAKIM Copyright | Zero verbatim copying of copyrighted JAKIM Malay text or illustrations (`docs/archive/Al-Mathurat-JAKIM.pdf`, p. 2). Open-licensed Uthmani Arabic + original child-friendly Malay/English translations. |
| **NFR-009** | GitHub Pages Routing | Zero 404 errors on deep-link reload at `https://abdulaizat.github.io/alMathurat-tracker/` using `vite.config.ts` `base: "/alMathurat-tracker/"` + Hash-based navigation (`#/`). |
| **NFR-010** | Data Integrity | Atomic IndexedDB transactions; schema version field (`schemaVersion: 1`) on all stored records and JSON exports; graceful fallback to `localStorage` if IndexedDB is blocked in private browsing. |
| **NFR-011** | Browser Matrix | Tested on Chromium/Chrome (Android & Desktop), Safari (iOS 15+), and Firefox (Desktop/Android) across `360px`, `390px`, `768px`, and `1440px` viewports. |
| **NFR-012** | Hardware: Dev RAM | Local Vite dev server RSS `< 450 MiB` on Intel i5-8350U (4c/8t, 5.8 GiB RAM, 3.0 GiB swap). |
| **NFR-013** | Hardware: Build RAM | Production `npm run build` peak RSS `< 1,200 MiB` (`1.2 GiB`), build wall time `< 15 s`, swap delta `< 100 MiB`. |
| **NFR-014** | Hardware: Test Concurrency | Vitest capped at `--maxWorkers=2` and `NODE_OPTIONS="--max-old-space-size=1536"` so test runs never trigger Linux OOM killer. |
| **NFR-015** | Zero Heavy Daemons | No Docker, no local Postgres/Redis, no Playwright Chromium daemon running continuously during dev; use lightweight `happy-dom` / `jsdom` for automated component tests. |
| **NFR-016** | Maintainability | Strict TypeScript (`"strict": true`, zero `any` in engine/storage), ESLint clean, `100%` of state-machine branches unit-tested. |

### 4.4 Kids-Attractive Frontend Aesthetics Specification

#### Design Direction: *"Storybook Dawn & Golden Twilight"*
- **Strictly Forbidden**: `Inter`, `Roboto`, `Arial`, `Space Grotesk`, sterile white-card-with-purple-gradient SaaS aesthetics, dense adult spreadsheets.
- **Typography Pairing** (self-hosted WOFF2 via `@fontsource` / `public/fonts/` for offline PWA):
  - **Display / Headings & Counter Numbers**: `'Fredoka', 'Baloo 2', cursive` — soft, rounded, joyful, unmistakably kid-friendly, tabular numerals (`font-variant-numeric: tabular-nums`) on counter rings.
  - **Body / Translations / UI Labels**: `'Nunito', sans-serif` — warm geometric friendliness, high legibility for early readers.
  - **Uthmani Arabic Script**: `'Scheherazade New', 'Amiri', serif` — authentic Quranic *harakat* clarity at `line-height: 2.2`, `font-size: clamp(1.65rem, 4.5vw, 2.5rem)`.

#### Exact CSS Custom Property Token System (`src/styles/tokens.css`)
```css
:root {
  /* Typography */
  --font-display: 'Fredoka', 'Baloo 2', sans-serif;
  --font-body: 'Nunito', sans-serif;
  --font-arabic: 'Scheherazade New', 'Amiri', serif;

  /* Spacing & Radii (Chunky Tactile Toy-Block Feel) */
  --radius-sm: 12px;
  --radius-md: 20px;
  --radius-lg: 28px;
  --radius-pill: 9999px;
  --tap-min: 48px;
  --counter-diameter: 136px;

  /* Motion Choreography */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-smooth: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-tap: 140ms;
  --dur-reveal: 420ms;
}

/* SUBUH (PAGI / MORNING) — Warm Mint & Golden Sunrise */
:root[data-slot="subuh"] {
  --bg-sky-top: #FFF6DC;       /* Warm Cream Dawn */
  --bg-sky-mid: #E6F7F1;       /* Soft Morning Mint */
  --bg-sky-bot: #D5EFE6;       /* Fresh Dew Teal */
  --surface-card: #FFFFFF;
  --surface-elevated: #FFFDF7;
  --surface-muted: #EDF7F3;

  --ink-primary: #14362E;      /* Deep Forest Emerald (Contrast > 11:1) */
  --ink-secondary: #345C52;    /* Muted Pine (Contrast > 6.5:1) */
  --ink-arabic: #0E2A23;       /* Crisp Uthmani Ink */

  --brand-primary: #0F8B6D;    /* Joyful Emerald Teal */
  --brand-primary-hover: #0B735A;
  --brand-primary-shadow: #095845; /* 3D tactile bottom lip */
  --brand-accent: #F59E0B;     /* Sunrise Gold Star */
  --brand-accent-soft: #FEF3C7;
  --brand-coral: #F97316;      /* Warm Tangerine Spark */

  --ring-track: #D1EAE1;
  --ring-fill: #0F8B6D;
  --ring-complete: #F59E0B;
  --border-card: #BCE3D5;
  --shadow-card: 0 10px 28px rgba(15, 139, 109, 0.12), 0 3px 0 #BCE3D5;
}

/* ASAR (PETANG / EVENING) — Warm Apricot & Cozy Indigo Twilight */
:root[data-slot="asar"] {
  --bg-sky-top: #FFF1E6;       /* Soft Peach Sunset */
  --bg-sky-mid: #FDE4D0;       /* Golden Apricot */
  --bg-sky-bot: #E7E9F7;       /* Gentle Dusk Sky */
  --surface-card: #FFFDFB;
  --surface-elevated: #FFFFFF;
  --surface-muted: #F9ECE2;

  --ink-primary: #1E2547;      /* Cozy Midnight Navy (Contrast > 11:1) */
  --ink-secondary: #434B70;    /* Twilight Slate (Contrast > 6.2:1) */
  --ink-arabic: #151B36;       /* Crisp Deep Ink */

  --brand-primary: #D96B27;    /* Warm Sunset Terracotta */
  --brand-primary-hover: #BF5A1D;
  --brand-primary-shadow: #8F4112; /* 3D tactile bottom lip */
  --brand-accent: #EAB308;     /* Crescent Moon Gold */
  --brand-accent-soft: #FEF9C3;
  --brand-coral: #2B59C3;      /* Twilight Cobalt Accent */

  --ring-track: #F3D5BE;
  --ring-fill: #D96B27;
  --ring-complete: #EAB308;
  --border-card: #F0C9AC;
  --shadow-card: 0 10px 28px rgba(217, 107, 39, 0.14), 0 3px 0 #F0C9AC;
}
```

#### Atmospheric Backgrounds, Motion Choreography & Interactive States
- **Layered SVG/CSS Atmospheric Backdrop**:
  - Subtle 8-point Islamic geometric star tile pattern (`opacity: 0.06`, inline SVG data URI, `< 1 KB`) layered over the `--bg-sky-top` → `--bg-sky-bot` gradient.
  - Subuh slot displays a warm smiling/radiant sun crest + drifting soft clouds in the header sky; Asar slot smoothly cross-fades to a golden crescent moon + gentle twinkling stars.
- **CSS-Only Motion Choreography (`src/styles/motion.css`)**:
  - Staggered page-load entrance (`@keyframes floatUpIn`) with `--stagger-index` (`60ms` intervals) for header, daily stars, recitation card, and counter dock.
  - Tactile 3D push-button counter (`transform: translateY(4px)` + shadow compression on `:active`, spring rebound via `--ease-spring`).
  - Completion celebration: CSS-only radial star burst (`@keyframes starPop`) around the counter ring when `count === targetCount`.
- **Interactive States Matrix**:
  - `default`: 3D raised bottom lip (`box-shadow: 0 6px 0 var(--brand-primary-shadow)`).
  - `hover`: slight lift (`translateY(-1px)`) + `--brand-primary-hover`.
  - `active`: tactile press (`translateY(4px)`, `box-shadow: 0 2px 0 var(--brand-primary-shadow)`).
  - `focus-visible`: `3px solid var(--brand-accent)` with `3px` offset.
  - `disabled`: `opacity: 0.45`, flat shadow, `cursor: not-allowed`.
  - `completed`: transforms ring to `--ring-complete` gold with pulsing checkmark star.
- **Responsive Breakpoints**:
  - `360px–639px` (Mobile Primary): Single-column card, sticky bottom tactile thumb-counter dock, collapsible TOC drawer.
  - `640px–1023px` (Tablet): Centered `680px` recitation card with floating side navigation arrows.
  - `1024px–1440px` (Desktop): Two-column layout (280px persistent Wirid checklist sidebar + spacious recitation & counter stage).

---

## Section 5: Pillar 3 — Technical Architecture Design

### 5.1 Recommended Tech Stack (Optimized for GitHub Pages & 5.8 GiB RAM)

| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Build & Dev** | **Vite 6** + **TypeScript 5.7** | Native esbuild bundling (`< 15s` build, `< 450 MiB` dev RSS); zero webpack memory bloat. |
| **UI Library** | **React 19** (functional components + `useReducer` / Context) | Tiny runtime, zero external state-management library needed (`Redux`/`Zustand` omitted per smallest-coherent-change discipline). |
| **Styling** | **CSS Modules + CSS Custom Properties** | Zero CSS-in-JS runtime overhead, deterministic dawn/dusk theme switching via `data-slot`, zero PostCSS/Tailwind memory spikes. |
| **Persistence** | **`idb` (v8, ~1.2 KB gzipped)** + `localStorage` hot-cache | Clean Promise-based IndexedDB wrapper with schema migrations and zero-FOUC preference hydration. |
| **Offline PWA** | **`vite-plugin-pwa` (Workbox `generateSW`)** | Automatic precaching of app shell, JSON dataset, and self-hosted fonts for offline Subuh/Asar use. |
| **Sound FX** | **Native Web Audio API** (`src/services/soundFx.ts`) | Synthesizes soft marimba/kalimba tones in ~40 lines of TS (`0 KB` MP3/WAV downloads). |
| **Testing** | **Vitest 3** + **`happy-dom`** + **`@testing-library/react`** | Fast, low-RAM unit & component testing (`--maxWorkers=2`, no heavy headless browser daemon). |
| **Hosting & CI** | **GitHub Pages** + **GitHub Actions** | $0/month static deployment to `https://abdulaizat.github.io/alMathurat-tracker`. |

### 5.2 Complete Directory & File Tree

```text
alMathurat_tracker/
├── .github/
│   ├── workflows/
│   │   └── deploy-pages.yml          # Automated lint + test + Vite build + GitHub Pages deploy
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md             # Phase 4 Systemic Feedback template
│       └── translation_review.md     # Community Arabic/Malay accuracy review template
├── public/
│   ├── icons/                        # PWA icons (192x192, 512x512, maskable, apple-touch-icon)
│   ├── fonts/                        # Self-hosted WOFF2 subsets (Fredoka, Nunito, Scheherazade New)
│   └── favicon.svg                   # Sun + Crescent brand mark
├── scripts/
│   ├── preview_local.sh              # One-command local preview at /alMathurat-tracker/
│   ├── verify_aesthetics_tokens.sh   # Automated check against banned fonts & contrast tokens
│   └── benchmark_resources.sh        # Captures /usr/bin/time -v RSS & bundle size for i5-8350U
├── src/
│   ├── main.tsx                      # App bootstrap + PWA SW registration + theme hydration
│   ├── App.tsx                       # Root shell, Hash-view router (Tracker | Calendar | Guide)
│   ├── types/
│   │   └── mathurat.ts               # All canonical TypeScript interfaces (Section 5.6)
│   ├── data/
│   │   ├── alMathurat.v1.json        # Canonical 41-item dataset (Sughra subset + Kubra full)
│   │   ├── badges.v1.json            # Kids milestone badge definitions
│   │   ├── datasetLoader.ts          # Mode filter (Sughra/Kubra) + Slot phrase resolver
│   │   └── __tests__/
│   │       └── datasetIntegrity.test.ts
│   ├── engine/
│   │   ├── recitationEngine.ts       # Pure reducer: tap, undo, reset, mode switch, auto-advance
│   │   ├── streakEngine.ts           # Daily boundary (04:30/00:00), Subuh+Asar streak & badges
│   │   └── __tests__/
│   │       ├── recitationEngine.test.ts
│   │       └── streakEngine.test.ts
│   ├── storage/
│   │   ├── db.ts                     # IndexedDB `alMathuratTrackerDB` v1 via `idb`
│   │   ├── repository.ts             # Session, Streak, Preferences CRUD + localStorage mirror
│   │   ├── backupService.ts          # ExportPayloadV1 JSON serializer & strict validator
│   │   └── __tests__/
│   │       └── persistence.test.ts
│   ├── services/
│   │   ├── soundFx.ts                # Web Audio API gentle chime synthesizer
│   │   └── wakeLock.ts               # Screen Wake Lock API wrapper with visibility re-acquire
│   ├── context/
│   │   └── TrackerContext.tsx        # React 19 state provider binding Engine + Repository
│   ├── components/
│   │   ├── Header/
│   │   │   ├── TopBar.tsx            # Brand logo, Subuh/Asar slot switcher, Sughra/Kubra toggle
│   │   │   └── DailyStatusPills.tsx  # Today's Subuh Star + Asar Crescent completion pills
│   │   ├── Recitation/
│   │   │   ├── RecitationStage.tsx   # Main reading stage + keyboard shortcuts
│   │   │   ├── RecitationCard.tsx    # Arabic Uthmani, Rumi, Malay, English + badge count
│   │   │   ├── TactileCounter.tsx    # Large 3D circular tap button + SVG progress ring + Undo
│   │   │   └── WiridDrawer.tsx       # Collapsible / Desktop-sidebar item checklist
│   │   ├── Progress/
│   │   │   ├── IstiqamahCalendar.tsx # 30-day Subuh/Asar star heatmap
│   │   │   ├── BadgeGallery.tsx      # Kids earned & locked badges
│   │   │   └── CelebrationModal.tsx  # Session complete celebration + star award
│   │   ├── Settings/
│   │   │   ├── PreferencesModal.tsx  # Text layer toggles, font size, sound, wake lock, backup
│   │   │   └── GuideModal.tsx        # Child-friendly Sughra vs Kubra guide
│   │   └── Layout/
│   │       ├── AtmosphericBg.tsx     # Dawn/Dusk SVG geometric star + sun/crescent sky
│   │       └── BrandFooter.tsx       # NurMathurat Ceria story, useful links, social placeholders
│   └── styles/
│       ├── tokens.css                # Subuh & Asar CSS custom properties
│       ├── motion.css                # Staggered reveals, tactile spring, reduced-motion
│       └── global.css                # Reset, RTL typography rules, responsive grid
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts                    # base: '/alMathurat-tracker/', Vite PWA, chunking caps
```

### 5.3 Component Hierarchy Diagram

```mermaid
flowchart TD
    App["App Root (TrackerProvider)"] --> Bg["AtmosphericBg (Subuh Sun / Asar Crescent)"]
    App --> TopBar["TopBar (Brand + Slot Switcher + Mode Toggle)"]
    App --> Main["Main Viewport"]
    App --> Footer["BrandFooter (Story + Useful Links + Social Placeholders)"]

    TopBar --> Pills["DailyStatusPills (Subuh Star + Asar Crescent)"]

    Main --> Drawer["WiridDrawer (Sidebar on Desktop / Sheet on Mobile)"]
    Main --> Stage["RecitationStage (Active Item + Keyboard Controller)"]
    Main --> ProgressView["Istiqamah View (Calendar + BadgeGallery)"]

    Stage --> Card["RecitationCard (Uthmani RTL + Rumi + Malay + English)"]
    Stage --> Counter["TactileCounter (3D Tap Ring + Undo + Safe Reset)"]
    Stage --> Celebrate["CelebrationModal (Confetti + Badge Unlock)"]

    App --> Prefs["PreferencesModal (Font Scale + Sound + WakeLock + JSON Backup)"]
    App --> Guide["GuideModal (Sughra vs Kubra Kids Guide)"]
```

### 5.4 Data Flow & State Machine Diagrams

#### Tap-to-Persist Sequence Diagram
```mermaid
sequenceDiagram
    actor Kid as Young Reader
    participant UI as TactileCounter
    participant Eng as RecitationEngine
    participant FX as SoundFX / Haptics
    participant Repo as StorageRepository
    participant IDB as IndexedDB (alMathuratTrackerDB)

    Kid->>UI: Tap Counter (or press Space)
    UI->>Eng: dispatch(TAP_ITEM, itemId, timestamp)
    Eng->>Eng: Debounce check (>= 80ms) & increment count
    Eng-->>UI: Updated SessionState (optimistic < 16ms)
    UI->>FX: playTapChime() / vibrate(15ms)
    UI->>Repo: saveSession(session)
    Repo->>IDB: put("sessions", session)
    alt count === targetCount
        Eng-->>UI: Mark item completed + trigger starPop
        UI->>FX: playItemCompleteChord()
        alt All items in active mode completed
            Eng->>Repo: updateDailyStreak(dateKey, slot)
            Repo->>IDB: put("streaks", dailyRecord)
            UI->>UI: Open CelebrationModal
        else Auto-advance enabled
            UI->>Eng: After 650ms -> dispatch(NEXT_INCOMPLETE)
        end
    end
```

#### Session & Item Completion State Machine
```mermaid
stateDiagram-v2
    [*] --> Idle: Load DateKey + Slot (Subuh/Asar) + Mode (Sughra/Kubra)
    Idle --> InProgress: First Tap on any Item
    InProgress --> ItemCompleted: item.count == item.targetCount
    ItemCompleted --> InProgress: Undo (-1) OR Advance to Next Item
    ItemCompleted --> SessionCompleted: All active-mode items completed
    SessionCompleted --> InProgress: Switch Sughra -> Kubra (adds remaining Kubra items)
    SessionCompleted --> Idle: Reset Session (2-step confirmed)
    InProgress --> Idle: Reset Session (2-step confirmed)
    SessionCompleted --> [*]: Daily Streak & Badge Persisted
```

### 5.5 Internal API Contracts & Service Boundaries

1. **Recitation Engine API (`src/engine/recitationEngine.ts`)** — Pure, side-effect-free functions:
   - `createEmptySession(dateKey: string, slot: PrayerSlot, mode: ReadingMode): RecitationSession`
   - `reduceSession(state: RecitationSession, action: RecitationAction, items: RecitationItem[]): RecitationSession`
   - `computeSessionStats(session: RecitationSession, items: RecitationItem[]): { completedItems: number; totalItems: number; totalTapsDone: number; totalTapsTarget: number; percent: number }`
2. **Storage Repository API (`src/storage/repository.ts`)** — Async IndexedDB boundary:
   - `getSession(dateKey: string, slot: PrayerSlot): Promise<RecitationSession | null>`
   - `saveSession(session: RecitationSession): Promise<void>`
   - `getStreakRange(startDateKey: string, endDateKey: string): Promise<DailyStreakRecord[]>`
   - `saveDailyStreak(record: DailyStreakRecord): Promise<void>`
   - `getPreferences(): UserPreferences` (sync read from `localStorage` hot-cache, async synced to IDB)
   - `savePreferences(prefs: UserPreferences): Promise<void>`
3. **Backup Export/Import Contract (`src/storage/backupService.ts`)**:
   - `exportAllData(): Promise<ExportPayloadV1>`
   - `validateImportPayload(raw: unknown): { ok: true; payload: ExportPayloadV1 } | { ok: false; error: string }`
   - `importAllData(payload: ExportPayloadV1, strategy: 'merge' | 'replace'): Promise<ImportSummary>`
4. **Browser Hardware Services (`src/services/`)**:
   - `SoundFXService`: `playTap(step: number, target: number): void`, `playItemDone(): void`, `playSessionDone(): void`
   - `WakeLockService`: `acquire(): Promise<boolean>`, `release(): Promise<void>`

### 5.6 Complete TypeScript Interfaces (`src/types/mathurat.ts`)

```typescript
export type ReadingMode = 'sughra' | 'kubra';
export type PrayerSlot = 'subuh' | 'asar';
export type ArabicFontScale = 'sm' | 'md' | 'lg' | 'xl';

export interface SlotLocalizedText {
  arabicUthmani: string;
  rumi: string;
  malayChildFriendly: string;
  englishChildFriendly: string;
}

export interface RecitationItem {
  id: string;                        // e.g., "alm-18-pujian-mulk"
  order: number;                     // Canonical JAKIM sequence (0..40)
  jakimRefPage?: number;             // Structural reference page in Al-Mathurat-JAKIM.pdf
  titleMalay: string;
  titleEnglish: string;
  sourceRef: string;                 // e.g., "Al-Baqarah: 255-257" or "HR. Muslim"
  category: 'quran' | 'zikir' | 'doa' | 'selawat';
  modes: ReadingMode[];              // ['sughra', 'kubra'] or ['kubra']
  targetCount: number;               // 1, 3, 7, 10, or 100
  jakimPrintedCount?: number;        // Printed count in Al-Mathurat-JAKIM.pdf (when different)
  standardRecitationCount?: number;  // Traditional Al-Mathurat recitation count
  hasSlotVariant: boolean;           // true if Asbahna/Amsaina switches
  content: SlotLocalizedText;        // Default (or Subuh/Pagi) text
  asarContent?: SlotLocalizedText;   // Present when hasSlotVariant === true
  virtueTipMalay?: string;           // Short kid-friendly encouragement note
}

export interface ItemProgress {
  itemId: string;
  count: number;
  targetCount: number;
  completedAt: string | null;        // ISO-8601 timestamp
}

export interface RecitationSession {
  id: string;                        // Composite key: `${dateKey}:${slot}`
  schemaVersion: 1;
  dateKey: string;                   // "YYYY-MM-DD" adjusted by dayResetHour
  slot: PrayerSlot;
  activeMode: ReadingMode;
  activeItemId: string;
  items: Record<string, ItemProgress>; // Keyed by RecitationItem.id (survives mode switches!)
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface DailyStreakRecord {
  dateKey: string;                   // Primary key "YYYY-MM-DD"
  subuhCompleted: boolean;
  subuhMode: ReadingMode | null;
  asarCompleted: boolean;
  asarMode: ReadingMode | null;
  totalTaps: number;
  updatedAt: string;
}

export interface BadgeRecord {
  badgeId: string;                   // e.g., "first-subuh", "streak-7", "kubra-hero"
  unlockedAt: string;
}

export interface UserPreferences {
  schemaVersion: 1;
  defaultMode: ReadingMode;
  showRumi: boolean;
  showMalay: boolean;
  showEnglish: boolean;
  arabicFontScale: ArabicFontScale;
  autoAdvance: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  wakeLockEnabled: boolean;
  tapDebounceMs: number;             // Default 80ms
  dayBoundaryMode: 'fajr_0430' | 'midnight_0000';
}

export interface ExportPayloadV1 {
  app: 'nurmathurat-ceria';
  schemaVersion: 1;
  exportedAt: string;
  preferences: UserPreferences;
  sessions: RecitationSession[];
  streaks: DailyStreakRecord[];
  badges: BadgeRecord[];
}
```

### 5.7 Client-Side Database Schema (`alMathuratTrackerDB` v1)

- **IndexedDB Database Name**: `alMathuratTrackerDB` (Version `1`)
- **Object Stores**:
  1. `sessions` — `keyPath: "id"` (`"${dateKey}:${slot}"`)
     - Index `by-date`: `keyPath: "dateKey"`
     - Index `by-updated`: `keyPath: "updatedAt"`
  2. `streaks` — `keyPath: "dateKey"` (`"YYYY-MM-DD"`)
  3. `badges` — `keyPath: "badgeId"`
  4. `meta` — `keyPath: "key"` (stores `preferences` backup & `lastMigration`)
- **`localStorage` Hot-Cache Keys** (sync read before React first paint to prevent theme flash):
  - `nmc:v1:prefs` → serialized `UserPreferences`
  - `nmc:v1:lastSlot` → `'subuh' | 'asar'`
- **Quota & Retention**: Typical 1-year usage is `< 350 KB` JSON (well under browser 50+ MiB IDB limits). Prune granular `sessions` older than 365 days on startup while preserving `streaks` and `badges` indefinitely.

### 5.8 Laptop Resource Optimization & Anti-OOM Engineering Blueprint (i5-8350U, 5.8 GiB RAM, 3.0 GiB Swap)

1. **Mandatory Environment Caps (`package.json` scripts)**:
   - `NODE_OPTIONS="--max-old-space-size=1536"` (caps V8 heap at 1.5 GiB, leaving > 4 GiB for OS + browser)
   - `UV_THREADPOOL_SIZE=4` (matches 4 physical cores, avoids 8-thread contention)
   - `VITEST_MAX_THREADS=2` / `vitest run --maxWorkers=2 --pool=forks`
2. **Vite / Rollup Low-Memory Configuration (`vite.config.ts`)**:
   - `build.sourcemap: false` in production builds (saves ~300 MiB peak RSS).
   - `build.minify: 'esbuild'` (faster and ~4x lower RAM than Terser).
   - `build.rollupOptions.maxParallelFileOps: 4`.
   - `server.watch.ignored: ['**/.loop/**', '**/docs/**']` (prevents inotify watcher bloat).
3. **Zero Heavy Daemons Policy**:
   - Never run Docker, Playwright multi-browser pools, or multiple concurrent `vite` processes.
   - Always run `scripts/benchmark_resources.sh` after dependency additions to verify peak RSS `< 1.2 GiB`.

---

## Section 6: Pillar 4 — Exhaustive Step-by-Step Implementation Task List

### Milestone M0: Repository Scaffold & Hardware Guardrails
- **T-001**: Initialize Vite 6 + React 19 + TypeScript 5 project files (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`) with `base: '/alMathurat-tracker/'` and anti-OOM env scripts.
  - *Verify*: `NODE_OPTIONS="--max-old-space-size=1536" npm install && npx tsc --noEmit`
  - *Accept*: Clean install, zero TS errors, `vite.config.ts` sets `base: '/alMathurat-tracker/'`.
- **T-002**: Create `scripts/benchmark_resources.sh` and `scripts/preview_local.sh` (serving `dist/` under `/alMathurat-tracker/`).
  - *Verify*: `bash scripts/benchmark_resources.sh`
  - *Accept*: Prints peak RSS (MiB), swap delta, and build duration to `.loop/out/build_rss.log`.
- **T-003**: Configure ESLint + Vitest (`vitest.config.ts`) with `happy-dom` and `--maxWorkers=2`.
  - *Verify*: `npm run test:run`
  - *Accept*: Vitest boots and exits 0 in `< 5 s` with `< 500 MiB` RSS.
- **T-004**: Create `src/types/mathurat.ts` with all canonical interfaces from Section 5.6.
  - *Verify*: `npx tsc --noEmit`
  - *Accept*: Zero TS errors under `"strict": true`.

### Milestone M1: Canonical Al-Mathurat Dataset & JAKIM Copyright Compliance
- **T-005**: Create `docs/DATA_PROVENANCE.md` documenting the JAKIM PDF copyright restriction (`p. 2`), open-licensed Tanzil Uthmani Arabic attribution (`CC-BY`), and original translation authorship policy.
  - *Verify*: `test -s docs/DATA_PROVENANCE.md`
  - *Accept*: Explicit citation of JAKIM p. 2 and zero copied copyrighted prose.
- **T-006**: Author `src/data/alMathurat.v1.json` containing all 41 canonical items (Ta'awwuz + 38 JAKIM TOC sections with Al-Baqarah split into 3 passages) with Uthmani Arabic, Rumi, child-friendly Malay, English, `targetCount`, `modes`, and `asarContent` for all `Asbahna`/`Amsaina` items.
  - *Verify*: `node -e "const d=require('./src/data/alMathurat.v1.json'); console.log(d.length)"`
  - *Accept*: Valid JSON with all 25 Sughra items and all 41 Kubra items.
- **T-007**: Create `src/data/datasetLoader.ts` (`getItemsForMode`, `resolveItemContent(item, slot)`) and `src/data/badges.v1.json`.
  - *Verify*: `npx vitest run src/data/__tests__/datasetIntegrity.test.ts`
  - *Accept*: 100% pass on item order, Sughra/Kubra counts, and Pagi/Petang phrasing switch tests.

### Milestone M2: Proofs of Concept (PoCs 1–5 Verification Gate)
- **T-008**: Implement PoC-1 (`src/engine/recitationEngine.ts` + `recitationEngine.test.ts`) covering tap, debounce, clamp, undo, safe reset, and auto-advance.
  - *Verify*: `npx vitest run src/engine/__tests__/recitationEngine.test.ts`
  - *Accept*: 100% branch coverage on counter reducer.
- **T-009**: Implement PoC-2 (mode-switch preservation tests in `recitationEngine.test.ts` + `datasetIntegrity.test.ts`).
  - *Verify*: `npx vitest run src/data/__tests__/datasetIntegrity.test.ts src/engine/__tests__/recitationEngine.test.ts`
  - *Accept*: `sughra -> kubra -> sughra` preserves all shared item counts; `subuh <-> asar` keeps sessions isolated.
- **T-010**: Implement PoC-3 (`src/storage/db.ts`, `repository.ts`, `backupService.ts`, `persistence.test.ts`) using `idb` + `fake-indexeddb` in Vitest.
  - *Verify*: `npx vitest run src/storage/__tests__/persistence.test.ts`
  - *Accept*: Reload restore + Export/Import round-trip + malformed JSON rejection all pass.
- **T-011**: Implement PoC-4 (`src/styles/tokens.css`, `motion.css`, `global.css`, `scripts/verify_aesthetics_tokens.sh`) with self-hosted `Fredoka`, `Nunito`, and `Scheherazade New` WOFF2 fonts.
  - *Verify*: `bash scripts/verify_aesthetics_tokens.sh`
  - *Accept*: Zero banned fonts, valid Subuh/Asar token pairs, `prefers-reduced-motion` rule present.
- **T-012**: Run PoC-5 hardware benchmark (`scripts/benchmark_resources.sh`) and record baseline RSS/build metrics in `.loop/out/poc5_build_rss.log`.
  - *Verify*: `bash scripts/benchmark_resources.sh`
  - *Accept*: Peak build RSS `< 1,200 MiB`, build time `< 15 s`.

### Milestone M3: Core Engine, Streak Logic & Context Binding
- **T-013**: Implement `src/engine/streakEngine.ts` (day boundary `04:30` vs `00:00`, current/best streak calculation, full-day Subuh+Asar streak, badge unlock evaluator).
  - *Verify*: `npx vitest run src/engine/__tests__/streakEngine.test.ts`
  - *Accept*: Handles midnight crossing, missed days, partial days, and badge unlock idempotency.
- **T-014**: Implement `src/services/soundFx.ts` (Web Audio API gentle chime synthesizer) and `src/services/wakeLock.ts` (Screen Wake Lock with `visibilitychange` re-acquire).
  - *Verify*: `npx vitest run src/services/__tests__/`
  - *Accept*: Gracefully no-ops in browsers lacking AudioContext or WakeLock API.
- **T-015**: Implement `src/context/TrackerContext.tsx` binding `RecitationEngine`, `StreakEngine`, `StorageRepository`, `SoundFX`, and `WakeLock`.
  - *Verify*: `npx tsc --noEmit`
  - *Accept*: Optimistic UI updates with async IDB persistence and zero React strict-mode double-write bugs.

### Milestone M4: Kids-Attractive UI & Dawn/Dusk Recitation Experience
- **T-016**: Build `src/components/Layout/AtmosphericBg.tsx` (layered inline SVG Islamic star pattern + Subuh sunrise sun/clouds vs Asar crescent/stars).
  - *Verify*: `npm run build`
  - *Accept*: Switches smoothly on `data-slot="subuh"` vs `data-slot="asar"`.
- **T-017**: Build `src/components/Header/TopBar.tsx` and `DailyStatusPills.tsx` (Brand mark, Subuh/Asar pill toggle, Sughra/Kubra toggle, today's Subuh Star & Asar Crescent status).
  - *Verify*: Component test in `src/components/__tests__/TopBar.test.tsx`
  - *Accept*: Touch targets `>= 48x48 px`, ARIA pressed states accurate.
- **T-018**: Build `src/components/Recitation/RecitationCard.tsx` (Uthmani Arabic `dir="rtl"`, Rumi, child-friendly Malay, English, source citation, and virtue tip).
  - *Verify*: Component test in `src/components/__tests__/RecitationCard.test.tsx`
  - *Accept*: Respects text-layer visibility toggles and Arabic font scale presets.
- **T-019**: Build `src/components/Recitation/TactileCounter.tsx` (136px 3D circular tap button, animated SVG progress ring, `count/target` display, Undo `-1`, 2-step safe Reset, and Next/Prev navigation).
  - *Verify*: Component test in `src/components/__tests__/TactileCounter.test.tsx`
  - *Accept*: Keyboard `Space`/`Enter` + touch tap increment accurately; Undo decrements safely.
- **T-020**: Build `src/components/Recitation/WiridDrawer.tsx` (desktop sidebar / mobile slide-over sheet listing all items in active mode with completion checkmarks & quick jump).
  - *Verify*: Component test in `src/components/__tests__/WiridDrawer.test.tsx`
  - *Accept*: Reflects live counts (e.g., `2/3`) and switches active item cleanly.
- **T-021**: Build `src/components/Recitation/RecitationStage.tsx` integrating `RecitationCard`, `TactileCounter`, `WiridDrawer`, and global keyboard listener.
  - *Verify*: `npx vitest run src/components/__tests__/`
  - *Accept*: End-to-end Sughra session can be tapped to completion in test.

### Milestone M5: Istiqamah Streaks, Kids Rewards, Settings & Brand Identity
- **T-022**: Build `src/components/Progress/IstiqamahCalendar.tsx` (30-day grid showing empty, half-day, and full-day golden star tiles).
  - *Verify*: Component test rendering 30 days with mixed Subuh/Asar states.
  - *Accept*: Accessible day labels and clear legend.
- **T-023**: Build `src/components/Progress/BadgeGallery.tsx` and `CelebrationModal.tsx` (confetti burst, session summary, newly unlocked badge showcase).
  - *Verify*: Component test triggering full session completion.
  - *Accept*: Modal traps focus and closes cleanly on Escape/button click.
- **T-024**: Build `src/components/Settings/PreferencesModal.tsx` (text toggles, Arabic size `S/M/L/XL`, auto-advance, chime/haptics, wake lock, day boundary, JSON Export/Import UI).
  - *Verify*: Integration test verifying Export download payload and Import restore.
  - *Accept*: Invalid JSON displays clear error; valid JSON restores state.
- **T-025**: Build `src/components/Settings/GuideModal.tsx` (child-friendly explanation of Al-Mathurat Subuh/Asar & Sughra/Kubra) and `src/components/Layout/BrandFooter.tsx` (**NurMathurat Ceria** story, useful links, social placeholders, open-license attribution).
  - *Verify*: `npm run build`
  - *Accept*: All links valid, zero tracking scripts, clear JAKIM non-affiliation/copyright notice.

### Milestone M6: Offline PWA & Local Preview Kit
- **T-026**: Configure `vite-plugin-pwa` in `vite.config.ts` with `manifest` (name: `NurMathurat Ceria — Al-Mathurat Tracker`, `short_name: 'NurMathurat'`, `start_url: '/alMathurat-tracker/'`, `scope: '/alMathurat-tracker/'`, `display: 'standalone'`, icons) and Workbox precaching.
  - *Verify*: `npm run build && ls -la dist/sw.js dist/manifest.webmanifest`
  - *Accept*: Valid manifest and generated Service Worker precaching JS/CSS/fonts/JSON.
- **T-027**: Finalize `scripts/preview_local.sh` so anyone can run `npm run preview:local` and test the exact GitHub Pages subpath (`http://localhost:4173/alMathurat-tracker/`) offline.
  - *Verify*: `bash scripts/preview_local.sh --smoke` (starts server, curls `/alMathurat-tracker/`, checks HTTP 200, exits cleanly).
  - *Accept*: HTTP 200 with valid HTML and zero broken asset paths.

### Milestone M7: Automated Verification & Resource Benchmarking
- **T-028**: Run full automated test suite (`Vitest` unit + component + storage + dataset integrity) and TypeScript strict check.
  - *Verify*: `NODE_OPTIONS="--max-old-space-size=1536" npm run verify:all`
  - *Accept*: 100% tests pass, 0 TS errors, 0 ESLint errors.
- **T-029**: Run final i5-8350U resource benchmark (`scripts/benchmark_resources.sh`) and bundle size check (`gzip -c dist/assets/*.js dist/assets/*.css | wc -c`).
  - *Verify*: `bash scripts/benchmark_resources.sh`
  - *Accept*: Peak build RSS `< 1,200 MiB`, build `< 15 s`, gzipped JS+CSS `< 150 KB`.

### Milestone M8: GitHub Pages CI/CD Launch & Systemic Feedback Loop
- **T-030**: Create `.github/workflows/deploy-pages.yml` using `actions/checkout@v4`, `actions/setup-node@v4`, `npm ci`, `npm run verify:all`, `npm run build`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`.
  - *Verify*: Validate workflow YAML syntax (`python3 -c "import yaml; yaml.safe_load(open('.github/workflows/deploy-pages.yml'))"`).
  - *Accept*: Valid GitHub Actions workflow targeting `github-pages` environment.
- **T-031**: Create `.github/ISSUE_TEMPLATE/bug_report.md` and `.github/ISSUE_TEMPLATE/translation_review.md` for Phase 4 Systemic Feedback.
  - *Verify*: `ls -la .github/ISSUE_TEMPLATE/`
  - *Accept*: Both templates present and linked from `BrandFooter.tsx`.
- **T-032**: Push to `main`, verify live deployment at `https://abdulaizat.github.io/alMathurat-tracker`, and record Phase 3→4 launch evidence in `.loop/ledger/TASKLIST.md`.
  - *Verify*: `curl -sI https://abdulaizat.github.io/alMathurat-tracker/ | head -n 5`
  - *Accept*: HTTP 200 live on GitHub Pages with working offline PWA and Subuh/Asar counter.

---

## Section 7: Verification Matrix, Risk Register & Systemic Feedback Loop

### 7.1 End-to-End Traceability Matrix

| User Intent / Goal | Requirements | Architecture Component | Tasks | Verification Command / Gate |
| :--- | :--- | :--- | :--- | :--- |
| Track Al-Mathurat after Subuh & Asar only | FR-001, FR-005, FR-015 | `TopBar`, `datasetLoader`, `tokens.css` | T-007, T-009, T-017 | `vitest run datasetIntegrity.test.ts` |
| Support Al-Sughra (Short) & Al-Kubra (Long) | FR-002, FR-003, FR-004 | `alMathurat.v1.json`, `recitationEngine` | T-006, T-008, T-009 | `vitest run recitationEngine.test.ts` |
| Tactile recitation counter & *istiqamah* | FR-006..FR-010, FR-016..FR-018 | `TactileCounter`, `streakEngine`, `IstiqamahCalendar` | T-008, T-013, T-019, T-022 | `vitest run streakEngine.test.ts TactileCounter.test.tsx` |
| Kids-attractive distinctive UI (no clichés) | FR-011, FR-012, NFR-003..NFR-006 | `tokens.css`, `motion.css`, `AtmosphericBg` | T-011, T-016, T-018 | `bash scripts/verify_aesthetics_tokens.sh` |
| Offline-first local storage & JSON backup | FR-021..FR-023, NFR-002, NFR-007, NFR-010 | `db.ts`, `repository.ts`, `backupService.ts`, PWA | T-010, T-024, T-026 | `vitest run persistence.test.ts` |
| JAKIM copyright & child privacy compliance | NFR-007, NFR-008 | `DATA_PROVENANCE.md`, `alMathurat.v1.json` | T-005, T-006, T-025 | Manual provenance audit + zero-PII check |
| Low-RAM i5-8350U laptop safety (5.8 GiB) | NFR-012..NFR-015 | `vite.config.ts`, `benchmark_resources.sh` | T-001, T-002, T-012, T-029 | `bash scripts/benchmark_resources.sh` (< 1.2 GiB RSS) |
| Deploy to GitHub Pages + Local Preview | FR-026, NFR-009 | `deploy-pages.yml`, `preview_local.sh` | T-027, T-030, T-032 | `preview_local.sh --smoke` + live HTTP 200 |

### 7.2 Risk Register & Mitigations

| Risk ID | Risk Description | Likelihood | Impact | Concrete Mitigation |
| :--- | :--- | :---: | :---: | :--- |
| **RSK-01** | **OOM / Swap Thrashing on i5-8350U (5.8 GiB RAM)** during build or test runs | Medium | High | Enforce `NODE_OPTIONS="--max-old-space-size=1536"`, `UV_THREADPOOL_SIZE=4`, `vitest --maxWorkers=2`, esbuild minify, no sourcemaps, zero Docker/headless browser daemons. |
| **RSK-02** | **JAKIM Copyright Infringement** (`Al-Mathurat-JAKIM.pdf`, p. 2) | Low | Critical | Use JAKIM PDF strictly for canonical item order & counts; source Quranic Arabic from open-licensed Tanzil Uthmani (`CC-BY`) and author original child-friendly Malay/English translations. |
| **RSK-03** | **Arabic Diacritic (*Harakat*) Clipping** on narrow mobile screens (`360px`) | Medium | Medium | Self-host `Scheherazade New` WOFF2, enforce `line-height: 2.2`, `padding-block: 0.5rem`, and `overflow: visible` on Arabic text blocks. |
| **RSK-04** | **GitHub Pages Subpath 404** on page reload (`/alMathurat-tracker/...`) | Medium | High | Configure `vite.config.ts` `base: '/alMathurat-tracker/'` and use Hash-based view routing (`#/`, `#/calendar`, `#/guide`) so browser refreshes always hit `index.html`. |
| **RSK-05** | **Kids Accidental Reset or Double-Tap Overcounting** | High | Medium | Require 2-step confirmation for Reset, provide instant 1-tap Undo (`-1`), and enable `80 ms` tap debounce by default. |
| **RSK-06** | **Subuh vs Midnight Day Boundary Confusion** (reciting Asar late at 00:15 AM) | Medium | Low | Default `dayBoundaryMode: 'fajr_0430'` (day rolls over at 04:30 AM local time) with user option to switch to `midnight_0000`. |
| **RSK-07** | **Private Browsing / Safari ITP Blocking IndexedDB** | Low | Medium | Catch IDB open errors in `repository.ts` and gracefully degrade to `localStorage` with a non-intrusive banner recommending JSON Export. |

### 7.3 Phase 4 Systemic Feedback Loop Protocol
1. **Zero-Telemetry Feedback Capture**: Every deployed build includes a footer link to `.github/ISSUE_TEMPLATE/bug_report.md` and `translation_review.md`, plus a "Salin Info Diagnostik" button copying only `{ appVersion, mode, slot, viewport, storageEngine }` (strictly zero PII).
2. **Monthly Triage Cycle**: Community feedback (e.g., requests for sibling profile switcher, audio recitation playback, or Malay/Arabic typo fixes) is logged as new hypotheses in `.loop/INTENT.md`, evaluated through the Einstein 9-Phase workflow, and scheduled into `v1.1+` milestones without violating the strict single-domain Al-Mathurat Subuh/Asar scope.
