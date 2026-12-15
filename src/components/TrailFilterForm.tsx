import type { FormEvent } from 'react'
import { DIFFICULTY_LABELS, formatDuration } from '../labels'
import type { Difficulty, TrailFilters } from '../types/trail'

// Choices of the two number dropdowns, in the API's units (minutes, km).
const DURATION_OPTIONS = [60, 120, 180, 240, 360, 480]
const RADIUS_OPTIONS = [5, 10, 20, 30, 50, 100]

interface Props {
  /** The filters as entered so far (not searched for yet). */
  value: TrailFilters
  /** Regions offered in the dropdown. */
  regions: string[]
  onChange: (value: TrailFilters) => void
  onSearch: () => void
  onReset: () => void
}

/** The search form. It is "controlled": it shows `value` and reports every change through
 * onChange, but keeps no state of its own. The page owns that state, because the map changes
 * it too (a click on the map picks the point for "near a point"). */
export default function TrailFilterForm({ value, regions, onChange, onSearch, onReset }: Props) {
  const near = value.near

  function submit(event: FormEvent) {
    event.preventDefault() // a form's default action reloads the page; we search instead
    onSearch()
  }

  return (
    <form className="panel form trail-filters" onSubmit={submit}>
      <label>
        Regija
        <select
          value={value.region ?? ''}
          onChange={(e) => onChange({ ...value, region: e.target.value || undefined })}
        >
          <option value="">vse regije</option>
          {withCurrent(regions, value.region).map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </label>

      <label>
        Zahtevnost
        <select
          value={value.difficulty ?? ''}
          onChange={(e) =>
            onChange({ ...value, difficulty: (e.target.value || undefined) as Difficulty | undefined })
          }
        >
          <option value="">vse</option>
          {Object.entries(DIFFICULTY_LABELS).map(([difficulty, label]) => (
            <option key={difficulty} value={difficulty}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Največja dolžina (km)
        {/* step="any": any decimal is fine (the default step of 1 would reject 2.5) */}
        <input
          type="number"
          min={0.1}
          step="any"
          placeholder="brez omejitve"
          value={value.maxLengthKm ?? ''}
          onChange={(e) => onChange({ ...value, maxLengthKm: numberOrUndefined(e.target.value) })}
        />
      </label>

      <label>
        Največ vzpona (m)
        {/* default step 1: whole metres only, like the API (maxAscentM is an integer) */}
        <input
          type="number"
          min={0}
          placeholder="brez omejitve"
          value={value.maxAscentM ?? ''}
          onChange={(e) => onChange({ ...value, maxAscentM: numberOrUndefined(e.target.value) })}
        />
      </label>

      <label>
        Čas hoje
        <select
          value={value.maxDurationMin ?? ''}
          onChange={(e) => onChange({ ...value, maxDurationMin: numberOrUndefined(e.target.value) })}
        >
          <option value="">vseeno</option>
          {withCurrent(DURATION_OPTIONS, value.maxDurationMin).map((minutes) => (
            <option key={minutes} value={minutes}>
              do {formatDuration(minutes)}
            </option>
          ))}
        </select>
      </label>

      {/* second row: the point search and the buttons */}
      <div className="trail-filters-bottom">
        <fieldset className="near-filter">
          <legend>Blizu točke</legend>
          {near ? (
            <div className="near-filter-row">
              <select
                aria-label="Polmer"
                value={near.radiusKm}
                onChange={(e) => onChange({ ...value, near: { ...near, radiusKm: Number(e.target.value) } })}
              >
                {withCurrent(RADIUS_OPTIONS, near.radiusKm).map((km) => (
                  <option key={km} value={km}>
                    do {km} km
                  </option>
                ))}
              </select>
              <span>
                od {near.lat.toFixed(4)}, {near.lon.toFixed(4)}
              </span>
              <button
                type="button"
                className="link-button"
                onClick={() => onChange({ ...value, near: undefined })}
              >
                počisti
              </button>
            </div>
          ) : (
            <span className="hint">Kliknite na zemljevid, da izberete točko.</span>
          )}
        </fieldset>

        <div className="form-actions">
          <button type="submit">Išči</button>
          <button type="button" className="secondary-button" onClick={onReset}>
            Ponastavi
          </button>
        </div>
      </div>
    </form>
  )
}

/** "" (field emptied) -> undefined, anything else -> a number. */
function numberOrUndefined(text: string): number | undefined {
  return text === '' ? undefined : Number(text)
}

/** Dropdown options plus the current value if it isn't one of them (it can come from a
 * hand-edited URL), so the dropdown always shows what is really being searched for. */
function withCurrent<T>(options: T[], current: T | undefined): T[] {
  return current === undefined || options.includes(current) ? options : [...options, current]
}
