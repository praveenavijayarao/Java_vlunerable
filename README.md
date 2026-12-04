# Sentinel — Vulnerability Scanner Dashboard

A fully static React dashboard for triaging vulnerability findings, tracking asset
exposure and reviewing scan coverage. No backend, no API calls, no third-party
runtime libraries — the production build is plain HTML/CSS/JS that can be hosted
anywhere.

This branch (`react_vul`) contains the React dashboard. The Java vulnerable lab
lives on `main`.

## Pages

- **Overview** — KPI cards, 7d/30d risk trend, severity mix, risk gauge, top assets, recent criticals
- **Findings** — search, severity/status/category/environment filters, sorting, pagination, detail drawer
- **Assets** — inventory cards, environment filter, severity exposure meters, drill-down into findings
- **Scans** — scan launcher with simulated progress, engine coverage, scan history

## Stack

React 19, Vite 8, React Router 7 (hash routing), hand-written CSS design system,
hand-drawn SVG charts. No chart/icon/font/UI packages.

## Getting started

```bash
npm install
npm run dev       # local dev server
npm run lint      # eslint, zero warnings
npm run build     # static bundle in dist/
npm run preview   # serve the production build
```

## Deployment

`vite.config.js` sets `base: './'` and the app uses `HashRouter`, so `dist/` works
from any static host or subpath. A build-only CSP meta tag is injected into
`dist/index.html`; dev mode is left untouched so HMR keeps working.

## Project structure

```text
public/            theme-init.js (pre-paint theme), favicon
src/app/           providers, contexts, navigation
src/components/    layout, ui, charts, drawer, command palette
src/data/          seeded deterministic dataset + metric selectors
src/hooks/         debounce, focus trap, scroll lock, hotkey
src/pages/         routed pages (lazy loaded)
src/styles/        tokens, base, layout, components, pages
src/utils/         severity, formatting, CSV export
```

## Notes

- Data is generated deterministically (mulberry32, fixed seed) — reloads render identically.
- CSV exports escape formula-leading cells (CWE-1236).
- Every route is code-split; filtering is debounced and tables are paginated.
