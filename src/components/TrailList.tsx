import type { Difficulty, Trail } from '../types/trail'

// API values are English; the UI shows Slovenian labels.
const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'lahka',
  moderate: 'srednje zahtevna',
  hard: 'zahtevna',
}

export default function TrailList({ trails }: { trails: Trail[] }) {
  if (trails.length === 0) {
    return <p>Ni najdenih poti.</p>
  }

  return (
    <ul className="trail-list">
      {/* key: lets React tell the items apart when the list changes */}
      {trails.map((trail) => (
        <li key={trail.id} className="trail-card">
          <h3>{trail.name}</h3>
          <p className="trail-region">{trail.region}</p>
          <p>
            {trail.lengthKm} km · {trail.ascentM} m vzpona · {DIFFICULTY_LABELS[trail.difficulty]}
          </p>
        </li>
      ))}
    </ul>
  )
}
