import { useEffect, useState } from 'react'
import { fetchTrails } from '../api/catalog'
import { fetchWishlist, setWished } from '../api/profiles'
import { useCurrentUser } from '../auth/userContext'
import TrailList from '../components/TrailList'
import TrailMap from '../components/TrailMap'
import type { Trail } from '../types/trail'

export default function TrailsPage() {
  const { userId } = useCurrentUser()
  const [trails, setTrails] = useState<Trail[]>([])
  const [wished, setWishedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load the trails once, when the page appears ([] = run only after the first render).
  useEffect(() => {
    // If the page goes away before the response arrives, cancel the request and ignore
    // the result. (In dev, React's StrictMode mounts the page twice on purpose, so this
    // also prevents a double request from setting state twice.)
    const controller = new AbortController()

    fetchTrails(controller.signal)
      .then((data) => setTrails(data))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          console.error(err)
          setError('Poti trenutno ni mogoče naložiti. Poskusite znova kasneje.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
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
      setWishedIds((current) => {
        const next = new Set(current)
        if (nowWished) next.add(trailId)
        else next.delete(trailId)
        return next
      })
    } catch (err) {
      console.error(err)
      setError('Seznama želenih poti trenutno ni mogoče spremeniti.')
    }
  }

  if (loading) return <p>Nalaganje poti …</p>
  if (error && trails.length === 0) return <p className="error">{error}</p>

  return (
    <div className="trails-page">
      <section>
        <h2>Poti ({trails.length})</h2>
        {error && <p className="error">{error}</p>}
        <TrailList trails={trails} wished={wished} onToggleWish={toggleWish} />
      </section>
      <TrailMap trails={trails} />
    </div>
  )
}
