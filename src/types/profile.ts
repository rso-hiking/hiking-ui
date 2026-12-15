// The shape of the profiles API's JSON (hiking-profiles/app/web/schemas.py).

import type { Difficulty } from './trail'

export type FitnessLevel = 'low' | 'moderate' | 'high'
export type ExperienceLevel = 'beginner' | 'intermediate' | 'expert'

export interface ProfileInput {
  displayName: string
  fitness: FitnessLevel
  experience: ExperienceLevel
  maxDailyHours: number | null
  preferredDifficulty: Difficulty | null
  gear: string[]
}

export interface Profile extends ProfileInput {
  userId: string
}

export interface WishlistItem {
  trailId: string
  addedAt: string
}

export interface CompletedHikeInput {
  trailId: string
  hikedOn: string // YYYY-MM-DD
  durationMin: number
  note: string | null
}

export interface CompletedHike extends CompletedHikeInput {
  id: string
  createdAt: string
}
