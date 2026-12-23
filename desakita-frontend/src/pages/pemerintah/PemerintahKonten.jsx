import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  Newspaper,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong } from '../../lib/format'

const emptyAgenda = {
  title: '',
  date: '',
  time: '08:00',
  endTime: '10:00',
  category: 'Pemerintahan',
  location: 'Kantor Desa Tanjung Beringin',
  description: '',
}

export default function PemerintahKonten() {
  const { user } = useAuth()
  const { db, updateNewsStatus, saveAgenda, deleteAgenda } = useData()
  const { toast } = useToast()
  const [tab, setTab] = useState('berita')
  const [query, setQuery] = useState('')
  const [agendaOpen, setAgendaOpen] = useState(false)
  const [agendaForm, setAgendaForm] = useState(emptyAgenda)
  const [agendaError, setAgendaError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const canManage = user.role === 'admin'
  const term = query.trim().toLowerCase()

  const newsList = useMemo(
    () =>
      db.news
        .filter(
          (item) =>
            !term ||
            [item.title, item.category, item.status, item.author].some((value) =>
              String(value).toLowerCase().includes(term),
            ),
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [db.news, term],
  )
  const agendaList = useMemo(
    () =>
      db.agendas
        .filter(
          (item) =>
            !term ||
            [item.title, item.category, item.location].some((value) =>
              String(value).toLowerCase().includes(term),
            ),
        )
        .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [db.agendas, term],
  )

  const updateAgenda = (key, value) =>
    setAgendaForm((current) => ({ ...current, [key]: value }))

  const submitAgenda = (event) => {
    event.preventDefault()
    setAgendaError('')
    if (agendaForm.title.trim().length < 6) {
      return setAgendaError('Judul agenda minimal 6 karakter.')
    }
    if (!agendaForm.date) return setAgendaError('Tanggal agenda wajib diisi.')
    if (!agendaForm.location.trim()) return setAgendaError('Lokasi agenda wajib diisi.')
    if (agendaForm.description.trim().length < 10) {
      return setAgendaError('Deskripsi agenda minimal 10 karakter.')
    }
    saveAgenda({
      ...agendaForm,
      title: agendaForm.title.trim(),
      location: agendaForm.location.trim(),
      description: agendaForm.description.trim(),
    })
    setAgendaOpen(false)
    setAgendaForm(emptyAgenda)
    toast('Agenda desa berhasil ditambahkan dan tampil di kalender publik.')
  }

  const confirmDeleteAgenda = () => {
    if (!deleteTarget) return
    deleteAgenda(deleteTarget.id)
    toast(`Agenda “${deleteTarget.title}” dihapus.`)
    setDeleteTarget(null)
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">Informasi publik</span>
          <h2>Konten & Profil Desa</h2>
          <p>
            Kelola berita, pengumuman, dan agenda yang tampil di halaman publik.
            Hanya konten berstatus Terbit yang dapat dibaca warga.
          </p>
        </div>
        <div className="page-hero-actions">
          {tab === 'berita' ? (
            canManage && (
              <Link to="/pemerintah/konten/baru" className="btn btn-primary">
                <FilePlus2 size={16} /> Buat berita
              </Link>
            )
          ) : (
            canManage && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setAgendaForm(emptyAgenda)
                  setAgendaError('')
                  setAgendaOpen(true)
                }}
              >
                <Plus size={16} /> Tambah agenda
              </button>
            )
          )}
        </div>
      </section>

      {!canManage && (
        <div className="form-alert form-alert-warning">
          <Eye size={18} />
          <span>
            Anda dapat melihat daftar konten, tetapi penambahan dan publikasi
            konten hanya dilakukan oleh Admin Website.
          </span>
        </div>
      )}

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div className="filter-tabs filter-tabs-inline">
            <button
              type="button"
              className={tab === 'berita' ? 'active' : ''}
              onClick={() => setTab('berita')}
            >
              <Newspaper size={15} /> Berita & Pengumuman <span>{db.news.length}</span>
            </button>
            <button
              type="button"
              className={tab === 'agenda' ? 'active' : ''}
              onClick={() => setTab('agenda')}
            >
              <CalendarDays size={15} /> Agenda <span>{db.agendas.length}</span>
            </button>
          </div>
          <label className="search-input search-input-sm">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={tab === 'berita' ? 'Cari judul berita...' : 'Cari agenda...'}
            />
          </label>
        </div>

        {tab === 'berita' ? (
          newsList.length ? (
            <div className="table-wrap">
              <table className="data-table table-hover">
                <thead>
                  <tr>
                    <th>Konten</th>
                    <th>Kategori</th>
                    <th>Tanggal</th>
                    <th>Penulis</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {newsList.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="table-news">
                          <img src={item.image} alt="" loading="lazy" />
                          <div>
                            <strong>{item.title}</strong>
                            <small>{item.excerpt}</small>
                          </div>
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td>{dateLong(item.date)}</td>
                      <td>{item.author}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div className="table-actions">
                          {item.status === 'Terbit' && (
                            <Link
                              to={`/berita/${item.slug}`}
                              className="icon-link"
                              title="Lihat di situs publik"
                              aria-label="Lihat di situs publik"
                            >
                              <ExternalLink size={16} />
                            </Link>
                          )}
                          {canManage && (
                            <>
                              <Link
                                to={`/pemerintah/konten/baru?id=${item.id}`}
                                className="icon-link"
                                title="Ubah konten"
                                aria-label="Ubah konten"
                              >
                                <Edit3 size={16} />
                              </Link>
                              {item.status === 'Draf' && (
                                <button
                                  type="button"
                                  className="icon-link"
                                  title="Terbitkan"
                                  aria-label="Terbitkan konten"
                                  onClick={() => {
                                    updateNewsStatus(item.id, 'Terbit')
                                    toast('Konten diterbitkan dan tampil di halaman publik.')
                                  }}
                                >
                                  <Eye size={16} />
                                </button>
                              )}
                              {item.status === 'Terbit' && (
                                <button
                                  type="button"
                                  className="icon-link"
                                  title="Nonaktifkan"
                                  aria-label="Nonaktifkan konten"
                                  onClick={() => {
                                    updateNewsStatus(item.id, 'Arsip')
                                    toast('Konten dinonaktifkan dan tidak tampil di halaman publik.')
                                  }}
                                >
                                  <EyeOff size={16} />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state empty-state-inline">
              <h3>Konten tidak ditemukan</h3>
              <p>Coba kata kunci lain.</p>
            </div>
          )
        ) : agendaList.length ? (
          <div className="table-wrap">
            <table className="data-table table-hover">
              <thead>
                <tr>
                  <th>Agenda</th>
                  <th>Tanggal</th>
                  <th>Waktu</th>
                  <th>Kategori</th>
                  <th>Lokasi</th>
                  {canManage && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {agendaList.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="table-strong">{item.title}</span>
                      <small>{item.description}</small>
                    </td>
                    <td>{dateLong(item.date)}</td>
                    <td>
                      {item.time}–{item.endTime}
                    </td>
                    <td>{item.category}</td>
                    <td className="table-wrap-cell">{item.location}</td>
                    {canManage && (
                      <td>
                        <button
                          type="button"
                          className="icon-link icon-link-danger"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Hapus ${item.title}`}
                          title="Hapus agenda"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <h3>Agenda tidak ditemukan</h3>
            <p>Coba kata kunci lain atau tambah agenda baru.</p>
          </div>
        )}
      </section>

      <Modal
        open={agendaOpen}
        onClose={() => setAgendaOpen(false)}
        title="Tambah agenda desa"
        subtitle="Agenda akan tampil di kalender publik dan halaman beranda."
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAgendaOpen(false)}>
              Batal
            </button>
            <button type="submit" form="agenda-form" className="btn btn-primary">
              Simpan agenda
            </button>
          </>
        }
      >
        <form id="agenda-form" className="auth-form" onSubmit={submitAgenda}>
          <label className="form-field">
            <span>
              Judul agenda <em className="required-mark">*</em>
            </span>
            <input
              type="text"
              value={agendaForm.title}
              onChange={(event) => updateAgenda('title', event.target.value)}
              placeholder="Contoh: Musyawarah Desa APBDes 2027"
              required
            />
          </label>
          <div className="form-grid-2">
            <label className="form-field">
              <span>
                Tanggal <em className="required-mark">*</em>
              </span>
              <input
                type="date"
                value={agendaForm.date}
                onChange={(event) => updateAgenda('date', event.target.value)}
                required
              />
            </label>
            <label className="form-field">
              <span>Kategori</span>
              <select
                value={agendaForm.category}
                onChange={(event) => updateAgenda('category', event.target.value)}
              >
                {['Pemerintahan', 'Pembangunan', 'Kesehatan', 'Ekonomi', 'Budaya', 'Sosial'].map(
                  (item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label className="form-field">
              <span>Waktu mulai</span>
              <input
                type="time"
                value={agendaForm.time}
                onChange={(event) => updateAgenda('time', event.target.value)}
              />
            </label>
            <label className="form-field">
              <span>Waktu selesai</span>
              <input
                type="time"
                value={agendaForm.endTime}
                onChange={(event) => updateAgenda('endTime', event.target.value)}
              />
            </label>
          </div>
          <label className="form-field">
            <span>
              Lokasi <em className="required-mark">*</em>
            </span>
            <input
              type="text"
              value={agendaForm.location}
              onChange={(event) => updateAgenda('location', event.target.value)}
              required
            />
          </label>
          <label className="form-field">
            <span>
              Deskripsi <em className="required-mark">*</em>
            </span>
            <textarea
              rows={3}
              value={agendaForm.description}
              onChange={(event) => updateAgenda('description', event.target.value)}
              placeholder="Tuliskan tujuan dan peserta yang diundang."
              required
            />
          </label>
          {agendaError && (
            <div className="form-alert form-alert-error" role="alert">
              {agendaError}
            </div>
          )}
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus agenda?"
        subtitle={deleteTarget ? `“${deleteTarget.title}” akan dihapus dari kalender publik.` : ''}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>
              Batal
            </button>
            <button type="button" className="btn btn-danger" onClick={confirmDeleteAgenda}>
              Hapus agenda
            </button>
          </>
        }
      >
        <p className="modal-copy">
          Tindakan ini tidak dapat dibatalkan. Agenda yang sudah dihapus tidak
          akan tampil di halaman publik.
        </p>
      </Modal>
    </div>
  )
}
