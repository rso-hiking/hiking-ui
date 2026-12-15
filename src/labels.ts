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

/** A number the Slovenian way, with a decimal comma: 1.25 -> "1,3" (at most `digits` decimals). */
export function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString('sl-SI', { maximumFractionDigits: digits })
}

/** Today's date as YYYY-MM-DD in the browser's own time zone. Not toISOString(): that is UTC,
 * so in Slovenia between midnight and 1:00 (2:00 in summer) it would still say yesterday. */
export function todayIsoDate(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0') // getMonth() counts from 0
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Slovenian text + icon for the WMO weather codes that Open-Meteo uses
 * (https://open-meteo.com/en/docs, "WMO Weather interpretation codes"). */
export const WEATHER_LABELS: Record<number, { text: string; icon: string }> = {
  0: { text: 'jasno', icon: '☀️' },
  1: { text: 'pretežno jasno', icon: '🌤️' },
  2: { text: 'delno oblačno', icon: '⛅' },
  3: { text: 'oblačno', icon: '☁️' },
  45: { text: 'megla', icon: '🌫️' },
  48: { text: 'megla z ivjem', icon: '🌫️' },
  51: { text: 'rahlo rosenje', icon: '🌦️' },
  53: { text: 'rosenje', icon: '🌦️' },
  55: { text: 'močno rosenje', icon: '🌦️' },
  56: { text: 'rahlo zmrzujoče rosenje', icon: '🧊' },
  57: { text: 'zmrzujoče rosenje', icon: '🧊' },
  61: { text: 'rahel dež', icon: '🌧️' },
  63: { text: 'dež', icon: '🌧️' },
  65: { text: 'močan dež', icon: '🌧️' },
  66: { text: 'rahel žled', icon: '🧊' },
  67: { text: 'žled', icon: '🧊' },
  71: { text: 'rahlo sneženje', icon: '🌨️' },
  73: { text: 'sneženje', icon: '🌨️' },
  75: { text: 'močno sneženje', icon: '🌨️' },
  77: { text: 'snežna zrna', icon: '🌨️' },
  80: { text: 'rahle plohe', icon: '🌦️' },
  81: { text: 'plohe', icon: '🌦️' },
  82: { text: 'močne plohe', icon: '🌧️' },
  85: { text: 'rahle snežne plohe', icon: '🌨️' },
  86: { text: 'snežne plohe', icon: '🌨️' },
  95: { text: 'nevihta', icon: '⛈️' },
  96: { text: 'nevihta s točo', icon: '⛈️' },
  99: { text: 'nevihta z močno točo', icon: '⛈️' },
}

/** The label of a weather code; a code we don't know (or none) still gets a sensible text. */
export function weatherLabel(code: number | null): { text: string; icon: string } {
  return (code !== null && WEATHER_LABELS[code]) || { text: 'ni podatka o vremenu', icon: '❔' }
}
