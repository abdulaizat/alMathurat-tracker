# Master Plan Ledger — Implement WebApp-to-APK Plan v1 End-to-End

- ID: PLAN-20261230-180919
- Date/time: 2026-12-30T18:09:19+08:00
- **Plan ID**: `PLAN-ALM-APK-IMPL-20261230-V2`
- **Target Deliverable**: Full implementation of `docs/plan/alMathurat_tracker_WebApp_2_apk_plan_v1.md` (T-001..T-036) -> signed `alMathurat-tracker_v1.apk` + `.sha256` on GitHub Release `v1.0.0`, live GitHub Pages download CTA + `apk-release.json`.
- **Methodology**: Agent Role Loop (Orchestrator/Planner/Implementer/Tester/Reviewer, all roles carried by Freebuff) + Einstein 9-Phase Workflow + Quote-Backed Research.
- **Constraints**: Intel i5-8350U (8 threads), 5.8 GiB RAM, 3.0 GiB swap, no local Android SDK / JDK 21. Use CI (GitHub Actions ubuntu-latest, JDK 21, Node 20) for the Android build. Cap Node memory at 1536 MB, Gradle `-Xmx2048m`, workers 2, daemon false, run vitest `--maxWorkers=2 --pool=forks`. Local Node upgraded to v20.19.0 in `~/.local/node20` for Capacitor CLI only.
