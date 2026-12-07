import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { ApiError, AUTH_EVENT, fetchMe, getTokens, logout as endSession, setTokens, type Supporter } from '../services/api'

interface AuthState {
  /** undefined while checking, null when signed out */
  supporter: Supporter | null | undefined
  isSignedIn: boolean
  setSupporter: (s: Supporter) => void
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

/** A login without a supporter profile (e.g. a staff account) can't use the dashboard. */
function afterError(err: unknown) {
  if (err instanceof ApiError && err.status === 404) setTokens(null)
  return getTokens() ? undefined : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [supporter, setSupporter] = useState<Supporter | null | undefined>(() => (getTokens() ? undefined : null))

  useEffect(() => {
    let active = true
    const sync = () => {
      if (!getTokens()) {
        setSupporter(null)
        return
      }
      fetchMe()
        .then((s) => active && setSupporter(s))
        .catch((err) => active && setSupporter(afterError(err)))
    }
    sync()
    const onStorage = (e: StorageEvent) => e.key === 'sn.auth' && sync()
    window.addEventListener(AUTH_EVENT, sync)
    window.addEventListener('storage', onStorage)
    return () => {
      active = false
      window.removeEventListener(AUTH_EVENT, sync)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const logout = useCallback(() => {
    endSession()
    setSupporter(null)
  }, [])

  return (
    <AuthContext.Provider value={{ supporter, isSignedIn: Boolean(supporter), setSupporter, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
