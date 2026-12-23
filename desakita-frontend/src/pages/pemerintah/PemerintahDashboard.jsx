import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  FileClock,
  FileText,
  MapPin,
  MessageSquareWarning,
  Store,
  Wallet,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { dateLong, number, percent, rupiah } from '../../lib/format'

const roleCopy = {
  staf: {
    title: 'Antrean pelayanan hari ini',
    action: { label: 'Buka antrean verifikasi', to: '/pemerintah/layanan' },
  },
  kades: {
    title: 'Persetujuan yang menunggu keputusan Anda',
    action: { label: 'Tinjau persetujuan surat', to: '/pemerintah/layanan' },
  },
  admin: {
    title: 'Konten, UMKM, dan anggaran desa',
    action: { label: 'Kelola konten desa', to: '/pemerintah/konten' },
  },
}

export default function PemerintahDashboard() {
  const { user } = useAuth()
  const { db } = useData()

  const requests = [...db.requests].sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt),
  )
  const reports = [...db.reports].sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt),
  )
  const pendingRequests = requests.filter((item) => item.status === 'Menunggu Verifikasi')
  const verifiedRequests = requests.filter((item) => item.status === 'Terverifikasi')
  const openReports = reports.filter((item) => item.status !== 'Selesai')
  const pendingBusinesses = db.businesses.filter(
    (item) => item.status === 'Menunggu Verifikasi',
  )
  const budget =
    db.budgets
      .filter((item) => item.status === 'Dipublikasikan')
      .sort((a, b) => Number(b.period) - Number(a.period))[0] || db.budgets[0]
  const expensePct = (budget.realisasiBelanja / budget.totalBelanja) * 100
  const incomePct = (budget.realisasiPendapatan / budget.totalPendapatan) * 100
  const upcoming = [...db.agendas]
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(0, 3)
  const copy = roleCopy[user.role] || roleCopy.staf

  const highlight =
    user.role === 'kades'
      ? `${verifiedRequests.length} surat sudah terverifikasi dan menunggu tanda tangan.`
      : user.role === 'admin'
        ? `${pendingBusinesses.length} UMKM menunggu verifikasi dan draf APBDes 2027 perlu dilengkapi.`
        : `${pendingRequests.length} pengajuan baru dan ${reports.filter((item) => item.status === 'Terkirim').length} laporan menunggu disposisi.`

  return (
    <div className="page-stack">
      <section className="welcome-card welcome-card-gov">
        <div>
          <span className="eyebrow eyebrow-light">
            {dateLong(new Date(), { weekday: 'long' })} · {user.title}
          </span>
          <h2>Selamat bekerja, {user.name.split(' ')[0]}.</h2>
          <p>{highlight}</p>
          <div className="welcome-actions">
            <Link to={copy.action.to} className="btn btn-light">
              {copy.action.label} <ArrowRight size={16} />
            </Link>
            <Link to="/pemerintah/laporan" className="btn btn-outline-light">
              Lihat laporan warga
            </Link>
          </div>
        </div>
        <div className="welcome-side">
          <div className="welcome-side-item">
            <span>
              <FileClock size={17} /> Menunggu verifikasi
            </span>
            <strong>{pendingRequests.length}</strong>
          </div>
          <div className="welcome-side-item">
            <span>
              <FileCheck2 size={17} /> Menunggu tanda tangan
            </span>
            <strong>{verifiedRequests.length}</strong>
          </div>
          <div className="welcome-side-item">
            <span>
              <MessageSquareWarning size={17} /> Laporan terbuka
            </span>
            <strong>{openReports.length}</strong>
          </div>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <FileText size={19} />
          </span>
          <span>Pengajuan surat</span>
          <strong>{requests.length}</strong>
          <small>{pendingRequests.length} menunggu verifikasi</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <MessageSquareWarning size={19} />
          </span>
          <span>Laporan warga</span>
          <strong>{reports.length}</strong>
          <small>{openReports.length} masih ditangani</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <Store size={19} />
          </span>
          <span>UMKM terdaftar</span>
          <strong>{number(db.businesses.length)}</strong>
          <small>{pendingBusinesses.length} menunggu verifikasi</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Wallet size={19} />
          </span>
          <span>Realisasi APBDes {budget.period}</span>
          <strong>{percent(expensePct, 1)}</strong>
          <small>{rupiah(budget.realisasiBelanja, true)} dari {rupiah(budget.totalBelanja, true)}</small>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Layanan surat</span>
                <h2>Pengajuan terbaru</h2>
              </div>
              <Link to="/pemerintah/layanan" className="text-link">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table table-hover">
                <thead>
                  <tr>
                    <th>Nomor</th>
                    <th>Pemohon</th>
                    <th>Jenis</th>
                    <th>Masuk</th>
                    <th>Status</th>
                    <th aria-label="Aksi" />
                  </tr>
                </thead>
                <tbody>
                  {requests.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/pemerintah/layanan/${item.id}`} className="table-id">
                          {item.id}
                        </Link>
                      </td>
                      <td>
                        <span className="table-strong">{item.applicantName}</span>
                        <small>{item.address}</small>
                      </td>
                      <td>{item.letterType.toUpperCase()}</td>
                      <td>{dateLong(item.submittedAt)}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="table-action">
                        <Link
                          to={`/pemerintah/layanan/${item.id}`}
                          className="icon-link"
                          aria-label={`Buka ${item.id}`}
                        >
                          <ChevronRight size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Aspirasi warga</span>
                <h2>Laporan yang perlu ditindaklanjuti</h2>
              </div>
              <Link to="/pemerintah/laporan" className="text-link">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table table-hover">
                <thead>
                  <tr>
                    <th>Laporan</th>
                    <th>Kategori</th>
                    <th>Pelapor</th>
                    <th>Status</th>
                    <th aria-label="Aksi" />
                  </tr>
                </thead>
                <tbody>
                  {reports
                    .filter((item) => item.status !== 'Selesai')
                    .slice(0, 4)
                    .map((item) => (
                      <tr key={item.id}>
                        <td>
                          <Link
                            to={`/pemerintah/laporan/${item.id}`}
                            className="table-strong"
                          >
                            {item.title}
                          </Link>
                          <small>{item.id}</small>
                        </td>
                        <td>{item.category}</td>
                        <td>{item.anonymous ? 'Warga Anonim' : item.applicantName}</td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="table-action">
                          <Link
                            to={`/pemerintah/laporan/${item.id}`}
                            className="icon-link"
                            aria-label={`Buka ${item.id}`}
                          >
                            <ChevronRight size={18} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="dashboard-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Keuangan desa</span>
                <h2>Realisasi APBDes {budget.period}</h2>
              </div>
              <Link to="/pemerintah/anggaran" className="icon-link" aria-label="Buka anggaran">
                <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="budget-mini">
              <div>
                <span>Pendapatan</span>
                <strong>{rupiah(budget.realisasiPendapatan, true)}</strong>
                <div className="budget-mini-bar">
                  <span style={{ width: `${Math.min(100, incomePct)}%` }} />
                </div>
                <small>
                  {percent(incomePct, 1)} dari {rupiah(budget.totalPendapatan, true)}
                </small>
              </div>
              <div>
                <span>Belanja</span>
                <strong>{rupiah(budget.realisasiBelanja, true)}</strong>
                <div className="budget-mini-bar budget-mini-bar-amber">
                  <span style={{ width: `${Math.min(100, expensePct)}%` }} />
                </div>
                <small>
                  {percent(expensePct, 1)} dari {rupiah(budget.totalBelanja, true)}
                </small>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">UMKM</span>
                <h2>Menunggu verifikasi</h2>
              </div>
              <Link to="/pemerintah/umkm" className="text-link">
                Semua
              </Link>
            </div>
            {pendingBusinesses.length ? (
              <div className="side-business-list">
                {pendingBusinesses.slice(0, 3).map((item) => (
                  <Link to={`/pemerintah/umkm/${item.id}`} className="side-business" key={item.id}>
                    <img src={item.image} alt="" loading="lazy" />
                    <div>
                      <strong>{item.name}</strong>
                      <small>
                        {item.ownerName} · {item.category}
                      </small>
                    </div>
                    <ChevronRight size={16} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="muted-copy">Tidak ada pengajuan UMKM baru.</p>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Agenda</span>
                <h2>Kegiatan terdekat</h2>
              </div>
              <Link to="/agenda" className="icon-link" aria-label="Lihat agenda">
                <CalendarDays size={17} />
              </Link>
            </div>
            <div className="side-agenda-list">
              {upcoming.map((item) => (
                <Link to="/agenda" className="side-agenda" key={item.id}>
                  <div className="agenda-date-block">
                    <strong>{item.date.slice(8, 10)}</strong>
                    <span>
                      {new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(
                        new Date(`${item.date}T00:00:00`),
                      )}
                    </span>
                  </div>
                  <div>
                    <strong>{item.title}</strong>
                    <small>
                      <Clock size={13} /> {item.time} · {item.location}
                    </small>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="help-card help-card-teal">
            <div className="help-card-icon">
              <CheckCircle2 size={20} />
            </div>
            <h3>Alur persetujuan surat</h3>
            <p>
              Staf Desa memverifikasi berkas, lalu Kepala Desa meninjau dan
              menandatangani secara elektronik. Warga menerima notifikasi saat
              surat siap diunduh.
            </p>
            <Link to="/pemerintah/layanan" className="text-link">
              Lihat antrean <ArrowRight size={14} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
