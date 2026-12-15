import { filtersToParams } from '../trailFilters'
import type { Trail, TrailDetail, TrailFilters } from '../types/trail'
import { getJson } from './http'

// All catalog calls go to /api/catalog/... on our own origin. Who forwards them to the
// catalog service depends on where the UI runs: Vite's dev proxy (npm run dev) or nginx
// (Docker image); later the gateway.
const CATALOG_API = '/api/catalog'

/** Trails matching ALL given filters, ordered by name. The catalog does the filtering.
 * `signal` lets the caller cancel the request. */
export function searchTrails(filters: TrailFilters, signal?: AbortSignal): Promise<Trail[]> {
  const query = filtersToParams(filters).toString()
  return getJson<Trail[]>(`${CATALOG_API}/trails${query ? `?${query}` : ''}`, signal)
}

/** All trails, ordered by name. */
export function fetchTrails(signal?: AbortSignal): Promise<Trail[]> {
  return searchTrails({}, signal)
}

// The id comes from the page's URL, so anyone can type anything there. encodeURIComponent
// keeps it one path segment: "../health" can't turn into a different API path.

/** One trail with its track. Throws ApiError 404 (code TRAIL_NOT_FOUND) if there is none,
 * and 422 (VALIDATION_ERROR) if the id isn't a UUID. */
export function fetchTrail(id: string, signal?: AbortSignal): Promise<TrailDetail> {
  return getJson<TrailDetail>(`${CATALOG_API}/trails/${encodeURIComponent(id)}`, signal)
}

/** URL of the trail as a GeoJSON file (opens in geojson.io, QGIS, ...). */
export function trailGeoJsonUrl(id: string): string {
  return `${CATALOG_API}/trails/${encodeURIComponent(id)}/geojson`
}
