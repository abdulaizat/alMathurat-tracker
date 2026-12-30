# Specification: Al-Mathurat Daily Tracker Plan v2 (Dual Translation Language Mode)

- **Spec ID**: `SPEC-ALM-20261230-V2`
- **Target Artifact**: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_plan_v2.md`
- **Baseline Artifact (Read-Only)**: `/home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_plan_v1.md`
- **Methodology**: Einstein 9-Phase Scientific Workflow + Quote-Backed Research Discipline + 4-Phase R&D-to-Market Workflow

---

## 1. SCOPE-IN / SCOPE-OUT (Traced to Verbatim `.loop/INTENT.md`)

> Verbatim `.loop/INTENT.md`:
> `"revise this plan /home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_plan_v1.md to make dual translation language mode: arabic with Bahasa Malaysia translation mode (default) and Arabic with English translation mode. the revised plan will become /home/aizat/projects/alMathurat_tracker/docs/plan/alMathurat_tracker_plan_v2.md. use agy cli agent role escalation loop until pass. use einstein skill and research skill end to end"`

### SCOPE-IN
1. **Create `docs/plan/alMathurat_tracker_plan_v2.md`** (`Plan ID: PLAN-ALM-20261230-V2`, `Version: v2.0`, preserving all v1 structural pillars, JAKIM copyright compliance, 5.8 GiB RAM optimization, and GitHub Pages deployment) — traced to: `"revise this plan .../alMathurat_tracker_plan_v1.md ... the revised plan will become .../alMathurat_tracker_plan_v2.md"`.
2. **Introduce Dual Translation Language Mode end-to-end across all 7 sections**:
   - **Mode 1 (Default): Arabic + Bahasa Malaysia (`ar-ms` / UI locale `ms`)** — Uthmani Arabic primary + child-friendly Bahasa Malaysia translation + Bahasa Malaysia UI chrome, item titles, virtue tips (`virtueTipMalay`), brand tagline, footer links, guide modal, badges, error messages, and Pagi/Petang phrasing.
   - **Mode 2: Arabic + English (`ar-en` / UI locale `en`)** — Uthmani Arabic primary + child-friendly English translation + English UI chrome, item titles, virtue tips (`virtueTipEnglish`), brand tagline, footer links, guide modal, badges, error messages, and Morning/Evening phrasing.
   - **Invariants**: Uthmani Arabic (`dir="rtl" lang="ar"`) is ALWAYS displayed in both modes; Rumi transliteration remains an independent optional toggle (`showRumi`).
   - **Controls & Persistence**: One-tap language mode switcher (`BM | EN` segmented pill in `TopBar` + setting in `PreferencesModal`) with instant zero-reload switching, zero session progress loss, persisted in `UserPreferences.translationLanguageMode` + `localStorage` hot-cache (`nmc:v1:lang` / `nmc:v1:prefs`), plus backward-compatible migration from v1 `showMalay`/`showEnglish` preferences and `ExportPayloadV1` → `ExportPayloadV2`.
   - Traced to: `"to make dual translation language mode: arabic with Bahasa Malaysia translation mode (default) and Arabic with English translation mode"`.
3. **Propagate Dual Translation Language Mode consistently across all 7 sections**:
   - **Metadata & Brand**: `PLAN-ALM-20261230-V2`, `v2.0`, bilingual (`ar-ms` default + `ar-en`) tagline, brand story, useful links, and social/feedback labels.
   - **Section 1 (Einstein 9-Phase + Quote-Backed Research)**: Update all 9 Einstein phases (including Paradox, Break Dogma, Asymmetry #3 for language-mode drift vs progress preservation, Principle Theory P5, Postulates, Formalization, Validation, Sustain) and add Competing Language-Mode Hypotheses (`H-LANG-1`, `H-LANG-2`, `H-LANG-3`) with calibrated confidence and direct quote citations (marking missing quotes `[]` / `"No relevant quotes found."`).
   - **Section 2 (4-Phase R&D-to-Market)**: Update Research, Invention, Innovation, and Systemic Feedback phases to include Bahasa Malaysia & English child-friendly translation authoring, i18n dictionary validation, and bilingual issue reporting.
   - **Section 3 (PoCs)**: Update PoC-2/PoC-3/PoC-4 or add **PoC-6: Dual Translation Language Mode (`ar-ms` default ↔ `ar-en`), Synchronized UI Localization & v1→v2 Preference Migration** with deterministic Vitest verification command and pass/fail metrics.
   - **Section 4 (Requirements)**: Revise `FR-011` from independent `showMalay`/`showEnglish` booleans to Dual Translation Language Mode (`ar-ms` default, `ar-en` alternate, always-on Arabic + independent `showRumi`), add new FRs (`FR-027` One-Tap `BM | EN` Switcher, `FR-028` Synchronized Bilingual UI Chrome & Virtue Tips, `FR-029` Backward-Compatible v1→v2 Preference & Export Migration), and add NFRs (`NFR-017` Screen-Reader `lang="ms"`/`lang="en"` + `lang="ar" dir="rtl"` Accessibility, `NFR-018` Lightweight `< 4 KB` gzipped static i18n dictionary budget). Update Table 4.2 notes to mention bilingual titles and virtue tips.
   - **Section 5 (Technical Architecture)**: Update Directory Tree (`src/i18n/strings.ts`, `src/i18n/i18n.ts`, `src/i18n/__tests__/i18n.test.ts`), Component Hierarchy (`TopBar` with `BM | EN` pill, `RecitationCard` with single active translation + virtue tip), Sequence/State diagrams (including `ar-ms <-> ar-en` zero-progress-loss transition), API contracts (`resolveItemContent(item, slot, lang)` & `t(key, lang)` & `migratePreferencesV1ToV2`), TypeScript interfaces (`TranslationLanguageMode = 'ar-ms' | 'ar-en'`, `UiLocale = 'ms' | 'en'`, `virtueTipEnglish?: string`, `UserPreferences` with `schemaVersion: 2` and `translationLanguageMode: TranslationLanguageMode` replacing active `showMalay`/`showEnglish`, plus `LegacyUserPreferencesV1` & `ExportPayloadV2` migration contract), and IDB/`localStorage` hot-cache (`nmc:v1:lang` + `nmc:v1:prefs`).
   - **Section 6 (Step-by-Step Task List)**: Update existing tasks (`T-004`, `T-006`, `T-007`, `T-010`, `T-017`, `T-018`, `T-024`, `T-025`, `T-028`) and add dedicated i18n/dual-translation tasks (e.g., `T-033` `src/i18n/strings.ts` parity tests, `T-034` PoC-6 verification, `T-035` v1→v2 migration tests) with concrete verify commands.
   - **Section 7 (Verification Matrix & Risk Register)**: Add Dual Translation Language Mode traceability row(s), add risks for mixed-language UI drift (`RSK-08`) and v1→v2 backup/preference migration (`RSK-09`), and update Systemic Feedback bilingual diagnostics/issue links.
   - Traced to: `"use einstein skill and research skill end to end"`.

### SCOPE-OUT
1. **Do NOT modify `docs/plan/alMathurat_tracker_plan_v1.md`** — v1 must remain byte-for-byte intact as the immutable baseline.
2. **Do NOT implement application source code in `src/`** — this task produces the revised architectural & implementation plan document (`v2.md`) only.
3. **Do NOT add unrelated features** (no prayer-time APIs, no Qibla, no third/fourth languages beyond Bahasa Malaysia and English, no backend/auth, no heavy i18n libraries like `i18next`/`react-intl`).
4. **Do NOT touch or commit unrelated untracked workspace files**.

---

## 2. STEPS

- **S1 (AC-1, AC-2)**: Create `docs/plan/alMathurat_tracker_plan_v2.md` with updated Document Control & Metadata (`PLAN-ALM-20261230-V2`, `v2.0`, explicit Dual Translation Language Mode summary) and bilingual Brand Concept (Bahasa Malaysia default + English equivalent for tagline, story, useful links, and feedback labels).
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`
- **S2 (AC-3, AC-9)**: Author Section 1 (Einstein 9-Phase Scientific Workflow & Quote-Backed Research Methodology) incorporating Dual Translation Language Mode across all 9 phases, preserving verified JAKIM PDF quotes and offline disclosures (`[]` / `"No relevant quotes found."`), and adding Competing Language-Mode Hypotheses (`H-LANG-1`, `H-LANG-2`, `H-LANG-3`) with calibrated confidence and quote citations.
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`
- **S3 (AC-3, AC-9)**: Author Section 2 (4-Phase R&D-to-Market Workflow) with balanced Mermaid diagram and updated Phases 1–4 covering Bahasa Malaysia + English child-friendly translation provenance, i18n parity testing, JAKIM copyright compliance, and bilingual Systemic Feedback.
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`
- **S4 (AC-4)**: Author Section 3 (Pillar 1 — PoCs 1–5 updated + **PoC-6** dedicated to Dual Translation Language Mode `ar-ms` default ↔ `ar-en`, synchronized UI localization, zero-reload/zero-progress-loss switching, and v1→v2 preference migration).
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`
- **S5 (AC-4, AC-5)**: Author Section 4 (Pillar 2 — Requirements): revise `FR-011`, add `FR-027`..`FR-029`, add `NFR-017`..`NFR-018`, preserve Table 4.2 (all 41 items, noting bilingual titles & virtue tips), and preserve Section 4.4 Kids-Attractive Aesthetics (`tokens.css`, typography, motion, responsive breakpoints).
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`
- **S6 (AC-5, AC-6, AC-8)**: Author Section 5 (Pillar 3 — Technical Architecture): update stack note (zero-dependency typed `src/i18n/strings.ts` instead of heavy i18n libs), Directory Tree, Component Hierarchy Mermaid diagram, Sequence & State Machine Mermaid diagrams (including language-mode state transitions `ar-ms <-> ar-en`), API Contracts (`resolveItemContent(item, slot, lang)`, `t(key, lang)`, `migratePreferencesV1ToV2`), complete TypeScript Interfaces (`TranslationLanguageMode = 'ar-ms' | 'ar-en'`, `virtueTipMalay` + `virtueTipEnglish`, `UserPreferences` with `schemaVersion: 2` and `translationLanguageMode` replacing active `showMalay`/`showEnglish`, `LegacyUserPreferencesV1`, `ExportPayloadV2`), IDB/`localStorage` hot-cache (`nmc:v1:lang`, `nmc:v1:prefs`), and 5.8 GiB RAM anti-OOM blueprint.
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`
- **S7 (AC-7)**: Author Section 6 (Pillar 4 — Step-by-Step Task List M0..M8): update relevant tasks (`T-004`, `T-006`, `T-007`, `T-010`, `T-017`, `T-018`, `T-024`, `T-025`, `T-028`) and add i18n/dual-translation tasks (`T-033`..`T-035`) with deterministic verify commands and acceptance criteria.
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`
- **S8 (AC-7, AC-8, AC-10)**: Author Section 7 (Verification Matrix, Risk Register including `RSK-08` Mixed-Language UI Drift and `RSK-09` v1→v2 Preference/Backup Migration, and Systemic Feedback Loop Protocol) and verify v1 untouched + all Mermaid fences balanced + all automated checks pass.
  - *Files*: `docs/plan/alMathurat_tracker_plan_v2.md`

---

## 3. ACCEPTANCE CRITERIA

- AC-1: **File Creation & v1 Immutability** — `docs/plan/alMathurat_tracker_plan_v2.md` exists, is non-empty (`>= 900` lines), declares `PLAN-ALM-20261230-V2` and `v2.0`, and `docs/plan/alMathurat_tracker_plan_v1.md` has zero diff (`git diff -- docs/plan/alMathurat_tracker_plan_v1.md` is empty).
- AC-2: **Dual Translation Language Mode Semantics** — Plan v2 explicitly names **"Bahasa Malaysia"** verbatim and defines the two modes:
  1. Default: **Arabic + Bahasa Malaysia (`ar-ms`)**
  2. Alternate: **Arabic + English (`ar-en`)**
  with Uthmani Arabic always displayed in both modes and `showRumi` kept as an independent optional toggle.
- AC-3: **Einstein 9-Phase & Quote-Backed Research End-to-End** — Section 1 maps all 9 Einstein phases (1..9) including Dual Translation Language Mode, retains quote-backed JAKIM PDF citations and offline disclosure (`[]` / `"No relevant quotes found."`), and includes competing language-mode hypotheses (`H-LANG-1`, `H-LANG-2`, `H-LANG-3`) with calibrated confidence scores; Section 2 retains the 4-Phase R&D-to-Market workflow updated for bilingual translation mode.
- AC-4: **PoCs & Requirements Completeness** — Section 3 includes PoCs 1–5 plus **PoC-6** (Dual Translation Language Mode + v1→v2 migration) with deterministic verification commands; Section 4 revises `FR-011` and adds `FR-027`..`FR-029` and `NFR-017`..`NFR-018` (`lang="ms"`/`lang="en"` + `lang="ar" dir="rtl"`, `< 4 KB` gzipped i18n dictionary budget), while preserving all 41 canonical Table 4.2 items and Kids Aesthetics tokens.
- AC-5: **No Contradictory Active `showMalay`/`showEnglish` in `UserPreferences`** — In Section 5.6 `UserPreferences`, `translationLanguageMode: TranslationLanguageMode` (where `type TranslationLanguageMode = 'ar-ms' | 'ar-en'`) is the active language-mode field (`schemaVersion: 2`), and `showMalay`/`showEnglish` do NOT appear as active fields on `UserPreferences` (only referenced in `LegacyUserPreferencesV1` / migration rules).
- AC-6: **Full Schema, API & Bilingual Content Parity** — Section 5 defines `src/i18n/strings.ts`, `t(key, lang)`, `resolveItemContent(item, slot, lang)`, `migratePreferencesV1ToV2`, `virtueTipMalay?: string` AND `virtueTipEnglish?: string`, `nmc:v1:lang` (or `nmc:v1:prefs` v2), `ExportPayloadV2`, and `TopBar` one-tap `BM | EN` switcher + `PreferencesModal` control.
- AC-7: **Tasks, Traceability & Risk Register Consistency** — Section 6 updates M0..M8 tasks and adds dedicated Dual Translation Language Mode / i18n parity / v1→v2 migration tasks (`T-033`..`T-035`); Section 7 includes traceability rows for Dual Translation Language Mode and risk entries (`RSK-08` mixed-language UI drift, `RSK-09` v1→v2 migration).
- AC-8: **Hardware & Deployment Guardrails Preserved** — 5.8 GiB RAM / i5-8350U anti-OOM caps (`--max-old-space-size=1536`, `UV_THREADPOOL_SIZE=4`, `--maxWorkers=2`, `< 1.2 GiB` peak RSS), GitHub Pages `base: '/alMathurat-tracker/'`, and JAKIM copyright / COPPA / PDPA compliance are preserved intact.
- AC-9: **Structural & Markdown Integrity** — All 7 top-level sections (`## Section 1` .. `## Section 7`) exist in order, all fenced code blocks (including all `mermaid` diagrams) are balanced (even number of triple-backtick fences, zero unclosed blocks).
- AC-10: **State-Machine & Migration Formal Consistency** — Section 5 includes a formal state-machine / transition rule proving `ar-ms <-> ar-en` preserves `RecitationSession.items` counts (`0` progress loss) and documents deterministic v1→v2 migration mapping for all 4 combinations of `(showMalay, showEnglish)`.

---

## 4. TEST COMMANDS (Deterministic Verification for `agy-tester`)

Run all commands from `/home/aizat/projects/alMathurat_tracker`:

```bash
# TC-1: Verify v2 exists, is substantial, and v1 is completely untouched
test -s docs/plan/alMathurat_tracker_plan_v2.md && \
wc -l docs/plan/alMathurat_tracker_plan_v2.md && \
git diff --exit-code -- docs/plan/alMathurat_tracker_plan_v1.md
```

```bash
# TC-2: Comprehensive Python structural, semantic, schema, and Mermaid audit on v2
python3 - <<'PY'
import re, sys
from pathlib import Path

p = Path("docs/plan/alMathurat_tracker_plan_v2.md")
text = p.read_text(encoding="utf-8")
lines = text.splitlines()

errors = []

# 1. Metadata & Version
for token in [
    "PLAN-ALM-20261230-V2",
    "v2.0",
    "Bahasa Malaysia",
    "ar-ms",
    "ar-en",
    "TranslationLanguageMode",
    "virtueTipEnglish",
    "virtueTipMalay",
    "src/i18n/strings.ts",
    "resolveItemContent",
    "migratePreferencesV1ToV2",
    "ExportPayloadV2",
    "PoC-6",
    "FR-027",
    "FR-028",
    "FR-029",
    "NFR-017",
    "NFR-018",
    "H-LANG-1",
    "H-LANG-2",
    "H-LANG-3",
    "RSK-08",
    "RSK-09",
    "5.8 GiB RAM",
    "--max-old-space-size=1536",
    "alMathurat-tracker",
    "No relevant quotes found.",
]:
    if token not in text:
        errors.append(f"MISSING_TOKEN: {token}")

# 2. All 7 sections present in order
section_positions = []
for i in range(1, 8):
    m = re.search(rf"^## Section {i}:", text, re.MULTILINE)
    if not m:
        errors.append(f"MISSING_SECTION: Section {i}")
    else:
        section_positions.append(m.start())
if section_positions != sorted(section_positions):
    errors.append("SECTION_ORDER_INVALID")

# 3. Balanced code fences & at least 4 mermaid diagrams
fences = [ln for ln in lines if ln.strip().startswith("```")]
if len(fences) % 2 != 0:
    errors.append(f"UNBALANCED_CODE_FENCES: count={len(fences)}")
mermaid_blocks = re.findall(r"```mermaid\n(.*?)```", text, re.DOTALL)
if len(mermaid_blocks) < 4:
    errors.append(f"TOO_FEW_MERMAID_BLOCKS: {len(mermaid_blocks)}")

# 4. UserPreferences must use translationLanguageMode (schemaVersion: 2) and NOT active showMalay/showEnglish
m_prefs = re.search(r"export interface UserPreferences \{([^}]*)\}", text, re.DOTALL)
if not m_prefs:
    errors.append("MISSING_INTERFACE: UserPreferences")
else:
    body = m_prefs.group(1)
    if "translationLanguageMode" not in body:
        errors.append("USER_PREFS_MISSING_translationLanguageMode")
    if "schemaVersion: 2" not in body:
        errors.append("USER_PREFS_NOT_SCHEMA_V2")
    if "showMalay" in body or "showEnglish" in body:
        errors.append("USER_PREFS_STILL_HAS_LEGACY_showMalay_OR_showEnglish")
    if "showRumi" not in body:
        errors.append("USER_PREFS_MISSING_showRumi")

# 5. LegacyUserPreferencesV1 must exist for backward-compatible migration
if "LegacyUserPreferencesV1" not in text:
    errors.append("MISSING_INTERFACE: LegacyUserPreferencesV1")

# 6. All 9 Einstein phases present in Section 1 table
for phase_num in range(1, 10):
    if not re.search(rf"^\|\s*\*\*{phase_num}\*\*\s*\|", text, re.MULTILINE):
        errors.append(f"MISSING_EINSTEIN_PHASE: {phase_num}")

# 7. Table 4.2 still has all 41 items (alm-00-taawwuz .. alm-40-doa-rabitah)
item_ids = re.findall(r"`(alm-\d{2}-[a-z0-9-]+)`", text)
unique_ids = set(item_ids)
if len(unique_ids) < 41:
    errors.append(f"MISSING_CANONICAL_ITEMS: found {len(unique_ids)} < 41")

if errors:
    print("FAIL:", "\n".join(errors))
    sys.exit(1)
print(f"PASS: lines={len(lines)}, mermaid_blocks={len(mermaid_blocks)}, unique_items={len(unique_ids)}")
PY
```

```bash
# TC-3: Verify no unintended changes outside docs/plan/alMathurat_tracker_plan_v2.md (excluding .loop/)
git status --short -- docs/ src/
```

---

## 5. RISKS (Formal Consistency Checks)

1. **State-Machine Transition Invariant (`ar-ms <-> ar-en`)**:
   - *Risk*: Switching translation language mode mid-session could accidentally reset `RecitationSession.items` or reload the active card to item 0.
   - *Formal Rule*: `translationLanguageMode` lives exclusively in `UserPreferences` (orthogonal to `RecitationSession`). Switching `ar-ms <-> ar-en` MUST NOT mutate `RecitationSession.id`, `activeItemId`, `items[id].count`, or `completedAt`.
2. **v1 → v2 Preference & Export Migration Matrix**:
   - *Risk*: Existing users or `ExportPayloadV1` JSON backups have `{ schemaVersion: 1, showMalay: boolean, showEnglish: boolean }` without `translationLanguageMode`.
   - *Formal Rule*: `migratePreferencesV1ToV2(v1)` MUST deterministically map all 4 boolean states:
     - `(showMalay: true,  showEnglish: false)` → `'ar-ms'`
     - `(showMalay: false, showEnglish: true)`  → `'ar-en'`
     - `(showMalay: true,  showEnglish: true)`  → `'ar-ms'` (Bahasa Malaysia default)
     - `(showMalay: false, showEnglish: false)` → `'ar-ms'` (Bahasa Malaysia default)
     - And preserve `showRumi` verbatim.
3. **Mixed-Language UI Drift (`RSK-08`)**:
   - *Risk*: Hardcoded Bahasa Malaysia strings left in components (e.g., `"Senarai Wirid"`, `"Selesai"`, `"Salin Info Diagnostik"`, badge names, error alerts) would leak into `ar-en` mode.
   - *Formal Rule*: Zero hardcoded user-visible copy in TSX components; all UI strings live in `src/i18n/strings.ts` with a strict TypeScript `Record<UiLocale, TranslationStrings>` key-parity check verified by `src/i18n/__tests__/i18n.test.ts`.
4. **Screen-Reader `lang` & `dir` Accessibility Consistency (`NFR-017`)**:
   - *Risk*: Screen readers mispronounce Bahasa Malaysia or English UI when `<html lang>` does not update dynamically on mode switch, or misread Arabic without `lang="ar" dir="rtl"`.
   - *Formal Rule*: Switching `ar-ms <-> ar-en` MUST synchronize `document.documentElement.lang` (`"ms"` vs `"en"`) while every Arabic block keeps explicit `lang="ar" dir="rtl"`.

---

## 6. OPEN-QUESTIONS

- **None (All defaults resolved cleanly)**:
  1. Default language mode on first launch: `ar-ms` (Arabic + Bahasa Malaysia), per verbatim `.loop/INTENT.md`.
  2. Switcher placement: One-tap `BM | EN` segmented pill in `TopBar` + matching selector in `PreferencesModal`.
  3. Rumi transliteration: Remains an independent optional boolean (`showRumi`) across both `ar-ms` and `ar-en` modes.
  4. i18n library choice: Zero-dependency typed dictionary `src/i18n/strings.ts` (`< 4 KB` gzipped) to preserve the 5.8 GiB RAM / `< 150 KB` bundle budget.
