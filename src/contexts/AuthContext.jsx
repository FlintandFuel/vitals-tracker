import { createContext, useContext, useEffect, useState } from 'react'
import {
  subscribeToAuthUser,
  subscribeToOrgUser,
  signInWithGoogle,
  signOutStaff,
} from '../services/authService'

// Exported so DemoAuthProvider (src/demo/) can supply fixed demo values
// through the same context, without every page needing to know whether
// it's rendering inside a real session or a demo one.
export const AuthContext = createContext(null)

/**
 * All auth logic lives behind this one provider (PART 3) so switching
 * sign-in providers, or adding Mode B's shared-tablet flow, is a change
 * here rather than a rework of every screen that reads `useAuth()`.
 */
export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(undefined) // undefined = still checking
  const [orgUser, setOrgUser] = useState(undefined)

  useEffect(() => {
    return subscribeToAuthUser((user) => {
      setAuthUser(user)
      if (!user) setOrgUser(null)
    })
  }, [])

  useEffect(() => {
    if (!authUser) return undefined
    setOrgUser(undefined)
    return subscribeToOrgUser(authUser.uid, setOrgUser)
  }, [authUser])

  const value = {
    // Still resolving initial auth state or the org user document.
    loading: authUser === undefined || (authUser && orgUser === undefined),
    authUser: authUser || null,
    // The org user document: name, email, role, active. Null once we know
    // there isn't one (PART 3's "you don't have access yet" screen).
    orgUser: orgUser || null,
    hasAccess: Boolean(orgUser && orgUser.active),
    isManager: Boolean(orgUser && orgUser.active && orgUser.role === 'manager'),
    signInWithGoogle,
    signOut: signOutStaff,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
