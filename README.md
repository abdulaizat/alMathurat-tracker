# NurMathurat Ceria — Al-Mathurat Daily Tracker

Kids-friendly offline Al-Mathurat recitation counter for **Subuh (Fajr)** and **Asar (Asr)**.
Two reading modes: **Al-Sughra (Short)** and **Al-Kubra (Long)**.
Two translation language modes: **Arabic + Bahasa Malaysia (`ar-ms`, default)** and
**Arabic + English (`ar-en`)**. Uthmani Arabic is always shown; Rumi is an independent toggle.

## Run locally

```bash
NODE_OPTIONS="--max-old-space-size=1536 --experimental-global-webcrypto" npm install
npm run dev
npm run preview:local -- --smoke   # exact GitHub Pages subpath http://localhost:4173/alMathurat-tracker/
```

## Verify

```bash
npm run verify:all
bash scripts/benchmark_resources.sh
bash scripts/verify_aesthetics_tokens.sh
```

## Docs

- Plan v2: `docs/plan/alMathurat_tracker_plan_v2.md`
- Data provenance: `docs/DATA_PROVENANCE.md`
- Harness rules: `AGENTS.md`

## Deployment

GitHub Actions workflow `.github/workflows/deploy-pages.yml` builds and deploys `dist/` to
GitHub Pages at `https://abdulaizat.github.io/alMathurat-tracker/`.
