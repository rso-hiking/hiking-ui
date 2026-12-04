import { useEffect, useState } from 'react'
import { fetchTrails } from '../api/catalog'
import TrailList from '../components/TrailList'
import TrailMap from '../components/TrailMap'
import type { Trail } from '../types/trail'

export default function TrailsPage() {
  const [trails, setTrails] = useState<Trail[]>([])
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

  if (loading) return <p>Nalaganje poti …</p>
  if (error) return <p className="error">{error}</p>

  return (
    <div className="trails-page">
      <section>
        <h2>Poti ({trails.length})</h2>
        <TrailList trails={trails} />
      </section>
      <TrailMap trails={trails} />
    </div>
  )
}
