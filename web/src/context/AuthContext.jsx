import { createContext, useContext, useEffect, useState } from 'react'
import { api, clearToken, getToken, setToken } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getToken()))
  const [checking, setChecking] = useState(Boolean(getToken()))

  useEffect(() => {
    let cancelled = false
    if (!getToken()) {
      setChecking(false)
      return undefined
    }

    api.me()
      .then((profile) => {
        if (cancelled) return
        setUser(profile)
        setIsAuthenticated(true)
      })
      .catch(() => {
        if (cancelled) return
        clearToken()
        setUser(null)
        setIsAuthenticated(false)
      })
      .finally(() => {
        if (!cancelled) setChecking(false)
      })

    return () => { cancelled = true }
  }, [])

  async function signIn(username, password, remember = false) {
    try {
      const result = await api.login(username, password)
      setToken(result.token, remember)
      setUser(result.user)
      setIsAuthenticated(true)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  }

  async function signOut() {
    try {
      await api.logout()
    } catch {
      // Sesi lokal tetap dihapus walau backend tidak bisa dihubungi.
    }
    clearToken()
    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, checking, user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider.')
  return context
}
