import type { Trail } from '../types/trail'

// All catalog calls go to /api/catalog/... on our own origin. Who forwards them to the
// catalog service depends on where the UI runs: Vite's dev proxy (npm run dev) or nginx
// (Docker image); later the gateway.
const CATALOG_API = '/api/catalog'

/** All trails, ordered by name. `signal` lets the caller cancel the request. */
export async function fetchTrails(signal?: AbortSignal): Promise<Trail[]> {
  const response = await fetch(`${CATALOG_API}/trails`, { signal })
  // fetch() only throws on network errors; an HTTP error (404, 500, ...) must be checked by hand.
  if (!response.ok) {
    throw new Error(`Catalog API responded with HTTP ${response.status}`)
  }
  return (await response.json()) as Trail[]
}
