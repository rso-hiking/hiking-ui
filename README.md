# hiking-ui

Web UI of the hiking planner (RSO 2026/27): search hiking trails in Slovenia and see them on a map.

React 19 + TypeScript, built with Vite. React Router (pages), Leaflet + react-leaflet (map,
OpenStreetMap tiles). UI texts are in Slovenian.

```
src/
├── main.tsx                   # entry point: renders <App /> into index.html
├── App.tsx                    # layout (header) + routes
├── pages/
│   ├── TrailsPage.tsx         # search filters + trail list + map
│   ├── TrailDetailPage.tsx    # one trail: facts, track on the map, wishlist star, GeoJSON download, weather
│   └── ProfilePage.tsx        # my profile, wishlist, completed hikes
├── components/
│   ├── TrailFilterForm.tsx    # the search form (controlled: the page owns its state)
│   ├── TrailList.tsx          # trail cards (name links to the detail page)
│   ├── TrailMap.tsx           # all trails as pins; click = pick the "near a point" centre
│   ├── TrackMap.tsx           # one trail's track as a line
│   └── WeatherPanel.tsx       # forecast at the trail's start for a picked day (its own errors)
├── api/
│   ├── http.ts                # getJson() + ApiError (the services' {code, message} errors)
│   ├── catalog.ts             # calls to the catalog service (/api/catalog/...)
│   ├── profiles.ts            # calls to the profiles service (/api/profiles/...)
│   └── weather.ts             # calls to the weather service (/api/weather/...)
├── trailFilters.ts            # search filters <-> URL query parameters
├── map.ts                     # shared map settings: marker icon, OSM tiles
├── labels.ts                  # Slovenian labels and formatting (difficulty, weather codes, numbers)
├── auth/                      # demo user picker (temporary, until Keycloak in Phase 3)
└── types/                     # TypeScript types matching the services' JSON
```

## Pages

| URL | Page | Calls |
|---|---|---|
| `/` | Trails: filters, list, map | `GET /api/catalog/trails?<filters>`, `GET /api/profiles/me/wishlist` |
| `/poti/<trail id>` | Trail detail | `GET /api/catalog/trails/{id}`, `GET /api/profiles/me/wishlist`, `GET /api/weather/forecast?lat=..&lon=..&date=..` |
| `/profil` | My profile | profiles service, catalog (trail names) |

**Search filters live in the page's URL**, e.g. `/?difficulty=hard&maxLengthKm=10`, with the same
parameter names as the catalog's `GET /trails` (region, difficulty, maxLengthKm, maxAscentM,
maxDurationMin, lat + lon + radiusKm). So a refresh, the Back button (also from a trail's detail
page) and a shared link all keep the search. The form only changes the URL when you press
**Išči**; the page then searches again. For "near a point", click the map (radius 30 km by
default). The region dropdown lists the regions of all trails (one extra `GET /trails` without
filters, because the catalog has no regions endpoint).

**Weather on the detail page:** the box "Vremenska napoved" shows the forecast at the trail's
start point for the picked day (today by default). For days in the past or too far ahead the
weather service answers `"available": false`, and the box says "Za ta dan napoved ni na voljo".
The box loads and fails on its own: with the weather service down, only the box shows an error.

## Shortcuts (Makefile)

The commands in this README also exist as short `make` targets. `make help` lists them all, and
`make -n <target>` prints the real commands without running them.

```bash
make dev           # npm run dev (http://localhost:5173)
make check         # the same checks as CI: npm run lint, npm run build, helm lint (dev + prod)
make docker-build  # docker build -t hiking-ui:dev .
```

## Run locally

Needs Node.js (LTS, e.g. via nvm), the catalog API on http://localhost:8001, the profiles API
on http://localhost:8002 and the weather API on http://localhost:8005 (e.g. `docker compose up` in
`hiking-platform/local`). Without profiles the trail pages still work, only the wishlist stars stay
empty; without weather only the weather box on the detail page shows an error.

```bash
npm install
npm run dev            # http://localhost:5173 (fixed: fails if the port is taken, see strictPort)
```

The browser only talks to the Vite dev server. Vite's **proxy** (`vite.config.ts`) forwards
`/api/catalog/*` to `http://localhost:8001/*` (prefix removed), the same for `/api/profiles`
(8002) and `/api/weather` (8005), so there's no CORS problem.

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

- `/api/catalog/` → `http://catalog:8000/`, `/api/profiles/` → `http://profiles:8000/`,
  `/api/weather/` → `http://weather:8000/` (**temporary**, until the gateway in Phase 3). All three
  names must be resolvable when nginx starts, so run the image next to the services (Compose, or
  the same Kubernetes namespace). Otherwise nginx exits with e.g.
  `host not found in upstream "weather"`.
- `proxy_connect_timeout 5s`: if a service doesn't accept the connection within 5 s (e.g. its
  container is stopped), nginx answers 504 right away instead of after its default 60 s.
- `/assets/` (hashed file names) → cached by browsers for a year.
- every other path → the file if it exists, otherwise `index.html` (client-side routes survive a refresh).

```bash
docker build -t hiking-ui:dev .
# Normally started by Compose: cd ../hiking-platform/local && docker compose up --build
# → http://localhost:8090   (npm run dev stays on 5173, so both can run at the same time)
```

## Deploy to Kubernetes (Helm)

The Helm chart is in `helm/`: one chart, with the environment differences in `values-dev.yaml`
(local kind cluster) and `values-prod.yaml` (AKS).

```
helm/
├── Chart.yaml              # chart name, chart version, app version
├── values.yaml             # every value with its default and a comment
├── values-dev.yaml         # kind: image from "kind load", ClusterIP Service
├── values-prod.yaml        # AKS: 2 pods, resources, LoadBalancer Service (temporary)
└── templates/
    ├── _helpers.tpl        # shared labels
    ├── deployment.yaml     # nginx pods (port 8080, probes on "/", non-root)
    ├── service.yaml        # Service "ui", port 80 → 8080
    └── NOTES.txt           # printed after install
```

### Local kind cluster

Needs the kind cluster `rso` (see `hiking-platform/README.md` → Local Kubernetes) and **catalog,
profiles and weather installed first in the same namespace** (their READMEs → Deploy to
Kubernetes; or `make kind-all` in `hiking-platform`): nginx looks up the Service names when it
starts. (If the UI starts first, its pod restarts until all three Services exist, then runs.)

```bash
docker build -t hiking-ui:dev .
kind load docker-image hiking-ui:dev --name rso          # copy the image into the kind node

helm lint helm -f helm/values-dev.yaml
helm upgrade --install ui helm -f helm/values-dev.yaml -n dev --kube-context kind-rso

kubectl --context kind-rso -n dev get pods -w            # ui-... 1/1 Running, then Ctrl+C
kubectl --context kind-rso -n dev port-forward svc/ui 8090:80
# http://localhost:8090  (the Compose UI uses 8090 too: run only one of them at a time)
```

Inside the cluster a request takes this path: browser → port-forward → Service `ui` → nginx pod →
`/api/catalog/...` → Service `catalog` → catalog pod → PostgreSQL (`/api/weather/...` the same way
to the weather pod, which asks Open-Meteo or answers from its cache).

After a code change: `docker build` + `kind load` again, then
`kubectl --context kind-rso -n dev rollout restart deploy/ui` (the tag stays `dev`, so
`helm upgrade` alone would not replace the pods).

### Production (AKS)

Deployed by the CI/CD pipeline (see CI/CD below) with `values-prod.yaml`; CI sets the image with
`--set image.repository=<acr>.azurecr.io/hiking-ui --set image.tag=<commit SHA>`.
Until the gateway (Phase 3), the Service is `type: LoadBalancer`: Azure gives it a public IP
(`kubectl -n prod get svc ui` → `EXTERNAL-IP`). A public IP costs a little per hour, and Phase 3
switches back to `ClusterIP`, leaving only the gateway public.

### Chart values

Empty cell = the default is used.

| Value | Default | dev | prod | Description |
|---|---|---|---|---|
| `replicaCount` | `1` | `1` | `2` | Number of nginx pods. |
| `image.repository` | `hiking-ui` | `hiking-ui` | set by CI | Image name without the tag. |
| `image.tag` | `dev` | `dev` | set by CI | Image tag (prod: the git commit SHA). |
| `image.pullPolicy` | `IfNotPresent` | `Never` | `IfNotPresent` | `Never`: the image must already be on the node (`kind load`). |
| `service.type` | `ClusterIP` | `ClusterIP` | `LoadBalancer` | `LoadBalancer`: public IP from the cloud (temporary, until the gateway). |
| `service.port` | `80` | | | Port of the Service; forwards to nginx's 8080. |
| `resources` | `{}` | | requests `10m` CPU, `32Mi`; limit `64Mi` | CPU/memory of the nginx container (measured: about 20 MB). |

## CI/CD

GitHub Actions workflow: `.github/workflows/ci-cd.yml` (same shape as the catalog's).

| Event | Jobs |
|---|---|
| pull request, push to `dev` | `test`: `npm ci`, `npm run lint`, `npm run build` (type-check + build), `helm lint` with dev and prod values |
| push to `main` (a merged PR `dev` → `main`), or "Run workflow" on `main` | `test`, then `deploy-prod`: build the image, push it to ACR as `hiking-ui:<commit SHA>`, `helm upgrade --install ui` into namespace `prod` with `values-prod.yaml` |

The pipeline logs in to Azure with **OIDC**, so no Azure password is stored in GitHub. The managed
identity `hiking-ci` has a federated credential for this repo + the GitHub environment `prod`
(which may only be used from `main`).

| Name | Where | Type | Value |
|---|---|---|---|
| `AZURE_CLIENT_ID` | org | secret | client ID of the managed identity `hiking-ci` |
| `AZURE_TENANT_ID` | org | secret | Azure tenant ID |
| `AZURE_SUBSCRIPTION_ID` | org | secret | Azure subscription ID |
| `ACR_NAME` | org | variable | `rsohikingacr` (images: `rsohikingacr.azurecr.io/hiking-ui:<sha>`) |
| `AKS_RESOURCE_GROUP` | org | variable | `rso-rg` |
| `AKS_CLUSTER_NAME` | org | variable | `rso-cluster` |

Before a UI deploy, catalog, profiles and weather must be deployed to `prod` (nginx needs their
Services when it starts), and the cluster must be running (`az aks start -g rso-rg -n rso-cluster`).

```bash
kubectl --context rso-cluster -n prod get svc ui          # EXTERNAL-IP → http://<EXTERNAL-IP>
helm --kube-context rso-cluster -n prod history ui        # one revision per deploy
helm --kube-context rso-cluster -n prod rollback ui <revision>   # quick rollback to an older image
```

## Configuration

No runtime configuration yet: the UI calls the backend under relative paths (`/api/<service>/...`)
on its own origin. Whoever serves the UI forwards them: the Vite proxy in dev, nginx in the Docker
image, later the gateway.
