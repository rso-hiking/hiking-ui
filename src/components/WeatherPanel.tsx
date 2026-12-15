import { useEffect, useState } from 'react'
import { ApiError } from '../api/http'
import { fetchForecast } from '../api/weather'
import { formatNumber, todayIsoDate, weatherLabel } from '../labels'
import type { GeoPoint } from '../types/trail'
import type { DailyForecast, Forecast } from '../types/weather'

const NO_DATA = 'ni podatka'

/** The answer for one day, and which day it was for (the same idea as SearchResult in
 * TrailsPage): when the user picks another day, the old answer is simply not shown. */
interface ForecastResult {
  day: string
  forecast: Forecast | null
  error: string | null
}

/** "What will the weather be at this point?" for a day the user picks (today by default).
 * Its own box with its own error message: if the weather service is down, only this box says
 * so, and the rest of the trail page keeps working. */
export default function WeatherPanel({ point }: { point: GeoPoint }) {
  const { lat, lon } = point
  // The picked day as YYYY-MM-DD (the value format of <input type="date">); "" if cleared.
  const [day, setDay] = useState(todayIsoDate)
  const [result, setResult] = useState<ForecastResult | null>(null)
  // The answer for the day picked now; null while it is still loading.
  const current = result !== null && result.day === day ? result : null

  // Load the forecast whenever the day changes (and once when the box appears).
  useEffect(() => {
    if (!day) return
    // Cancel the request if the day changes again before the answer arrives, so an old, slow
    // answer can't replace a newer one (same pattern as on the other pages).
    const controller = new AbortController()
    fetchForecast({ lat, lon }, day, controller.signal)
      .then((forecast) => setResult({ day, forecast, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        // 503 WEATHER_UNAVAILABLE: the weather service runs, but Open-Meteo doesn't answer.
        // Anything else (e.g. 502 from the proxy): the weather service itself is not reachable.
        const error =
          err instanceof ApiError && err.code === 'WEATHER_UNAVAILABLE'
            ? 'Vir vremenske napovedi se trenutno ne odziva. Poskusite znova kasneje.'
            : 'Vremenske napovedi trenutno ni mogoče naložiti.'
        setResult({ day, forecast: null, error })
      })
    return () => controller.abort()
  }, [lat, lon, day])

  return (
    <section className="panel">
      <h2>Vremenska napoved</h2>
      <p className="hint">Za izhodišče poti.</p>
      <label className="weather-day">
        Dan
        {/* min: the picker doesn't offer past days. No max on purpose: how far ahead a forecast
            exists is the weather service's setting, and it answers "not available" itself. */}
        <input
          type="date"
          value={day}
          min={todayIsoDate()}
          onChange={(event) => setDay(event.target.value)}
        />
      </label>
      {!day ? (
        <p className="hint">Izberite dan.</p>
      ) : current === null ? (
        <p>Nalaganje napovedi …</p>
      ) : current.forecast ? (
        <ForecastDetails forecast={current.forecast} />
      ) : (
        <p className="error">{current.error}</p>
      )}
    </section>
  )
}

function ForecastDetails({ forecast }: { forecast: Forecast }) {
  const daily = forecast.forecast
  // available: false = the day is in the past or too far ahead. Not an error: the service
  // answered normally, there is just no forecast for that day (yet).
  if (!forecast.available || daily === null) {
    return (
      <p className="hint">
        Za ta dan napoved ni na voljo. Napoved je na voljo od danes do približno dveh tednov
        vnaprej.
      </p>
    )
  }

  const label = weatherLabel(daily.weatherCode)
  return (
    <>
      <p className="weather-summary">
        <span className="weather-icon" aria-hidden="true">
          {label.icon}
        </span>{' '}
        {label.text}
      </p>
      <dl className="trail-facts">
        <dt>Temperatura</dt>
        <dd>{temperatureText(daily)}</dd>
        <dt>Padavine</dt>
        <dd>{precipitationText(daily)}</dd>
        <dt>Veter</dt>
        <dd>
          {daily.windMaxKmh === null ? NO_DATA : `do ${formatNumber(daily.windMaxKmh, 0)} km/h`}
        </dd>
      </dl>
      <p className="hint">
        {/* Open-Meteo's data licence (CC BY 4.0) asks for a credit, like the OSM map tiles. */}
        Vir:{' '}
        {forecast.source === 'open-meteo' ? (
          <a href="https://open-meteo.com/">Open-Meteo.com</a>
        ) : (
          forecast.source
        )}
        {forecast.fetchedAt && `, osveženo ${formatFetchedAt(forecast.fetchedAt)}`}
      </p>
    </>
  )
}

/** "od −4 °C do 2 °C" */
function temperatureText(daily: DailyForecast): string {
  if (daily.tempMinC === null || daily.tempMaxC === null) return NO_DATA
  return `od ${formatNumber(daily.tempMinC, 0)} °C do ${formatNumber(daily.tempMaxC, 0)} °C`
}

/** "1,2 mm, verjetnost 40 %"; either part may be missing. */
function precipitationText(daily: DailyForecast): string {
  const parts: string[] = []
  if (daily.precipitationMm !== null) parts.push(`${formatNumber(daily.precipitationMm)} mm`)
  if (daily.precipitationProbabilityPct !== null) {
    parts.push(`verjetnost ${daily.precipitationProbabilityPct} %`)
  }
  return parts.length > 0 ? parts.join(', ') : NO_DATA
}

/** The API sends UTC ("2026-12-15T09:02:00Z"); the browser shows it in local time: "15. 12. 26, 10:02". */
function formatFetchedAt(iso: string): string {
  return new Date(iso).toLocaleString('sl-SI', { dateStyle: 'short', timeStyle: 'short' })
}
