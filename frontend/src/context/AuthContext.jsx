import { createContext, useContext, useState } from 'react'
import { loginUser, logoutUser, registerUser } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('token'))

  const login = async (credentials) => {
    const data = await loginUser(credentials)
    sessionStorage.setItem('token', data.access_token)
    setToken(data.access_token)
    return data
  }

  const register = async (payload) => {
    return registerUser(payload)
  }

  const logout = async () => {
    try {
      await logoutUser()
    } finally {
      sessionStorage.clear()
      setToken(null)
    }
  }

  const clearSession = () => {
    sessionStorage.clear()
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, isAuthenticated: !!token, login, register, logout, clearSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
