import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import PublicLayout from './components/PublicLayout'
import ScrollToTop from './components/ScrollToTop'

import About from './pages/public/About'
import Agenda from './pages/public/Agenda'
import BusinessDetail from './pages/public/BusinessDetail'
import Catalog from './pages/public/Catalog'
import Landing from './pages/public/Landing'
import News from './pages/public/News'
import NewsDetail from './pages/public/NewsDetail'
import Transparency from './pages/public/Transparency'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Notifications from './pages/Notifications'
import NotFound from './pages/NotFound'

import WargaDashboard from './pages/warga/WargaDashboard'
import Layanan from './pages/warga/Layanan'
import LayananForm from './pages/warga/LayananForm'
import PengajuanList from './pages/warga/PengajuanList'
import PengajuanDetail from './pages/warga/PengajuanDetail'
import Laporan from './pages/warga/Laporan'
import LaporanDetail from './pages/warga/LaporanDetail'
import Profil from './pages/warga/Profil'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<PublicLayout />}>
          <Route index element={<Landing />} />
          <Route path="/berita" element={<News />} />
          <Route path="/berita/:slug" element={<NewsDetail />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/katalog" element={<Catalog />} />
          <Route path="/katalog/:id" element={<BusinessDetail />} />
          <Route path="/transparansi" element={<Transparency />} />
          <Route path="/tentang" element={<About />} />
        </Route>

        <Route
          path="/warga"
          element={
            <ProtectedRoute roles={['warga']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<WargaDashboard />} />
          <Route path="layanan" element={<Layanan />} />
          <Route path="layanan/:typeId" element={<LayananForm />} />
          <Route path="pengajuan" element={<PengajuanList />} />
          <Route path="pengajuan/:id" element={<PengajuanDetail />} />
          <Route path="laporan" element={<Laporan />} />
          <Route path="laporan/:id" element={<LaporanDetail />} />
          <Route path="notifikasi" element={<Notifications />} />
          <Route path="profil" element={<Profil />} />
        </Route>

        <Route path="/dashboard" element={<Navigate to="/warga" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
