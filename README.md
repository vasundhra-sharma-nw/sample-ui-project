# Meridian Ops Console

A case-operations dashboard. It is a realistic React + TypeScript app, built on purpose with **older, supported-then versions**, so it can be used as a migration target for Portage.

## Run it (PowerShell)

```powershell
npm install
npm run dev        # http://localhost:5174
```

Needs Node 20 or newer. The data is generated in the browser (240 demo cases, saved in localStorage), so there is no backend to start.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 5174 |
| `npm run build` | Typecheck, then production build into `dist/` |
| `npm run preview` | Serve the build on port 5174 |
| `npm run lint` | ESLint (flat config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest, 32 tests |

## What is in it

- **Dashboard**: 4 KPI cards, status bar chart, open-by-priority pie, weekly line chart, workload by assignee, most-overdue list.
- **Cases**: AG Grid with sorting, quick search, status/priority/overdue filters kept in the URL, row selection, bulk resolve/delete, CSV export, paging, row actions, create/edit dialog.
- **Settings**: dark mode, density, rows per page, reset demo data.

## Stack (pinned)

React 18.3.1, MUI 5.18.0, MUI X Charts 7.29.1, MUI X Date Pickers 7.29.4, AG Grid 31.3.4, React Router 6.30.6, TanStack Query 5.109.0, React Hook Form 7.94.0, Zod 3.25.76, TypeScript 5.5.4, Vite 5.4.21, Vitest 2.1.9, ESLint 9.39.5. Docker and CI use Node 20.

## Folders

```
src/api        mock API (swap point for a real backend: casesApi.ts), seeded data
src/components shared UI (chips, KPI card, dialogs, error boundary)
src/context    preferences and notifications
src/features   dashboard, cases, settings
src/hooks      React Query hooks
src/layout     app shell
src/lib        formatting and metrics
src/theme      MUI theme
```

## Using it with Portage

Zip it without `node_modules` and `dist`, then in Portage open a project, **Add a repository**, choose **Zip file**.

Upgrade areas a planner should find in this code:

- React 18 to 19, MUI 5 to 9 (Grid `item xs` props, `PaperProps`), MUI X charts and date pickers 7 to current.
- AG Grid 31 CSS themes (`ag-theme-alpine`, `ag-grid.css`) to the Theming API.
- React Router 6 to 7, Zod 3 to 4 (with `@hookform/resolvers` 3 to 5), TanStack Query.
- TypeScript `baseUrl` + `paths` in `tsconfig.json` (deprecated in TS 6), Vite 5 to 8, Vitest 2 to 5, ESLint 9 end of support.
- Node 20 in `Dockerfile` and `.github/workflows/ci.yml`.

## Docker

```powershell
docker build -t meridian-ops-console .
docker run -p 8080:8080 meridian-ops-console
```
