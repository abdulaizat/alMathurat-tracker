# Master Plan Ledger
- Date/time: 2026-12-30T11:35:00+08:00
- ID: PLAN-20261230-104500-ALMATHURAT-V2-IMPL
- Timestamp: 2026-12-30T10:45:00+08:00
- Objective: Implement `docs/plan/alMathurat_tracker_plan_v2.md` end to end (T-001..T-035) across agent roles (Orchestrator, Implementer, Tester, Reviewer) in one Freebuff session.
- Deliverable: NurMathurat Ceria v2 web app with Dual Translation Language Mode (`ar-ms` default, `ar-en` alternate), always-on Uthmani Arabic, independent Rumi, v1->v2 migration.
- Pillars: PoCs 1-6, FR-001..FR-029, NFR-001..NFR-018, Architecture Section 5, Task list M0-M8.
- Rule amended by user 2026-12-30: autonomous push to origin main and GitHub Pages deploy are permitted without asking consent. T-032 deployed and verified live.

# Phase boundaries
## Phase v2 implementation
- objective: build and verify full v2 app
- decisions: typed static i18n (`src/i18n/strings.ts`) < 4 KB gz; `translationLanguageMode` in UserPreferences v2; deterministic migration truth table
- files changed: see git status
- commands: see .loop/out/impl_verify.log
- risks: live GitHub Pages deploy unverified until push/CI
- next action: run scripts/verify_octa_harness.sh and commit


# Feature request: date and calendar tracker
- Date/time: 2026-12-30T11:58:00+08:00
- ID: PLAN-20261230-115800-DATE-CALENDAR
- Objective: Add a visible localized date in the header and upgrade the Istiqamah calendar to a full monthly calendar with month navigation, today highlight, and selected-day Subuh/Asar status view.
- Deliverable: `TopBar` today date, `IstiqamahCalendar` month grid + navigation + day detail, matching CSS, updated tests, no change to stored data schema.
- Constraints: Keep `src/i18n/strings.ts` gzipped under 4 KB (reuse existing strings, use Intl for month/weekday names).


# Feature request: live clock and moon-star app icon
- Date/time: 2026-12-30T12:28:00+08:00
- ID: PLAN-20261230-122800-CLOCK-ICON
- Objective: Add a live local time clock with seconds in the header, and replace the cross-like 4-point star icon with a crescent moon and 5-point star icon in the favicon, PWA icons, and brand mark.
- Deliverable: `TopBar` live clock (`data-testid="live-clock"`), new crescent+star brand mark, regenerated `public/favicon.svg`, `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, matching tests.
- Constraints: Keep `src/i18n/strings.ts` gzipped under 4 KB (no new strings needed), no data schema change.


# Feature request: light mode and dark mode with visual verification loop
- Date/time: 2026-12-30T13:20:00+08:00
- ID: PLAN-20261230-132000-THEME
- Objective: Add user-selectable light and dark display modes, persisted with preferences, applied to all slot themes, and verified visually in a real browser on desktop and mobile until all checks pass.
- Deliverable: `themeMode` preference (default light), top-bar and settings controls, dark token palettes for Subuh and Asar, theme-aware atmospheric/footer/contrast CSS, tests, live deployment, and browser screenshot verification loop.
- Constraints: Keep `src/i18n/strings.ts` gzipped under 4 KB, keep schema v2 compatibility, no unrelated changes.


# Feature request: Quran ayah verse numbers
- Date/time: 2026-12-30T13:45:00+08:00
- ID: PLAN-20261230-134500-AYAH-NUMBERS
- Objective: Show the correct surah verse number for every Quran ayah in both the Arabic text and the Malay/English translation, including multi-ayah items; fix the missing Ar-Rum 26 verse so numbering matches the stated 17-26 range.
- Deliverable: Per-ayah structured data (`ayahs`) for all 18 Quran items, numbered Arabic and translation rendering with accessible labels, tests, live deployment, and browser visual loop until pass.
- Constraints: Keep aggregate content fields, backup schema v2, and i18n gzip < 4 KB; do not alter non-Quran items.

# Feature request: translation positioning modes
- Date/time: 2026-12-30T14:42:00+08:00
- ID: PLAN-20261230-144200-TRANSLATION-POSITION
- Objective: Add a saved 2-mode toggle for translation position. Mode 1 keeps the current layout (Arabic block, Rumi, then translation block). Mode 2 puts each translation directly below its Arabic line/ayah (Rumi moves below in this mode).
- Deliverable: `translationPosition` preference (`below` default, `inline` alternate), settings 2-button toggle, inline paired Arabic+translation rendering for Quran ayahs and single-block items, CSS, tests, live deploy, browser visual loop until pass.
- Constraints: Keep `src/i18n/strings.ts` gzipped under 4 KB, schema v2 compatibility, keep existing test ids and default behavior, no unrelated changes.
