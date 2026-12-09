# Na-Audit

**Na-audit na. Naaksyunan na ba?**

An independent, **frontend-only** civic-tech portal that makes Philippine Commission on Audit (COA)
reports understandable, searchable and trackable. Built with React + TypeScript + Vite + Tailwind CSS +
Recharts. No backend, no database, no storage, no accounts — your browser talks directly to public APIs.

## Data sources (live)

| Source | Use |
|---|---|
| [BetterGov.ph COA LGU Financial Statements API](https://audits.bettergov.ph/docs) (`/api/v1`, CORS-open, no key) | LGU financial statements CY 2002–2025, audit opinions, itemised findings CY 2017–2025 (36,921 findings), compare, regions, years |
| [COA Annual Audit Reports](https://www.coa.gov.ph/reports/annual-audit-reports/) | Authoritative originals (outbound links only — COA has no browser API and blocks scraping/proxying) |
| DBM · FOI · PhilGEPS | Supplemental outbound links |

**Honest limits:** the BetterGov API covers LGUs only (1,934 provinces/cities/municipalities) and does
not publish recommendation implementation status. Na-Audit therefore reports implementation as
“Not Available in API” on the Recommendation Tracker and shows cross-year recurrence only as
*unverified candidate* groupings. It never fabricates findings, amounts, or statuses, and distinguishes
“no records found” from “API unavailable”. See the in-app **Sources & Methodology** page.

Na-Audit is independent and is **not** an official COA system.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
npm run preview  # preview the production build
```

Requires internet access at runtime (BetterGov API + Google Fonts). No environment variables or keys.

## Pages

- `/` Overview dashboard — national assets/revenue, opinion distribution, findings by category/year
- `/agencies` Agency & LGU directory (search/filter/sort/paginate via API) · `/agencies/:slug` dossier profile
- `/reports` COA report library by fiscal year (2002–2025) · `/reports/:year` year snapshot
- `/findings` Findings registry (national summary + per-agency itemised findings) · `/findings/:id` detail
- `/recommendations` Recommendation tracker (two-axis status: implementation vs evidence)
- `/timeline` Per-agency accountability timeline across audit years
- `/financial-statements` Compare 2–5 LGUs (assets, revenue, expenses, equity, surplus, per-capita)
- `/sources` Sources, live API status, methodology, accounting eras
- `/about` Mission and fairness rules

## Architecture (frontend-only)

```
src/
  services/api/        apiClient (in-memory cache, AbortController) · betterGovApi · coaApi (links only) · governmentSources
  services/adapters/   dossier → findings flattening, recurrence detection (client-side, unverified)
  hooks/useApi.ts      fetch hook with cancellation + error states
  components/          Layout (sidebar), ui primitives, AgencyPicker typeahead
  pages/               one lazy-loaded route per module
  types/               API-shaped types — absent fields stay absent
```

Deployment: any static host. Client-side routing (`BrowserRouter`) needs the usual SPA fallback rewrite
to `index.html` on the host.
