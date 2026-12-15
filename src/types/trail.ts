// The shape of the catalog API's JSON (TrailOut, TrailDetailOut in hiking-catalog/app/web/schemas.py).
// Types exist only while compiling: they catch typos like trail.lenghtKm, but don't check
// at runtime that the server really sends this shape.

export type Difficulty = 'easy' | 'moderate' | 'hard'

export interface GeoPoint {
  lat: number
  lon: number
}

/** A trail as the search returns it (GET /trails), without its track. */
export interface Trail {
  id: string
  name: string
  region: string
  lengthKm: number
  ascentM: number
  descentM: number
  difficulty: Difficulty
  durationMin: number // walking time, one way, without breaks
  startPoint: GeoPoint
}

/** One trail with its whole route (GET /trails/{id}). */
export interface TrailDetail extends Trail {
  track: GeoPoint[] // in walking order; the first point is startPoint
}

/** "Trails that start at most radiusKm from (lat, lon)." */
export interface NearPoint {
  lat: number
  lon: number
  radiusKm: number
}

/** Search filters = the query parameters of GET /trails. A missing field means "don't filter
 * on this"; all given filters must match. */
export interface TrailFilters {
  region?: string
  difficulty?: Difficulty
  maxLengthKm?: number
  maxAscentM?: number
  maxDurationMin?: number
  // The API wants lat, lon and radiusKm only together, so here they are one field.
  near?: NearPoint
}
