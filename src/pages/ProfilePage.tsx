import { useEffect, useState, type FormEvent } from 'react'
import { fetchTrails } from '../api/catalog'
import {
  fetchHikes,
  fetchProfile,
  fetchWishlist,
  logHike,
  saveProfile,
  setWished,
} from '../api/profiles'
import { useCurrentUser } from '../auth/userContext'
import { DIFFICULTY_LABELS } from '../labels'
import type {
  CompletedHike,
  ExperienceLevel,
  FitnessLevel,
  ProfileInput,
  WishlistItem,
} from '../types/profile'
import type { Difficulty, Trail } from '../types/trail'

const FITNESS_LABELS: Record<FitnessLevel, string> = {
  low: 'slaba',
  moderate: 'srednja',
  high: 'odlična',
}
const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'začetnik',
  intermediate: 'izkušen',
  expert: 'zelo izkušen',
}

const EMPTY_PROFILE: ProfileInput = {
  displayName: '',
  fitness: 'moderate',
  experience: 'beginner',
  maxDailyHours: null,
  preferredDifficulty: null,
  gear: [],
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h} h ${m} min` : `${m} min`
}

export default function ProfilePage() {
  const { userId } = useCurrentUser()
  // key={userId}: switching user gives a brand-new ProfileView with fresh state
  // (loading again, no old error or form values), instead of resetting state by hand.
  return <ProfileView key={userId} userId={userId} />
}

function ProfileView({ userId }: { userId: string }) {
  const [form, setForm] = useState<ProfileInput>(EMPTY_PROFILE)
  const [gearText, setGearText] = useState('')
  const [isNew, setIsNew] = useState(false)
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])
  const [hikes, setHikes] = useState<CompletedHike[]>([])
  const [trails, setTrails] = useState<Trail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const [hikeTrail, setHikeTrail] = useState('')
  const [hikeDate, setHikeDate] = useState(today())
  const [hikeMinutes, setHikeMinutes] = useState(120)
  const [hikeNote, setHikeNote] = useState('')

  // Load everything for this user once (a different user = a new ProfileView, see above).
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    // Two services, called in parallel: profiles for my data, catalog for trail names.
    // The page still works (without names) if the catalog is down.
    Promise.all([
      fetchProfile(userId, signal),
      fetchWishlist(userId, signal),
      fetchHikes(userId, signal),
      fetchTrails(signal).catch(() => [] as Trail[]),
    ])
      .then(([profile, wished, done, allTrails]) => {
        setIsNew(profile === null)
        const loaded = profile ?? { ...EMPTY_PROFILE, displayName: userId }
        setForm(loaded)
        setGearText(loaded.gear.join(', '))
        setWishlist(wished)
        setHikes(done)
        setTrails(allTrails)
        setHikeTrail((current) => current || allTrails[0]?.id || '')
      })
      .catch((err: unknown) => {
        if (!signal.aborted) {
          console.error(err)
          setError('Profila trenutno ni mogoče naložiti. Poskusite znova kasneje.')
        }
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [userId])

  const trailName = (id: string) => trails.find((t) => t.id === id)?.name ?? `pot ${id.slice(0, 8)}…`

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const gear = gearText.split(',').map((g) => g.trim()).filter(Boolean)
      const result = await saveProfile(userId, { ...form, gear })
      setForm(result)
      setGearText(result.gear.join(', '))
      setIsNew(false)
      setSaved(true)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function onRemoveWish(trailId: string) {
    try {
      await setWished(userId, trailId, false)
      setWishlist((items) => items.filter((i) => i.trailId !== trailId))
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function onLogHike(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const hike = await logHike(userId, {
        trailId: hikeTrail,
        hikedOn: hikeDate,
        durationMin: hikeMinutes,
        note: hikeNote.trim() || null,
      })
      setHikes((list) =>
        [hike, ...list].sort((a, b) => b.hikedOn.localeCompare(a.hikedOn)),
      )
      setHikeNote('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (loading) return <p>Nalaganje profila …</p>

  return (
    <div className="profile-page">
      {error && <p className="error">{error}</p>}

      <section className="panel">
        <h2>Moj profil</h2>
        {isNew && <p className="hint">Profila še nimate. Izpolnite ga in shranite.</p>}
        <form className="form" onSubmit={onSaveProfile}>
          <label>
            Ime
            <input
              required
              maxLength={100}
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            />
          </label>
          <label>
            Telesna pripravljenost
            <select
              value={form.fitness}
              onChange={(e) => setForm({ ...form, fitness: e.target.value as FitnessLevel })}
            >
              {Object.entries(FITNESS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Izkušnje
            <select
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value as ExperienceLevel })}
            >
              {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Največ ur hoje na dan
            <input
              type="number"
              min={0.5}
              max={24}
              step={0.5}
              value={form.maxDailyHours ?? ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxDailyHours: e.target.value === '' ? null : Number(e.target.value),
                })
              }
            />
          </label>
          <label>
            Želena zahtevnost
            <select
              value={form.preferredDifficulty ?? ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  preferredDifficulty: (e.target.value || null) as Difficulty | null,
                })
              }
            >
              <option value="">vseeno</option>
              {Object.entries(DIFFICULTY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Oprema (ločeno z vejicami)
            <input
              value={gearText}
              placeholder="čelna svetilka, palice, čelada"
              onChange={(e) => setGearText(e.target.value)}
            />
          </label>
          <div className="form-actions">
            <button type="submit">Shrani profil</button>
            {saved && <span className="ok">Shranjeno.</span>}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Želene poti ({wishlist.length})</h2>
        {wishlist.length === 0 ? (
          <p className="hint">Poti dodate na seznam z gumbom ☆ na strani Poti.</p>
        ) : (
          <ul className="simple-list">
            {wishlist.map((item) => (
              <li key={item.trailId}>
                <span>{trailName(item.trailId)}</span>
                <button className="link-button" onClick={() => onRemoveWish(item.trailId)}>
                  odstrani
                </button>
              </li>
            ))}
          </ul>
        )}

        <h2>Opravljeni pohodi ({hikes.length})</h2>
        <form className="form form-inline" onSubmit={onLogHike}>
          <select required value={hikeTrail} onChange={(e) => setHikeTrail(e.target.value)}>
            {trails.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            required
            max={today()}
            value={hikeDate}
            onChange={(e) => setHikeDate(e.target.value)}
          />
          <label className="inline-label">
            <input
              type="number"
              required
              min={1}
              max={1440}
              value={hikeMinutes}
              onChange={(e) => setHikeMinutes(Number(e.target.value))}
            />{' '}
            min
          </label>
          <input
            placeholder="opomba (neobvezno)"
            maxLength={1000}
            value={hikeNote}
            onChange={(e) => setHikeNote(e.target.value)}
          />
          <button type="submit" disabled={!hikeTrail}>
            Zabeleži pohod
          </button>
        </form>
        {hikes.length === 0 ? (
          <p className="hint">Še ni zabeleženih pohodov.</p>
        ) : (
          <ul className="simple-list">
            {hikes.map((h) => (
              <li key={h.id}>
                <span>
                  <strong>{h.hikedOn}</strong> · {trailName(h.trailId)} ·{' '}
                  {formatDuration(h.durationMin)}
                  {h.note && <em> · {h.note}</em>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
