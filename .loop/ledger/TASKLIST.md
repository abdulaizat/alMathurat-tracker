# Step Task List Ledger
- Date/time: 2026-12-30T11:35:00+08:00
- ID: TASKLIST-20261230-104500-ALMATHURAT-V2-IMPL
- Timestamp: 2026-12-30T10:45:00+08:00
- Closed: 2026-12-30T11:35:00+08:00
- Result: 35/35 tasks PASS. T-032 deployed live after renaming repo to alMathurat-tracker (GitHub Pages workflow build, HTTP 200, assets/sw/manifest/font 200).

- [x] T-001: Scaffold Vite 6 + React 19 + TS 5 files, base `/alMathurat-tracker/`, anti-OOM scripts.
- [x] T-002: Created `scripts/benchmark_resources.sh` and `scripts/preview_local.sh`. Evidence: `.loop/out/build_rss.log`.
- [x] T-003: Configured ESLint + Vitest (`happy-dom`, `--maxWorkers=2`). Evidence: 16 files / 59 tests pass.
- [x] T-004: Created `src/types/mathurat.ts` (v2 schema). Evidence: `tsc --noEmit` exit 0.
- [x] T-005: Created `docs/DATA_PROVENANCE.md`.
- [x] T-006: Authored bilingual `src/data/alMathurat.v1.json` (41 items, BM + EN titles/translations/virtue tips).
- [x] T-007: Updated `datasetLoader.ts` (`resolveItemContent(item, slot, lang)`), bilingual `badges.v1.json`, dataset tests.
- [x] T-033: Implemented `src/i18n/strings.ts`, `i18n.ts`, `i18n.test.ts` (key parity, non-empty, interpolation, 4015 B gz < 4 KB).
- [x] T-008: PoC-1 `recitationEngine.ts` + 11 tests.
- [x] T-009: PoC-2 mode-switch preservation + bilingual slot resolver tests.
- [x] T-010: PoC-3 `db.ts`, `migration.ts`, `repository.ts`, `backupService.ts` + persistence tests (IDB + fake-indexeddb).
- [x] T-011: PoC-4 styles tokens/motion/global + self-hosted fonts + `verify_aesthetics_tokens.sh` PASS.
- [x] T-012: PoC-5 baseline benchmark: peak RSS 298 MiB, wall 8.986 s, swap delta 0.
- [x] T-034: PoC-6 `dualLanguageMode.test.tsx` (ar-ms default, BM|EN switch, 0 progress loss, html lang, Rumi independent).
- [x] T-035: `migration.test.ts` (4 truth-table cases, showRumi preserved, ExportPayloadV1 -> V2 import).
- [x] T-013: `streakEngine.ts` + 7 tests (boundary, streak, badges idempotency).
- [x] T-014: `soundFx.ts`, `wakeLock.ts` + 3 tests.
- [x] T-015: `TrackerContext.tsx` with i18n + `syncDocumentLang` + zero progress loss.
- [x] T-016: `AtmosphericBg.tsx`.
- [x] T-017: `TopBar.tsx`, `DailyStatusPills.tsx` + test.
- [x] T-018: `RecitationCard.tsx` + test.
- [x] T-019: `TactileCounter.tsx` + test.
- [x] T-020: `WiridDrawer.tsx` + test.
- [x] T-021: `RecitationStage.tsx` + end-to-end Sughra completion test.
- [x] T-022: `IstiqamahCalendar.tsx` + test.
- [x] T-023: `BadgeGallery.tsx`, `CelebrationModal.tsx` + test.
- [x] T-024: `PreferencesModal.tsx` + integration test (language switch, export V2, V1/V2 import, invalid JSON localized error).
- [x] T-025: `GuideModal.tsx`, `BrandFooter.tsx` (bilingual, diagnostics, JAKIM notice, issue template links).
- [x] T-026: `vite-plugin-pwa` manifest + SW generated (`dist/sw.js`, `dist/manifest.webmanifest`, 33 precache entries).
- [x] T-027: `bash scripts/preview_local.sh --smoke` PASS (HTTP 200 under `/alMathurat-tracker/`).
- [x] T-028: `npm run verify:all` PASS (0 TS errors, 0 ESLint errors, 59/59 tests, aesthetics PASS, build OK).
- [x] T-029: Final benchmark: peak RSS 298 MiB, wall 8.99 s < 15 s, JS+CSS gzip 116,513 B < 150 KB, i18n gz 4,015 B < 4 KB.
- [x] T-030: `.github/workflows/deploy-pages.yml` YAML valid, targets `github-pages`.
- [x] T-031: Bilingual `.github/ISSUE_TEMPLATE/bug_report.md` and `translation_review.md` present and linked from `BrandFooter.tsx`.
- [x] T-032: Pushed to `main` (renamed repo `alMathurat_tracker` -> `alMathurat-tracker` to match plan base path). GitHub Actions run 52674498655 success. Live `https://abdulaizat.github.io/alMathurat-tracker/` HTTP 200; `assets/index-BhGP7xqE.js` 200; `sw.js` 200; `manifest.webmanifest` 200; `fonts/scheherazade-400.woff2` 200.


## Date and calendar tracker (ID: TASK-20261230-115800-DATE-CALENDAR)
- [x] F-001: Show localized current date in TopBar (data-testid today-date).
- [x] F-002: Replace 30-day rolling grid with monthly calendar (month navigation, weekday labels, today and selected day styles).
- [x] F-003: Add selected-day detail showing Subuh/Asar status.
- [x] F-004: Add/update tests and run verify:all + i18n size check (PASS; strings.ts 3979 B gz < 4 KB).

- Rule amendment: AGENTS.md/CLAUDE.md/GEMINI.md now permit autonomous push to origin main and the triggered GitHub Pages deploy without asking consent. Mirrored with scripts/sync_context_mirror.sh.


## Live clock and moon-star icon (ID: TASK-20261230-122800-CLOCK-ICON)
- [x] C-001: Add live local time clock with seconds in TopBar, localized, updates every second.
- [x] C-002: Replace TopBar brand mark with crescent moon and 5-point star SVG.
- [x] C-003: Replace favicon.svg and all PNG app icons with crescent moon and star design.
- [x] C-004: Update tests, run verify:all, commit, push, and verify live deploy.

## Copy fix Malay settings label (ID: TASK-20261230-123300-SETELAN)
- [x] D-001: Replace Malay UI text "Setelan" with "Tetapan" in strings and tests; verify and deploy.

## Light and dark mode (ID: TASK-20261230-132000-THEME)
- [x] T-101: Add themeMode preference with default, storage sanitization, migration, and backup handling.
- [x] T-102: Add light/dark controls in TopBar and PreferencesModal with Malay/English labels.
- [x] T-103: Add dark CSS tokens for Subuh and Asar plus theme-aware overrides.
- [x] T-104: Add unit tests, run verify:all.
- [x] T-105: Visual verification loop in browser (desktop/mobile, light/dark, settings, persistence) until pass; fix issues.
- [x] T-106: Commit, push, verify live deploy.

## Quran ayah verse numbers (ID: TASK-20261230-134500-AYAH-NUMBERS)
- [x] A-001: Build structured ayahs data for all Quran items with correct surah verse numbers, Malay/English translation per ayah, and restore Ar-Rum 26.
- [x] A-002: Render numbered ayat in RecitationCard for Arabic and translation with accessible labels.
- [x] A-003: Add dataset and component tests; run verify:all.
- [x] A-004: Browser visual verification loop until pass; fix issues.
- [x] A-005: Commit, push, verify live deploy and live visual loop.

## Translation positioning modes (ID: TASK-20261230-144200-TRANSLATION-POSITION)
- [x] P-001: Add translationPosition preference with default, storage sanitization, migration, and backup handling.
- [x] P-002: Render inline translation mode in RecitationCard with paired Arabic ayah + translation rows and CSS.
- [x] P-003: Add 2-mode toggle in PreferencesModal with Malay/English labels; keep strings.ts gzip < 4 KB.
- [x] P-004: Add unit tests and run verify:all.
- [x] P-005: Browser visual verification loop until pass; fix issues.
- [x] P-006: Commit, push, verify live deploy and live visual loop.
