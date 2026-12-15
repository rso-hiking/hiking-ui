import type {
  CompletedHike,
  CompletedHikeInput,
  Profile,
  ProfileInput,
  WishlistItem,
} from '../types/profile'

// Same idea as api/catalog.ts: same-origin /api/profiles/..., forwarded by the Vite dev proxy
// (npm run dev) or nginx (Docker image), later by the gateway.
const PROFILES_API = '/api/profiles'

async function call(userId: string, path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(`${PROFILES_API}${path}`, {
    ...init,
    headers: {
      'X-User-Id': userId,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  })
  return response
}

/** The API's error shape is {code, message}; show the message when there is one. */
async function fail(response: Response): Promise<never> {
  let message = `Profiles API responded with HTTP ${response.status}`
  try {
    const body = await response.json()
    if (typeof body?.message === 'string') message = body.message
  } catch {
    // not JSON: keep the generic message
  }
  throw new Error(message)
}

/** My profile, or null if I haven't created one yet (HTTP 404). */
export async function fetchProfile(userId: string, signal?: AbortSignal): Promise<Profile | null> {
  const response = await call(userId, '/me/profile', { signal })
  if (response.status === 404) return null
  if (!response.ok) return fail(response)
  return (await response.json()) as Profile
}

export async function saveProfile(userId: string, profile: ProfileInput): Promise<Profile> {
  const response = await call(userId, '/me/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  })
  if (!response.ok) return fail(response)
  return (await response.json()) as Profile
}

export async function fetchWishlist(userId: string, signal?: AbortSignal): Promise<WishlistItem[]> {
  const response = await call(userId, '/me/wishlist', { signal })
  if (!response.ok) return fail(response)
  return (await response.json()) as WishlistItem[]
}

export async function setWished(userId: string, trailId: string, wished: boolean): Promise<void> {
  const response = await call(userId, `/me/wishlist/${trailId}`, {
    method: wished ? 'PUT' : 'DELETE',
  })
  if (!response.ok) return fail(response)
}

export async function fetchHikes(userId: string, signal?: AbortSignal): Promise<CompletedHike[]> {
  const response = await call(userId, '/me/hikes', { signal })
  if (!response.ok) return fail(response)
  return (await response.json()) as CompletedHike[]
}

export async function logHike(userId: string, hike: CompletedHikeInput): Promise<CompletedHike> {
  const response = await call(userId, '/me/hikes', {
    method: 'POST',
    body: JSON.stringify(hike),
  })
  if (!response.ok) return fail(response)
  return (await response.json()) as CompletedHike
}
