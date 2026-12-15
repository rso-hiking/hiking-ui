import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { fetchTrails, searchTrails } from '../api/catalog'
import { ApiError } from '../api/http'
import { fetchWishlist, setWished } from '../api/profiles'
import { useCurrentUser } from '../auth/userContext'
import TrailFilterForm from '../components/TrailFilterForm'
import TrailList from '../components/TrailList'
import TrailMap from '../components/TrailMap'
import { filtersFromParams, filtersToParams } from '../trailFilters'
import type { GeoPoint, Trail, TrailFilters } from '../types/trail'

const DEFAULT_RADIUS_KM = 30

/** The answer to one search, and which search (URL query) it was for. */
interface SearchResult {
  query: string
  trails: Trail[]
  error: string | null
}

export default function TrailsPage() {
  const { userId } = useCurrentUser()

  // The active search lives in the page's URL (/?difficulty=hard&maxLengthKm=10), so a refresh,
  // the Back button and a shared link all keep it. `query` is that part of the URL as a string.
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.toString()

  // The form's values: entered, but not searched for yet. Both the form and the map change
  // them (a click on the map picks the point), so they live here, in their common parent.
  const [draft, setDraft] = useState<TrailFilters>(() => filtersFromParams(searchParams))

  // When the search in the URL changes (Search button, Back/Forward, the "Poti" link), the
  // form shows that search again. This is React's recommended way to reset state when a value
  // changes: remember the value from the last render and compare while rendering.
  const [draftQuery, setDraftQuery] = useState(query)
  if (query !== draftQuery) {
    setDraftQuery(query)
    setDraft(filtersFromParams(searchParams))
  }

  const [result, setResult] = useState<SearchResult | null>(null)
  // The answer for the search that's in the URL now; null while it is still loading.
  // Computed while rendering instead of kept in a separate "loading" state, so the two can
  // never disagree.
  const current = result !== null && result.query === query ? result : null

  const [regions, setRegions] = useState<string[]>([])
  const [wished, setWishedIds] = useState<Set<string>>(new Set())
  const [wishError, setWishError] = useState<string | null>(null)

  // Search whenever the search in the URL changes (and once when the page appears).
  useEffect(() => {
    // If the search changes again (or the page goes away) before the answer arrives, cancel
    // the request and ignore its result: an old, slow answer must not replace a newer one.
    // (In dev, React's StrictMode also runs every effect twice on purpose; this covers that.)
    const controller = new AbortController()

    searchTrails(filtersFromParams(new URLSearchParams(query)), controller.signal)
      .then((trails) => setResult({ query, trails, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        // The API's error codes are stable, so the UI decides by the code (the message is
        // English and meant for developers).
        const error =
          err instanceof ApiError && err.code === 'VALIDATION_ERROR'
            ? 'Iskanje ni uspelo: filtri niso veljavni.'
            : 'Poti trenutno ni mogoče naložiti. Poskusite znova kasneje.'
        setResult({ query, trails: [], error })
      })

    return () => controller.abort()
  }, [query])

  // Options for the region dropdown: the regions of all trails. The catalog has no "list
  // regions" endpoint, so we ask for all trails once. Fine for dozens of trails; with
  // thousands, the catalog should get a small GET /regions endpoint instead.
  useEffect(() => {
    const controller = new AbortController()
    fetchTrails(controller.signal)
      .then((all) => {
        const unique = [...new Set(all.map((trail) => trail.region))]
        setRegions(unique.sort((a, b) => a.localeCompare(b, 'sl')))
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.warn('regions unavailable', err)
      })
    return () => controller.abort()
  }, [])

  // The current user's wishlist, from the profiles service; reloaded when the user changes.
  // If profiles is down, the trail list still works, just with empty stars
  // (one failing service doesn't take the whole page down).
  useEffect(() => {
    const controller = new AbortController()
    fetchWishlist(userId, controller.signal)
      .then((items) => setWishedIds(new Set(items.map((i) => i.trailId))))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.warn('wishlist unavailable', err)
      })
    return () => controller.abort()
  }, [userId])

  async function toggleWish(trailId: string) {
    const nowWished = !wished.has(trailId)
    try {
      await setWished(userId, trailId, nowWished)
      setWishError(null)
      setWishedIds((current) => {
        const next = new Set(current)
        if (nowWished) next.add(trailId)
        else next.delete(trailId)
        return next
      })
    } catch (err) {
      console.error(err)
      setWishError('Seznama želenih poti trenutno ni mogoče spremeniti.')
    }
  }

  // "Išči": put the form's values into the URL. The URL change makes the effect above search.
  function search() {
    setSearchParams(filtersToParams(draft))
  }

  function reset() {
    // setDraft too: if the URL has no filters already, it doesn't change, so the form
    // wouldn't be reset by the URL alone.
    setDraft({})
    setSearchParams({})
  }

  // A click on the map: that point becomes the centre of "near a point" (not searched yet).
  function pickPoint(point: GeoPoint) {
    setDraft((current) => ({
      ...current,
      near: { ...point, radiusKm: current.near?.radiusKm ?? DEFAULT_RADIUS_KM },
    }))
  }

  return (
    <div className="trails-page">
      <TrailFilterForm
        value={draft}
        regions={regions}
        onChange={setDraft}
        onSearch={search}
        onReset={reset}
      />
      <section>
        <h2>Poti {current && !current.error && `(${current.trails.length})`}</h2>
        {wishError && <p className="error">{wishError}</p>}
        {current === null ? (
          <p>Nalaganje poti …</p>
        ) : current.error ? (
          <p className="error">{current.error}</p>
        ) : (
          <TrailList trails={current.trails} wished={wished} onToggleWish={toggleWish} />
        )}
      </section>
      {/* The map shows the last answer, also while a new search loads, so the pins don't flicker. */}
      <TrailMap trails={result?.trails ?? []} near={draft.near} onPick={pickPoint} />
    </div>
  )
}
