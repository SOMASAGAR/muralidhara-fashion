import {
  useEffect,
  useState,
} from 'react'

import {
  getCSRFToken,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
} from '../api/auth'

import { clearAccessToken } from '../api/token'
import AuthContext from './authContext'

// Prevent overlapping session initialization
let authInitializationPromise = null

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Recover an existing customer session
  useEffect(() => {
    let cancelled = false

    // Handle expired customer sessions
    const handleSessionExpired = () => {
      clearAccessToken()
      setUser(null)
    }

    window.addEventListener(
      'auth:session-expired',
      handleSessionExpired
    )

    const initializeAuth = async () => {
      if (!authInitializationPromise) {
        authInitializationPromise = (async () => {
          try {
            await getCSRFToken()
            await refreshAccessToken()

            const currentUser = await getCurrentUser()

            return currentUser
          } catch {
            clearAccessToken()
            return null
          }
        })().finally(() => {
          authInitializationPromise = null
        })
      }

      try {
        const currentUser = await authInitializationPromise

        if (!cancelled) {
          setUser(currentUser)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    return () => {
      cancelled = true

      window.removeEventListener(
        'auth:session-expired',
        handleSessionExpired
      )
    }
  }, [])

  // Customer login
  const login = async (credentials) => {
    await getCSRFToken()

    const response = await loginUser(credentials)

    setUser(response.user)

    return response
  }

    // Customer logout
  const logout = async () => {
    await getCSRFToken()
    await logoutUser()

    setUser(null)
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
