import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, clearSession, getToken, readUser, saveSession, saveUser } from '../lib/api'

const AuthContext = createContext(null)

// Modul ini khusus akun pelaku UMKM
export const ALLOWED_ROLES = ['umkm']

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)

  // Cek ulang token ke backend waktu aplikasi dibuka
  useEffect(() => {
    if (!getToken()) return
    let cancelled = false
    api('/auth/me')
      .then((me) => {
        if (cancelled) return
        if (!ALLOWED_ROLES.includes(me.role)) {
          clearSession()
          setUser(null)
          return
        }
        setUser(me)
        saveUser(me)
      })
      .catch((error) => {
        if (cancelled || error.status !== 401) return
        clearSession()
        setUser(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email, password) => {
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      })
      if (!ALLOWED_ROLES.includes(data.user.role)) {
        return {
          ok: false,
          message: 'Akun ini bukan akun pelaku UMKM. Gunakan portal sesuai peran akun Anda.',
        }
      }
      saveSession(data.token, data.user)
      setUser(data.user)
      return { ok: true, user: data.user }
    } catch (error) {
      return { ok: false, message: error.message }
    }
  }, [])

  const register = useCallback(async (payload) => {
    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: { ...payload, role: 'umkm' },
        auth: false,
      })
      saveSession(data.token, data.user)
      setUser(data.user)
      return { ok: true, user: data.user }
    } catch (error) {
      return { ok: false, message: error.message }
    }
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (patch) => {
    try {
      const updated = await api('/auth/profile', { method: 'PATCH', body: patch })
      setUser(updated)
      saveUser(updated)
      return { ok: true, user: updated }
    } catch (error) {
      return { ok: false, message: error.message }
    }
  }, [])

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

export const roleHome = (role) => (role === 'umkm' ? '/umkm/dashboard' : '/login')

export const roleLabel = (role) => {
  if (role === 'warga') return 'Warga'
  if (role === 'umkm') return 'Pelaku UMKM'
  if (role === 'staf') return 'Staf Desa'
  if (role === 'kades') return 'Kepala Desa'
  if (role === 'admin') return 'Admin Website'
  return 'Pengunjung'
}
