import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Landmark,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import Logo from '../../components/Logo'
import { roleHome, useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { demoAccounts } from '../../data/mockData'

const tabs = [
  { id: 'warga', label: 'Warga', icon: UserRound },
  { id: 'umkm', label: 'UMKM', icon: Building2 },
  { id: 'pemerintah', label: 'Pemerintah', icon: Landmark },
]

const govRoles = [
  { id: 'staf', label: 'Staf Desa' },
  { id: 'kades', label: 'Kepala Desa' },
  { id: 'admin', label: 'Admin Website' },
]

export default function Login() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [tab, setTab] = useState('warga')
  const [govRole, setGovRole] = useState('staf')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const demo = useMemo(
    () => demoAccounts.find((item) => item.role === (tab === 'pemerintah' ? govRole : tab)),
    [tab, govRole],
  )

  const fillDemo = () => {
    if (!demo) return
    setEmail(demo.email)
    setPassword(demo.password)
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const result = login(email, password)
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
        <Logo light />
        <Link to="/" className="auth-back">
          <ArrowLeft size={16} /> Kembali ke beranda
        </Link>
      </header>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-head">
            <span className="eyebrow">Portal DesaKita</span>
            <h1>Masuk ke akun Anda</h1>
            <p>
              Gunakan akun warga, pelaku UMKM, atau akun perangkat desa untuk
              melanjutkan.
            </p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Jenis akun">
            {tabs.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  className={tab === item.id ? 'active' : ''}
                  onClick={() => {
                    setTab(item.id)
                    setError('')
                  }}
                >
                  <Icon size={15} /> {item.label}
                </button>
              )
            })}
          </div>

          {tab === 'pemerintah' && (
            <div className="gov-role-row">
              {govRoles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  className={`chip ${govRole === role.id ? 'active' : ''}`}
                  onClick={() => {
                    setGovRole(role.id)
                    setError('')
                  }}
                >
                  {role.label}
                </button>
              ))}
            </div>
          )}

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
                  placeholder="Minimal 8 karakter"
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

            <div className="auth-form-row">
              <label className="check-field">
                <input type="checkbox" defaultChecked />
                <span>Ingat perangkat ini</span>
              </label>
              <button
                type="button"
                className="text-link text-link-button"
                onClick={() =>
                  toast(
                    'Pada versi frontend ini, tautan reset kata sandi belum dikirim ke email.',
                    'info',
                  )
                }
              >
                Lupa kata sandi?
              </button>
            </div>

            {error && (
              <div className="form-alert form-alert-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
              {submitting ? 'Memeriksa akun...' : 'Masuk'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          {demo && (
            <div className="demo-account">
              <div>
                <strong>Akun demo {demo.label}</strong>
                <span>
                  {demo.email} · {demo.password}
                </span>
                <small>{demo.description}</small>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemo}>
                Isi otomatis
              </button>
            </div>
          )}

          <p className="auth-switch">
            Belum punya akun? <Link to="/register">Daftar sekarang</Link>
          </p>

          <div className="auth-secure">
            <ShieldCheck size={15} />
            <span>Mode pengembangan: data demo tersimpan di perangkat ini.</span>
          </div>
        </div>
      </main>
    </div>
  )
}
