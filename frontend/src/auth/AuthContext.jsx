import { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    authApi.me()
      .then(response => setAccount(response.data || null))
      .catch(() => {
        setAccount(null)
        setSessionError('Could not verify your account session. Please check that the backend is running.')
      })
      .finally(() => setLoading(false))
  }, [])

  const signIn = async credentials => {
    const response = await authApi.login(credentials)
    setAccount(response.data)
    return response.data
  }

  const signUp = async details => {
    const response = await authApi.register(details)
    setAccount(response.data)
    return response.data
  }

  const signOut = async () => {
    await authApi.logout()
    setAccount(null)
  }

  return (
    <AuthContext.Provider value={{ account, loading, sessionError, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
