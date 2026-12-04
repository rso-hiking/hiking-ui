// The shape of the catalog API's JSON (TrailOut in hiking-catalog/app/web/schemas.py).
// Types exist only while compiling: they catch typos like trail.lenghtKm, but don't check
// at runtime that the server really sends this shape.

export type Difficulty = 'easy' | 'moderate' | 'hard'

export interface GeoPoint {
  lat: number
  lon: number
}

export interface Trail {
  id: string
  name: string
  region: string
  lengthKm: number
  ascentM: number
  difficulty: Difficulty
  startPoint: GeoPoint
}
