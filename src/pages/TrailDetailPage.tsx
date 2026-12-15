import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { fetchTrail, trailGeoJsonUrl } from '../api/catalog'
import { ApiError } from '../api/http'
import { fetchWishlist, setWished } from '../api/profiles'
import { useCurrentUser } from '../auth/userContext'
import TrackMap from '../components/TrackMap'
import WeatherPanel from '../components/WeatherPanel'
import { DIFFICULTY_LABELS, formatDuration } from '../labels'
import type { TrailDetail } from '../types/trail'

export default function TrailDetailPage() {
  // The :trailId part of the route /poti/:trailId (see App.tsx).
  const { trailId = '' } = useParams()
  // key={trailId}: another trail gives a brand-new view with fresh state (no old trail or
  // error left over), the same idea as in ProfilePage.
  return <TrailDetailView key={trailId} trailId={trailId} />
}

function TrailDetailView({ trailId }: { trailId: string }) {
  const { userId } = useCurrentUser()
  const [trail, setTrail] = useState<TrailDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [wished, setWishedState] = useState(false)
  const [wishError, setWishError] = useState<string | null>(null)

  // Load the trail (with its track) from the catalog.
  useEffect(() => {
    const controller = new AbortController()
    fetchTrail(trailId, controller.signal)
      .then((data) => setTrail(data))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        // 404 TRAIL_NOT_FOUND = no trail with this id; 422 VALIDATION_ERROR = the id in the URL
        // isn't even a valid id. For the user both mean "this trail doesn't exist".
        // Anything else means the catalog has a problem.
        const missing =
          err instanceof ApiError &&
          (err.code === 'TRAIL_NOT_FOUND' || err.code === 'VALIDATION_ERROR')
        setError(
          missing ? 'Ta pot ne obstaja.' : 'Poti trenutno ni mogoče naložiti. Poskusite znova kasneje.',
        )
      })
    return () => controller.abort()
  }, [trailId])

  // Is this trail on the current user's wishlist? (profiles service; if it's down, the star
  // just stays empty and the rest of the page works.)
  useEffect(() => {
    const controller = new AbortController()
    fetchWishlist(userId, controller.signal)
      .then((items) => setWishedState(items.some((item) => item.trailId === trailId)))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.warn('wishlist unavailable', err)
      })
    return () => controller.abort()
  }, [userId, trailId])

  async function toggleWish() {
    try {
      await setWished(userId, trailId, !wished)
      setWishedState(!wished)
      setWishError(null)
    } catch (err) {
      console.error(err)
      setWishError('Seznama želenih poti trenutno ni mogoče spremeniti.')
    }
  }

  if (error) {
    return (
      <div className="trail-detail">
        <BackLink />
        <p className="error">{error}</p>
      </div>
    )
  }
  if (!trail) return <p>Nalaganje poti …</p>

  return (
    <div className="trail-detail">
      <BackLink />
      <div className="trail-detail-head">
        <h2>{trail.name}</h2>
        <button
          className={`wish-button${wished ? ' wished' : ''}`}
          title={wished ? 'Odstrani z želenih poti' : 'Dodaj med želene poti'}
          aria-pressed={wished}
          onClick={toggleWish}
        >
          {wished ? '★' : '☆'}
        </button>
      </div>
      <p className="trail-region">{trail.region}</p>
      {wishError && <p className="error">{wishError}</p>}

      <div className="trail-detail-body">
        {/* Left column: the facts, then the weather; the map on the right. */}
        <div className="trail-detail-side">
          <section className="panel">
            <dl className="trail-facts">
              <dt>Zahtevnost</dt>
              <dd>{DIFFICULTY_LABELS[trail.difficulty]}</dd>
              <dt>Dolžina</dt>
              <dd>{trail.lengthKm} km</dd>
              <dt>Vzpon</dt>
              <dd>{trail.ascentM} m</dd>
              <dt>Spust</dt>
              <dd>{trail.descentM} m</dd>
              <dt>Čas hoje</dt>
              <dd>
                {formatDuration(trail.durationMin)}{' '}
                <span className="hint">(v eno smer, brez postankov)</span>
              </dd>
              <dt>Izhodišče</dt>
              <dd>
                {trail.startPoint.lat.toFixed(4)}, {trail.startPoint.lon.toFixed(4)}
              </dd>
            </dl>
            {/* `download`: the browser saves the file instead of showing it. It works because the
                link is on our own origin (/api/catalog/...). */}
            <a href={trailGeoJsonUrl(trail.id)} download={`${trail.name}.geojson`}>
              Prenesi sled (GeoJSON)
            </a>
            <p className="hint">Datoteko lahko odprete npr. v geojson.io ali QGIS.</p>
          </section>
          <WeatherPanel point={trail.startPoint} />
        </div>
        <TrackMap track={trail.track} />
      </div>
    </div>
  )
}

/** "Back" to the trail list. If we came from inside the app, go one step back in the browser
 * history: that returns to the list WITH its filters (they live in the URL). If this page was
 * opened directly (a shared link, a new tab), there is no list to go back to, so link to it. */
function BackLink() {
  const location = useLocation()
  const navigate = useNavigate()
  // React Router documents that the first page opened in a tab always has the key "default".
  if (location.key === 'default') {
    return (
      <Link to="/" className="back-link">
        ← Vse poti
      </Link>
    )
  }
  return (
    <button className="back-link" onClick={() => navigate(-1)}>
      ← Nazaj
    </button>
  )
}
