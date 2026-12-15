import { useState, type ReactNode } from 'react'
import { CurrentUserContext, DEMO_USERS, STORAGE_KEY, useCurrentUser } from './userContext'

/** Makes the current (demo) user available to every page via useCurrentUser(). */
export function CurrentUserProvider({ children }: { children: ReactNode }) {
  // Remember the choice across page reloads.
  const [userId, setUserIdState] = useState(
    () => localStorage.getItem(STORAGE_KEY) ?? DEMO_USERS[0],
  )
  const setUserId = (id: string) => {
    localStorage.setItem(STORAGE_KEY, id)
    setUserIdState(id)
  }
  return (
    <CurrentUserContext.Provider value={{ userId, setUserId }}>
      {children}
    </CurrentUserContext.Provider>
  )
}

/** Header picker: switch between demo users. */
export function UserPicker() {
  const { userId, setUserId } = useCurrentUser()
  return (
    <label className="user-picker">
      Uporabnik:{' '}
      <select value={userId} onChange={(e) => setUserId(e.target.value)}>
        {DEMO_USERS.map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
    </label>
  )
}
