import { createContext, useContext } from 'react'

// TEMPORARY (until Keycloak login in Phase 3): the user is picked from a list of demo users
// and sent to the backends in the X-User-Id header. Phase 3 replaces this with a real login;
// the gateway then sets X-User-Id from the verified token, and nobody can pick someone else.
// (The components are in UserProvider.tsx; this file holds only non-component code, so React
// Fast Refresh keeps working.)

export const DEMO_USERS = ['ana', 'bor', 'cene'] as const

export const STORAGE_KEY = 'hiking.demoUser'

export interface CurrentUser {
  userId: string
  setUserId: (id: string) => void
}

export const CurrentUserContext = createContext<CurrentUser | null>(null)

export function useCurrentUser(): CurrentUser {
  const value = useContext(CurrentUserContext)
  if (!value) throw new Error('useCurrentUser must be used inside <CurrentUserProvider>')
  return value
}
