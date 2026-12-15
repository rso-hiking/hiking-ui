import type { Difficulty } from './types/trail'

// API values are English; the UI shows Slovenian labels.
export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'lahka',
  moderate: 'srednje zahtevna',
  hard: 'zahtevna',
}
