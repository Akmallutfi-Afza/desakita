import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { demoUsers } from '../data/mockData'

const AuthContext = createContext(null)
const SESSION_KEY = 'desakita_session_v1'
const ACCOUNTS_KEY = 'desakita_accounts_v1'

const readAccounts = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

const stripPassword = (user) => {
  if (!user) return null
  const { password, ...safe } = user
  return safe
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession)

  const login = useCallback((email, password) => {
    const normalized = email.trim().toLowerCase()
    const accounts = [...Object.values(demoUsers), ...readAccounts()]
    const found = accounts.find(
      (account) =>
        account.email.toLowerCase() === normalized && account.password === password,
    )

    if (!found) {
      return {
        ok: false,
        message: 'Email atau kata sandi tidak sesuai. Periksa kembali data Anda.',
      }
    }

    const safe = stripPassword(found)
    localStorage.setItem(SESSION_KEY, JSON.stringify(safe))
    setUser(safe)
    return { ok: true, user: safe }
  }, [])

  const register = useCallback((payload) => {
    const normalized = payload.email.trim().toLowerCase()
    const accounts = readAccounts()
    const allEmails = [
      ...Object.values(demoUsers).map((item) => item.email.toLowerCase()),
      ...accounts.map((item) => item.email.toLowerCase()),
    ]
    if (allEmails.includes(normalized)) {
      return { ok: false, message: 'Email sudah terdaftar. Silakan masuk.' }
    }

    const account = {
      ...payload,
      id: `u-${Date.now()}`,
      email: normalized,
      joinedAt: new Date().toISOString(),
    }
    const nextAccounts = [...accounts, account]
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccounts))

    const safe = stripPassword(account)
    localStorage.setItem(SESSION_KEY, JSON.stringify(safe))
    setUser(safe)
    return { ok: true, user: safe }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    (patch) => {
      setUser((current) => {
        if (!current) return current
        const next = { ...current, ...patch }
        localStorage.setItem(SESSION_KEY, JSON.stringify(next))

        const accounts = readAccounts()
        const index = accounts.findIndex((item) => item.id === current.id)
        if (index >= 0) {
          accounts[index] = { ...accounts[index], ...patch }
          localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
        }
        return next
      })
    },
    [],
  )

  const value = useMemo(
    () => ({ user, login, register, logout, updateProfile }),
    [user, login, register, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return context
}

export const roleHome = (role) => {
  if (role === 'warga') return '/warga'
  if (role === 'umkm') return '/umkm/dashboard'
  if (['staf', 'kades', 'admin'].includes(role)) return '/pemerintah'
  return '/'
}

export const roleLabel = (role) => {
  if (role === 'warga') return 'Warga'
  if (role === 'umkm') return 'Pelaku UMKM'
  if (role === 'staf') return 'Staf Desa'
  if (role === 'kades') return 'Kepala Desa'
  if (role === 'admin') return 'Admin Website'
  return 'Pengunjung'
}
