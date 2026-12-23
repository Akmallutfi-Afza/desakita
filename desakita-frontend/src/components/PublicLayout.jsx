import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, Mail, MapPin, Menu, Phone, X } from 'lucide-react'
import Logo from './Logo'
import { useAuth, roleHome } from '../context/AuthContext'
import { village } from '../data/mockData'

const links = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/berita', label: 'Berita' },
  { to: '/agenda', label: 'Agenda' },
  { to: '/katalog', label: 'Katalog UMKM' },
  { to: '/transparansi', label: 'Transparansi' },
  { to: '/tentang', label: 'Tentang' },
]

export default function PublicLayout() {
  const { user } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const transparent = location.pathname === '/'

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  return (
    <div className="site">
      <header
        className={`site-header ${transparent ? 'site-header-transparent' : 'site-header-solid'}`}
      >
        <div className="container site-header-inner">
          <Logo light={transparent} />
          <nav className="site-nav" aria-label="Navigasi utama">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="site-header-actions">
            {user ? (
              <Link
                to={roleHome(user.role)}
                className={`btn btn-sm ${transparent ? 'btn-light' : 'btn-primary'}`}
              >
                Dashboard
                <ArrowUpRight size={15} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`btn btn-ghost btn-sm ${transparent ? 'btn-ghost-light' : ''}`}
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className={`btn btn-sm ${transparent ? 'btn-light' : 'btn-primary'}`}
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            className={`site-menu-button ${transparent ? 'is-light' : ''}`}
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="site-mobile-menu">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end}>
                {link.label}
              </NavLink>
            ))}
            <div className="site-mobile-actions">
              {user ? (
                <Link to={roleHome(user.role)} className="btn btn-primary">
                  Buka Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary">
                    Masuk
                  </Link>
                  <Link to="/register" className="btn btn-primary">
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>
              Portal pelayanan publik digital terpadu Desa Tanjung Beringin,
              Kabupaten Dairi. Dibangun untuk memudahkan warga, bukan menjauhkan
              mereka dari kantor desa.
            </p>
            <div className="footer-contact">
              <span>
                <MapPin size={15} /> {village.address}
              </span>
              <span>
                <Phone size={15} /> {village.phone}
              </span>
              <span>
                <Mail size={15} /> {village.email}
              </span>
            </div>
          </div>
          <div className="footer-col">
            <h3>Layanan</h3>
            <Link to="/login?next=/warga/layanan">Layanan Administrasi</Link>
            <Link to="/login?next=/warga/laporan">Aspirasi Warga</Link>
            <Link to="/transparansi">Transparansi APBDes</Link>
            <Link to="/katalog">Katalog UMKM</Link>
          </div>
          <div className="footer-col">
            <h3>Informasi</h3>
            <Link to="/berita">Berita & Pengumuman</Link>
            <Link to="/agenda">Agenda Desa</Link>
            <Link to="/tentang">Profil Desa</Link>
            <Link to="/login">Masuk ke Portal</Link>
          </div>
          <div className="footer-col footer-note">
            <h3>Jam Pelayanan</h3>
            <p>Senin–Kamis, 08.00–15.00</p>
            <p>Jumat, 08.00–11.30</p>
            <p>Sabtu–Minggu, libur</p>
            <div className="footer-stamp">
              <span>Desa Digital</span>
              <strong>Dairi, Sumatera Utara</strong>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© 2026 Pemerintah Desa Tanjung Beringin. Semua hak dilindungi.</p>
          <p className="footer-credit">
            Foto sampul: Danau Toba, Wikimedia Commons. Data pada situs ini
            merupakan data contoh untuk pengembangan.
          </p>
        </div>
      </footer>
    </div>
  )
}
