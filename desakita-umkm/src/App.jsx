import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import ScrollToTop from './components/ScrollToTop'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Notifications from './pages/Notifications'
import NotFound from './pages/NotFound'

import UmkmDashboard from './pages/umkm/UmkmDashboard'
import UmkmProduk from './pages/umkm/UmkmProduk'
import UmkmPesanan from './pages/umkm/UmkmPesanan'
import UmkmLaporan from './pages/umkm/UmkmLaporan'
import UmkmProfil from './pages/umkm/UmkmProfil'
import UmkmPesan from './pages/umkm/UmkmPesan'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/umkm"
          element={
            <ProtectedRoute roles={['umkm']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/umkm/dashboard" replace />} />
          <Route path="dashboard" element={<UmkmDashboard />} />
          <Route path="produk" element={<UmkmProduk />} />
          <Route path="pesanan" element={<UmkmPesanan />} />
          <Route path="laporan" element={<UmkmLaporan />} />
          <Route path="profil" element={<UmkmProfil />} />
          <Route path="pesan" element={<UmkmPesan />} />
          <Route path="notifikasi" element={<Notifications />} />
        </Route>

        <Route path="/" element={<Navigate to="/umkm/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
