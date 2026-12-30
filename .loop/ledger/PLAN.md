# Master Plan Ledger
- Date/time: 2026-12-30T11:35:00+08:00
- ID: PLAN-20261230-104500-ALMATHURAT-V2-IMPL
- Timestamp: 2026-12-30T10:45:00+08:00
- Objective: Implement `docs/plan/alMathurat_tracker_plan_v2.md` end to end (T-001..T-035; T-032 remote live deploy needs push consent) across agent roles (Orchestrator, Implementer, Tester, Reviewer) in one Freebuff session.
- Deliverable: NurMathurat Ceria v2 web app with Dual Translation Language Mode (`ar-ms` default, `ar-en` alternate), always-on Uthmani Arabic, independent Rumi, v1->v2 migration.
- Pillars: PoCs 1-6, FR-001..FR-029, NFR-001..NFR-018, Architecture Section 5, Task list M0-M8.
- Scope decision: T-032 remote deployment cannot be verified offline and push needs user consent; all local artifacts built and verified.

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
