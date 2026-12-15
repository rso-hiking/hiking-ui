import { Link } from 'react-router'
import { DIFFICULTY_LABELS, formatDuration } from '../labels'
import type { Trail } from '../types/trail'

interface Props {
  trails: Trail[]
  // Optional wishlist support (from the profiles service). Without it, no star buttons.
  wished?: Set<string>
  onToggleWish?: (trailId: string) => void
}

export default function TrailList({ trails, wished, onToggleWish }: Props) {
  if (trails.length === 0) {
    return <p>Nobena pot ne ustreza iskanju.</p>
  }

  return (
    <ul className="trail-list">
      {/* key: lets React tell the items apart when the list changes */}
      {trails.map((trail) => {
        const isWished = wished?.has(trail.id) ?? false
        return (
          <li key={trail.id} className="trail-card">
            <div className="trail-card-head">
              <h3>
                <Link to={`/poti/${trail.id}`}>{trail.name}</Link>
              </h3>
              {onToggleWish && (
                <button
                  className={`wish-button${isWished ? ' wished' : ''}`}
                  title={isWished ? 'Odstrani z želenih poti' : 'Dodaj med želene poti'}
                  aria-pressed={isWished}
                  onClick={() => onToggleWish(trail.id)}
                >
                  {isWished ? '★' : '☆'}
                </button>
              )}
            </div>
            <p className="trail-region">{trail.region}</p>
            <p>
              {trail.lengthKm} km · {trail.ascentM} m vzpona · {formatDuration(trail.durationMin)} ·{' '}
              {DIFFICULTY_LABELS[trail.difficulty]}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
