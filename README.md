# hiking-ui

Web UI of the hiking planner (RSO 2026/27): search hiking trails in Slovenia and see them on a map.

React 19 + TypeScript, built with Vite. React Router (pages), Leaflet + react-leaflet (map,
OpenStreetMap tiles). UI texts are in Slovenian.

```
src/
├── main.tsx              # entry point: renders <App /> into index.html
├── App.tsx               # layout (header) + routes
├── pages/TrailsPage.tsx  # loads the trails, shows list + map, loading/error states
├── components/           # TrailList, TrailMap
├── api/catalog.ts        # calls to the catalog service (/api/catalog/...)
└── types/trail.ts        # TypeScript types matching the catalog API's JSON
```

## Run locally

Needs Node.js (LTS, e.g. via nvm) and the catalog API on http://localhost:8001
(e.g. `docker compose up` in `hiking-platform/local`, or `uv run uvicorn ...` in `hiking-catalog`).

```bash
npm install
npm run dev            # http://localhost:5173 (fixed: fails if the port is taken, see strictPort)
```

The browser only talks to the Vite dev server. Vite's **proxy** (`vite.config.ts`) forwards
`/api/catalog/*` to `http://localhost:8001/*` (prefix removed), so there's no CORS problem.

## Checks

```bash
npm run lint           # oxlint
npm run build          # type-check (tsc) + production build into dist/
npm run preview        # serve dist/ locally (http://localhost:4173), proxy included
```

## Run with Docker

Multi-stage `Dockerfile`: a `node` stage runs `npm ci && npm run build`, then an
`nginx-unprivileged` stage (runs as uid 101, listens on **8080**) serves only `dist/`.
`nginx.conf`:

- `/api/catalog/` → `http://catalog:8000/` (**temporary**, until the gateway in Phase 3). `catalog`
  must be resolvable when nginx starts, so run the image next to the catalog, e.g. in Compose.
- `/assets/` (hashed file names) → cached by browsers for a year.
- every other path → the file if it exists, otherwise `index.html` (client-side routes survive a refresh).

```bash
docker build -t hiking-ui:dev .
# Normally started by Compose: cd ../hiking-platform/local && docker compose up --build
# → http://localhost:8090   (npm run dev stays on 5173, so both can run at the same time)
```

## Configuration

No runtime configuration yet: the UI calls the backend under relative paths (`/api/<service>/...`)
on its own origin. Whoever serves the UI forwards them: the Vite proxy in dev, nginx in the Docker
image, later the gateway.
