import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { roleHome, useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function Login() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const result = await login(email, password)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    toast(`Selamat datang, ${result.user.name}.`)
    const next = new URLSearchParams(location.search).get('next')
    const from = location.state?.from?.pathname || next
    const home = roleHome(result.user.role)
    const allowedFrom =
      from &&
      ((result.user.role === 'warga' && from.startsWith('/warga')) ||
        (result.user.role === 'umkm' && from.startsWith('/umkm')) ||
        (['staf', 'kades', 'admin'].includes(result.user.role) &&
          from.startsWith('/pemerintah')))
    navigate(allowedFrom ? from : home, { replace: true })
  }

  return (
    <div className="auth-page">
      <img
        className="auth-bg"
        src="/images/hero-lake-toba.jpg"
        alt="Pemandangan Danau Toba"
      />
      <div className="auth-shade" aria-hidden="true" />
      <header className="auth-header">
        <Link to="/" className="auth-brand">
          DesaKita
        </Link>
        <Link to="/" className="auth-back">
          Kembali ke Beranda
        </Link>
      </header>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-head">
            <h1>Masuk</h1>
            <p>Masukkan email dan kata sandi akun Anda.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Email</span>
              <div className="input-with-icon">
                <Mail size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@email.com"
                  autoComplete="email"
                  required
                />
              </div>
            </label>
            <label className="form-field">
              <span>Kata sandi</span>
              <div className="input-with-icon">
                <Lock size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Min. 8 karakter"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error && (
              <div className="form-alert form-alert-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
              {submitting ? 'Memeriksa...' : 'Masuk'}
            </button>
          </form>

          <p className="auth-switch">
            Belum punya akun? <Link to="/register">Daftar</Link>
          </p>
        </div>
      </main>

      <footer className="auth-footer">
        <p>© 2026 DesaKita. Membangun Bersama.</p>
        <div className="auth-footer-links">
          <Link to="/tentang">Tentang</Link>
          <Link to="/tentang#kontak">Kontak Kami</Link>
        </div>
      </footer>
    </div>
  )
}
