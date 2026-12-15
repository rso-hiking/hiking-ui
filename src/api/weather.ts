import type { GeoPoint } from '../types/trail'
import type { Forecast } from '../types/weather'
import { getJson } from './http'

// Same idea as api/catalog.ts: same-origin /api/weather/..., forwarded by the Vite dev proxy
// (npm run dev) or nginx (Docker image), later by the gateway.
const WEATHER_API = '/api/weather'

/** The forecast for one point on one day (`day` as YYYY-MM-DD). For a day outside the forecast
 * window the answer is still a normal 200 with `available: false`. Throws ApiError 503
 * (code WEATHER_UNAVAILABLE) when the weather service can't reach its source. */
export function fetchForecast(
  point: GeoPoint,
  day: string,
  signal?: AbortSignal,
): Promise<Forecast> {
  // URLSearchParams encodes the values for the URL: ?lat=46.38&lon=13.84&date=2026-12-20
  const query = new URLSearchParams({
    lat: String(point.lat),
    lon: String(point.lon),
    date: day,
  })
  return getJson<Forecast>(`${WEATHER_API}/forecast?${query}`, signal)
}
