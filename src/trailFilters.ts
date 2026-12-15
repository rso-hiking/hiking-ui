import type { Difficulty, TrailFilters } from './types/trail'

// Search filters <-> URL query parameters ("difficulty=hard&maxLengthKm=10").
// The parameter names are exactly those of the catalog's GET /trails, so the same query string
// is used twice: in the page's own URL (/?difficulty=hard, so refresh, Back and shared links
// keep the search) and in the API call (/api/catalog/trails?difficulty=hard).

const DIFFICULTIES: readonly string[] = ['easy', 'moderate', 'hard']

/** Filters -> query parameters. Filters that aren't set are left out. */
export function filtersToParams(filters: TrailFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.region) params.set('region', filters.region)
  if (filters.difficulty) params.set('difficulty', filters.difficulty)
  if (filters.maxLengthKm !== undefined) params.set('maxLengthKm', String(filters.maxLengthKm))
  if (filters.maxAscentM !== undefined) params.set('maxAscentM', String(filters.maxAscentM))
  if (filters.maxDurationMin !== undefined) {
    params.set('maxDurationMin', String(filters.maxDurationMin))
  }
  if (filters.near) {
    // 4 decimals = about 10 m: more than precise enough, and the URL stays short.
    params.set('lat', filters.near.lat.toFixed(4))
    params.set('lon', filters.near.lon.toFixed(4))
    params.set('radiusKm', String(filters.near.radiusKm))
  }
  return params
}

/** Query parameters -> filters (the reverse). Anyone can edit the URL by hand, so a value that
 * isn't valid (not a number, unknown difficulty) is ignored instead of sent to the API. */
export function filtersFromParams(params: URLSearchParams): TrailFilters {
  const filters: TrailFilters = {}

  const region = params.get('region')
  if (region) filters.region = region
  const difficulty = params.get('difficulty')
  if (difficulty && DIFFICULTIES.includes(difficulty)) {
    filters.difficulty = difficulty as Difficulty
  }

  const maxLengthKm = numberFrom(params.get('maxLengthKm'))
  if (maxLengthKm !== undefined) filters.maxLengthKm = maxLengthKm
  const maxAscentM = numberFrom(params.get('maxAscentM'))
  if (maxAscentM !== undefined) filters.maxAscentM = maxAscentM
  const maxDurationMin = numberFrom(params.get('maxDurationMin'))
  if (maxDurationMin !== undefined) filters.maxDurationMin = maxDurationMin

  // "Near a point" only counts if all three values are there.
  const lat = numberFrom(params.get('lat'))
  const lon = numberFrom(params.get('lon'))
  const radiusKm = numberFrom(params.get('radiusKm'))
  if (lat !== undefined && lon !== undefined && radiusKm !== undefined) {
    filters.near = { lat, lon, radiusKm }
  }
  return filters
}

/** "12.5" -> 12.5; a missing, empty or non-numeric value -> undefined. */
function numberFrom(value: string | null): number | undefined {
  // Checked first because Number('') is 0, not "nothing".
  if (value === null || value.trim() === '') return undefined
  const number = Number(value)
  return Number.isFinite(number) ? number : undefined
}
