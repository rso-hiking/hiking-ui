import type { Difficulty } from './types/trail'

// API values are English; the UI shows Slovenian labels.
export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'lahka',
  moderate: 'srednje zahtevna',
  hard: 'zahtevna',
}

/** Minutes as Slovenian text: 45 -> "45 min", 120 -> "2 h", 200 -> "3 h 20 min". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}
