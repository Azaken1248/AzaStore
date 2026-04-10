import { useMemo, useState } from 'react'
import {
  getCurrentUser,
  loginWithEmail,
  logoutCurrentUser,
  signupWithEmail,
} from '../services/auth.js'
import { AuthContext } from './auth-context.js'

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(getCurrentUser)

  const login = (credentials) => {
    const result = loginWithEmail(credentials)
    if (result.ok) {
      setCurrentUser(result.user)
    }
    return result
  }

  const signup = (payload) => {
    const result = signupWithEmail(payload)
    if (result.ok) {
      setCurrentUser(result.user)
    }
    return result
  }

  const logout = () => {
    logoutCurrentUser()
    setCurrentUser(null)
  }

  const value = useMemo(() => ({
    currentUser,
    isAuthenticated: Boolean(currentUser?.email),
    login,
    signup,
    logout,
  }), [currentUser])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
