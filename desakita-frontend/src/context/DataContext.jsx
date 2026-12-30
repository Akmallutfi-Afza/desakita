import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

const DataContext = createContext(null)

const EMPTY_DB = {
  village: null,
  letterTypes: [],
  requests: [],
  reports: [],
  news: [],
  agendas: [],
  businesses: [],
  products: [],
  orders: [],
  chats: [],
  budgets: [],
  residents: [],
  notifications: [],
  catalogProducts: [],
}

export function DataProvider({ children }) {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const [db, setDb] = useState(EMPTY_DB)
  const [ready, setReady] = useState(false)
  const userId = user?.id

  // Ambil semua data yang dibutuhkan dari backend (sesuai role kalau sudah login)
  const refresh = useCallback(async () => {
    try {
      const data = userId
        ? await api('/bootstrap')
        : await api('/public/bootstrap', { auth: false })
      setDb({ ...EMPTY_DB, ...data })
    } catch (error) {
      if (error.status === 401) {
        logout()
      } else {
        toast(error.message || 'Gagal memuat data dari server.', 'error')
      }
    } finally {
      setReady(true)
    }
  }, [userId, logout, toast])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Jalankan request ke backend, lalu muat ulang data
  const run = useCallback(
    async (request) => {
      try {
        const result = await request()
        await refresh()
        return result
      } catch (error) {
        if (error.status === 401) {
          logout()
        } else {
          toast(error.message || 'Terjadi kesalahan.', 'error')
        }
        return null
      }
    },
    [refresh, logout, toast],
  )

  // ===== Pengajuan surat =====

  const submitRequest = useCallback(
    async (payload) => {
      const created = await run(() => api('/requests', { method: 'POST', body: payload }))
      return created?.id || null
    },
    [run],
  )

  const verifyRequest = useCallback(
    (id, note) => run(() => api(`/requests/${id}/verify`, { method: 'PATCH', body: { note } })),
    [run],
  )

  const requestRevision = useCallback(
    (id, note) => run(() => api(`/requests/${id}/revision`, { method: 'PATCH', body: { note } })),
    [run],
  )

  const approveRequest = useCallback(
    (id) => run(() => api(`/requests/${id}/approve`, { method: 'PATCH' })),
    [run],
  )

  const rejectRequest = useCallback(
    (id, reason) => run(() => api(`/requests/${id}/reject`, { method: 'PATCH', body: { reason } })),
    [run],
  )

  const resubmitRequest = useCallback(
    (id, files) => run(() => api(`/requests/${id}/resubmit`, { method: 'PATCH', body: { files } })),
    [run],
  )

  // ===== Laporan / aspirasi =====

  const submitReport = useCallback(
    async (payload) => {
      const created = await run(() => api('/reports', { method: 'POST', body: payload }))
      return created?.id || null
    },
    [run],
  )

  const forwardReport = useCallback(
    (id, unit) => run(() => api(`/reports/${id}/forward`, { method: 'PATCH', body: { unit } })),
    [run],
  )

  const respondReport = useCallback(
    (id, data) => run(() => api(`/reports/${id}/respond`, { method: 'PATCH', body: data })),
    [run],
  )

  // ===== UMKM =====

  const verifyBusiness = useCallback(
    (id, approve, note = '') =>
      run(() => api(`/umkm/businesses/${id}/verify`, { method: 'PATCH', body: { approve, note } })),
    [run],
  )

  const addProduct = useCallback(
    async (payload) => {
      const created = await run(() => api('/umkm/products', { method: 'POST', body: payload }))
      return created?.id || null
    },
    [run],
  )

  const updateProduct = useCallback(
    (id, patch) => run(() => api(`/umkm/products/${id}`, { method: 'PATCH', body: patch })),
    [run],
  )

  const toggleProduct = useCallback(
    (id) => run(() => api(`/umkm/products/${id}/toggle`, { method: 'PATCH' })),
    [run],
  )

  const updateBusiness = useCallback(
    (id, patch) => run(() => api('/umkm/business', { method: 'PATCH', body: patch })),
    [run],
  )

  const updateOrderStatus = useCallback(
    (id, status) =>
      run(() => api(`/umkm/orders/${id}/status`, { method: 'PATCH', body: { status } })),
    [run],
  )

  const sendMessage = useCallback(
    (chatId, text) =>
      run(() => api(`/umkm/chats/${chatId}/messages`, { method: 'POST', body: { text } })),
    [run],
  )

  const markChatRead = useCallback(
    (chatId) => run(() => api(`/umkm/chats/${chatId}/read`, { method: 'PATCH' })),
    [run],
  )

  // ===== Pemerintah desa =====

  const saveBudget = useCallback(
    (period, patch) => run(() => api(`/budgets/${period}`, { method: 'PATCH', body: patch })),
    [run],
  )

  const submitBudget = useCallback(
    (period) => run(() => api(`/budgets/${period}/submit`, { method: 'PATCH' })),
    [run],
  )

  const decideBudget = useCallback(
    (period, approve, note = '') =>
      run(() => api(`/budgets/${period}/decide`, { method: 'PATCH', body: { approve, note } })),
    [run],
  )

  const saveNews = useCallback(
    async (article) => {
      const payload = { ...article }
      delete payload.id
      const result = await run(() =>
        article.id
          ? api(`/news/${article.id}`, { method: 'PATCH', body: payload })
          : api('/news', { method: 'POST', body: payload }),
      )
      return result?.id || null
    },
    [run],
  )

  const updateNewsStatus = useCallback(
    (id, status) =>
      run(() => api(`/news/${id}/status`, { method: 'PATCH', body: { status } })),
    [run],
  )

  const saveAgenda = useCallback(
    async (agenda) => {
      const payload = { ...agenda }
      delete payload.id
      const result = await run(() =>
        agenda.id
          ? api(`/agendas/${agenda.id}`, { method: 'PATCH', body: payload })
          : api('/agendas', { method: 'POST', body: payload }),
      )
      return result?.id || null
    },
    [run],
  )

  const deleteAgenda = useCallback(
    (id) => run(() => api(`/agendas/${id}`, { method: 'DELETE' })),
    [run],
  )

  const addResident = useCallback(
    (payload) => run(() => api('/residents', { method: 'POST', body: payload })),
    [run],
  )

  // ===== Notifikasi & reset =====

  const markNotificationRead = useCallback(
    (id) => run(() => api(`/notifications/${id}/read`, { method: 'PATCH' })),
    [run],
  )

  const markAllNotificationsRead = useCallback(
    () => run(() => api('/notifications/read-all', { method: 'PATCH' })),
    [run],
  )

  const resetDemoData = useCallback(
    () => run(() => api('/admin/reset', { method: 'POST' })),
    [run],
  )

  const value = useMemo(
    () => ({
      db,
      submitRequest,
      verifyRequest,
      requestRevision,
      approveRequest,
      rejectRequest,
      resubmitRequest,
      submitReport,
      forwardReport,
      respondReport,
      verifyBusiness,
      addProduct,
      updateProduct,
      toggleProduct,
      updateBusiness,
      updateOrderStatus,
      sendMessage,
      markChatRead,
      saveBudget,
      submitBudget,
      decideBudget,
      saveNews,
      updateNewsStatus,
      saveAgenda,
      deleteAgenda,
      addResident,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    }),
    [
      db,
      submitRequest,
      verifyRequest,
      requestRevision,
      approveRequest,
      rejectRequest,
      resubmitRequest,
      submitReport,
      forwardReport,
      respondReport,
      verifyBusiness,
      addProduct,
      updateProduct,
      toggleProduct,
      updateBusiness,
      updateOrderStatus,
      sendMessage,
      markChatRead,
      saveBudget,
      submitBudget,
      decideBudget,
      saveNews,
      updateNewsStatus,
      saveAgenda,
      deleteAgenda,
      addResident,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    ],
  )

  if (!ready) return null

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData harus dipakai di dalam DataProvider')
  return context
}
