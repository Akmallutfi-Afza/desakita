const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '')

const TOKEN_KEY = 'desakita_token'
const USER_KEY = 'desakita_user'

export const getToken = () => localStorage.getItem(TOKEN_KEY) || ''

export const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export const saveUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    const error = new Error(
      `Tidak bisa terhubung ke server. Pastikan backend sudah jalan di ${API_URL}`,
    )
    error.status = 0
    throw error
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const raw = data?.message
    const message = Array.isArray(raw)
      ? raw.join(', ')
      : raw || 'Terjadi kesalahan pada server.'
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return data
}
