// The shape of the weather API's JSON (ForecastOut in hiking-weather/app/web/schemas.py).
// Like types/trail.ts: checked only while compiling, keep it in sync with the API by hand.

/** The weather of one day. A value is null when the source has none for that day. */
export interface DailyForecast {
  weatherCode: number | null // WMO weather code, e.g. 0 = clear sky, 61 = light rain
  tempMinC: number | null
  tempMaxC: number | null
  precipitationMm: number | null // rain + showers + snow of the whole day, mm of water
  precipitationProbabilityPct: number | null // highest chance of precipitation during the day
  windMaxKmh: number | null // strongest wind of the day
}

/** GET /forecast: the forecast for one point on one day, or "not available" for that day. */
export interface Forecast {
  lat: number // the requested point, rounded to 0.01° (about 1 km)
  lon: number
  date: string // YYYY-MM-DD
  // false when the day is in the past or too far ahead; then forecast and fetchedAt are null.
  available: boolean
  forecast: DailyForecast | null
  source: string // e.g. "open-meteo"
  fetchedAt: string | null // ISO-8601 UTC time the forecast was fetched from the source
}
