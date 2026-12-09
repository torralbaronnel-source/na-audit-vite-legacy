# Contributing to Na-Audit

**Na-audit na. Naaksyunan na ba?** — contributions that keep every claim traceable to its source are welcome.

## Ground rules (from the PRD)

1. **Frontend-only.** No backend, database, storage, scheduled jobs, proxies, or secret API keys.
2. **No fabricated records.** Every finding, amount, or status must come from the documented BetterGov API
   (over COA publications) or be explicitly labelled “Not Available in API”. No mock data in production views.
3. **Source attribution everywhere.** New data displays need a `SourceReference` and graceful error/empty states.

## Workflow

```bash
npm install
npm run dev        # local development
npm run build      # must pass before opening a PR (CI enforces this check)
```

- Branch off `main`, open a PR (template included), CI `build` must pass.
- `main` is protected: PRs required, squash merges only, branches auto-deleted after merge.
- Keep PRs focused; describe which live endpoints/fields you verified against.

## Stack

React + TypeScript + Vite + Tailwind CSS v4 + Recharts + Lucide, `react-router-dom` (lazy routes).
Data layer: `src/services/api/` → `src/services/adapters/` → pages. See `README.md` for routes and limits.
