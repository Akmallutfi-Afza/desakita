import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  FileText,
  MapPin,
  MessageSquareWarning,
  ShieldCheck,
  Store,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { village } from '../../data/mockData'
import { dateLong, number, rupiah } from '../../lib/format'

const services = [
  {
    number: '01',
    title: 'Administrasi surat',
    description:
      'Ajukan SKU, SKD, atau SKTM dari rumah. Pantau status dan unduh surat setelah ditandatangani Kepala Desa.',
    image: '/images/village-office.jpg',
    to: '/login?next=/warga/layanan',
    cta: 'Mulai pengajuan',
    icon: FileText,
  },
  {
    number: '02',
    title: 'Aspirasi & pengaduan',
    description:
      'Laporkan jalan rusak, sampah, atau layanan desa. Setiap laporan tercatat dan mendapat tanggapan resmi.',
    image: '/images/news-gotong-royong.jpg',
    to: '/login?next=/warga/laporan',
    cta: 'Sampaikan aspirasi',
    icon: MessageSquareWarning,
  },
  {
    number: '03',
    title: 'Transparansi anggaran',
    description:
      'Lihat pendapatan, belanja, dan realisasi APBDes tahun berjalan. Tidak perlu meminta salinan ke kantor desa.',
    image: '/images/news-coordination.jpg',
    to: '/transparansi',
    cta: 'Buka laporan',
    icon: Wallet,
  },
]

export default function Landing() {
  const { user } = useAuth()
  const { db } = useData()

  const publishedNews = db.news
    .filter((item) => item.status === 'Terbit')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  const featured = publishedNews.find((item) => item.featured) || publishedNews[0]
  const latestNews = publishedNews.filter((item) => item.id !== featured?.id).slice(0, 3)

  const upcoming = [...db.agendas]
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(0, 3)
  const verifiedBusinesses = db.businesses
    .filter((item) => item.status === 'Terverifikasi')
    .slice(0, 4)
  const budget =
    db.budgets
      .filter((item) => item.status === 'Dipublikasikan')
      .sort((a, b) => Number(b.period) - Number(a.period))[0] || db.budgets[0]
  const budgetPercent = budget
    ? Math.round((budget.realisasiBelanja / budget.totalBelanja) * 100)
    : 0

  return (
    <div className="landing">
      <section className="hero">
        <img
          className="hero-bg"
          src="/images/hero-lake-toba.jpg"
          alt="Pemandangan Danau Toba dan perbukitan hijau di Kabupaten Dairi"
        />
        <div className="hero-shade" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-kicker">
              <span className="hero-kicker-dot" aria-hidden="true" />
              Portal Resmi Desa Tanjung Beringin · Kabupaten Dairi
            </span>
            <h1>
              Desa yang terhubung,
              <br />
              <em>layanan yang dekat.</em>
            </h1>
            <p>
              Ajukan surat, sampaikan aspirasi, pantau anggaran desa, dan dukung
              UMKM lokal dalam satu tempat. Tanpa harus bolak-balik ke kantor
              desa.
            </p>
            <div className="hero-actions">
              <Link
                to={user ? '/warga/layanan' : '/login?next=/warga/layanan'}
                className="btn btn-light btn-lg"
              >
                Ajukan layanan
                <ArrowRight size={17} />
              </Link>
              <Link to="/katalog" className="btn btn-outline-light btn-lg">
                Jelajahi UMKM
              </Link>
            </div>
            <div className="hero-proof">
              <div className="hero-avatars" aria-hidden="true">
                <span>BS</span>
                <span>RS</span>
                <span>MG</span>
                <span>TS</span>
              </div>
              <p>
                <strong>{number(village.stats.population)} warga</strong> sudah
                terlayani melalui portal desa.
              </p>
            </div>
          </div>

          <aside className="hero-agenda-card">
            <div className="hero-agenda-head">
              <span>
                <CalendarDays size={16} /> Agenda terdekat
              </span>
              <Link to="/agenda">Semua agenda</Link>
            </div>
            {upcoming.slice(0, 2).map((item) => (
              <Link to="/agenda" className="hero-agenda-item" key={item.id}>
                <div className="hero-date">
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
                    {item.time} · {item.location}
                  </small>
                </div>
                <ChevronRight size={16} />
              </Link>
            ))}
          </aside>
        </div>

        <div className="container hero-stats-wrap">
          <div className="hero-stats">
            <div>
              <span>Penduduk</span>
              <strong>{number(village.stats.population)}</strong>
              <small>jiwa terdata</small>
            </div>
            <div>
              <span>Kepala Keluarga</span>
              <strong>{number(village.stats.families)}</strong>
              <small>KK aktif</small>
            </div>
            <div>
              <span>UMKM Terdaftar</span>
              <strong>{number(village.stats.umkm)}</strong>
              <small>usaha warga</small>
            </div>
            <div>
              <span>APBDes {budget?.period}</span>
              <strong>{rupiah(budget?.totalBelanja, true)}</strong>
              <small>{budgetPercent}% terealisasi</small>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream" id="layanan">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Satu pintu</span>
              <h2>Layanan yang paling sering dibutuhkan warga</h2>
            </div>
            <p>
              Semua layanan administrasi desa tidak dipungut biaya. Siapkan
              dokumen yang diminta, lalu pantau prosesnya dari dashboard.
            </p>
          </div>
          <div className="service-grid">
            {services.map((service) => {
              const Icon = service.icon
              return (
                <Link to={service.to} className="service-card" key={service.number}>
                  <div className="service-image">
                    <img src={service.image} alt="" loading="lazy" />
                    <span>{service.number}</span>
                  </div>
                  <div className="service-body">
                    <span className="service-icon">
                      <Icon size={18} />
                    </span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <span className="text-link">
                      {service.cta} <ArrowUpRight size={15} />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head section-head-row">
            <div>
              <span className="eyebrow">Kabar desa</span>
              <h2>Yang sedang terjadi di Tanjung Beringin</h2>
            </div>
            <Link to="/berita" className="text-link">
              Lihat semua berita <ArrowRight size={15} />
            </Link>
          </div>

          {featured && (
            <div className="news-feature-grid">
              <Link to={`/berita/${featured.slug}`} className="feature-story">
                <div className="feature-story-image">
                  <img src={featured.image} alt="" loading="lazy" />
                  <span className="pill pill-light">{featured.category}</span>
                </div>
                <div className="feature-story-body">
                  <span className="meta-line">
                    {dateLong(featured.date)} · {featured.readTime} baca
                  </span>
                  <h3>{featured.title}</h3>
                  <p>{featured.excerpt}</p>
                  <span className="text-link">
                    Baca selengkapnya <ArrowRight size={15} />
                  </span>
                </div>
              </Link>

              <div className="news-side-list">
                {latestNews.map((item) => (
                  <Link to={`/berita/${item.slug}`} className="news-side-item" key={item.id}>
                    <img src={item.image} alt="" loading="lazy" />
                    <div>
                      <span className="meta-line">
                        {item.category} · {dateLong(item.date, { year: undefined })}
                      </span>
                      <h3>{item.title}</h3>
                    </div>
                    <ArrowUpRight size={17} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section section-cream">
        <div className="container landing-split">
          <div className="agenda-panel">
            <div className="section-head section-head-tight">
              <div>
                <span className="eyebrow">Agenda</span>
                <h2>Jadwal kegiatan desa</h2>
              </div>
              <Link to="/agenda" className="text-link">
                Kalender lengkap <ArrowRight size={15} />
              </Link>
            </div>
            <div className="agenda-list">
              {upcoming.map((item) => (
                <Link to="/agenda" className="agenda-row" key={item.id}>
                  <div className="agenda-date-block">
                    <strong>{item.date.slice(8, 10)}</strong>
                    <span>
                      {new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(
                        new Date(`${item.date}T00:00:00`),
                      )}
                    </span>
                  </div>
                  <div className="agenda-row-copy">
                    <span className="meta-line">
                      {item.time}–{item.endTime} · {item.category}
                    </span>
                    <h3>{item.title}</h3>
                    <span className="agenda-location">
                      <MapPin size={14} /> {item.location}
                    </span>
                  </div>
                  <ChevronRight size={17} />
                </Link>
              ))}
            </div>
          </div>

          <div className="umkm-panel">
            <div className="section-head section-head-tight">
              <div>
                <span className="eyebrow">UMKM pilihan</span>
                <h2>Produk warga, kualitas lokal</h2>
              </div>
              <Link to="/katalog" className="text-link">
                Semua UMKM <ArrowRight size={15} />
              </Link>
            </div>
            <div className="umkm-mini-grid">
              {verifiedBusinesses.map((business) => (
                <Link
                  to={`/katalog/${business.id}`}
                  className="umkm-mini-card"
                  key={business.id}
                >
                  <img src={business.image} alt="" loading="lazy" />
                  <div>
                    <span className="meta-line">{business.category}</span>
                    <h3>{business.name}</h3>
                    <span className="umkm-mini-location">
                      <MapPin size={13} /> {business.address.split(',')[0]}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="budget-band">
        <div className="container budget-band-inner">
          <div className="budget-band-copy">
            <span className="eyebrow eyebrow-light">Transparansi</span>
            <h2>Uang desa, terbuka untuk diperiksa.</h2>
            <p>
              Ringkasan APBDes {budget?.period} mencatat pendapatan{' '}
              <strong>{rupiah(budget?.totalPendapatan, true)}</strong> dan belanja{' '}
              <strong>{rupiah(budget?.totalBelanja, true)}</strong>. Realisasi
              belanja saat ini {budgetPercent}%.
            </p>
            <Link to="/transparansi" className="btn btn-light">
              Lihat rincian APBDes <ArrowRight size={16} />
            </Link>
          </div>
          <div className="budget-band-panel">
            <div className="budget-band-row">
              <span>Pendapatan</span>
              <strong>{rupiah(budget?.realisasiPendapatan, true)}</strong>
            </div>
            <div className="budget-band-bar">
              <span
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((budget.realisasiPendapatan / budget.totalPendapatan) * 100),
                  )}%`,
                }}
              />
            </div>
            <div className="budget-band-row">
              <span>Belanja</span>
              <strong>{rupiah(budget?.realisasiBelanja, true)}</strong>
            </div>
            <div className="budget-band-bar">
              <span style={{ width: `${Math.min(100, budgetPercent)}%` }} />
            </div>
            <div className="budget-band-foot">
              <ShieldCheck size={16} />
              <span>Dipublikasikan {dateLong(budget?.publishedAt)}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream" id="tentang">
        <div className="container about-grid">
          <div className="about-photo">
            <img src="/images/village-office.jpg" alt="Kantor Desa Tanjung Beringin" loading="lazy" />
            <div className="about-photo-caption">
              <span>Kantor Desa Tanjung Beringin</span>
              <strong>Kabupaten Dairi, Sumatera Utara</strong>
            </div>
          </div>
          <div className="about-copy">
            <span className="eyebrow">Tentang desa</span>
            <h2>Desa kecil di tepi Danau Toba, dengan urusan yang tidak kecil.</h2>
            <p>
              Tanjung Beringin adalah desa pertanian di Kabupaten Dairi. Sebagian
              besar warga menggantungkan hidup dari kopi, jeruk, padi, dan usaha
              rumahan. Kami percaya pelayanan publik yang rapi dimulai dari data
              yang benar dan informasi yang terbuka.
            </p>
            <ul className="check-list">
              <li>
                <CheckCircle2 size={18} /> {number(village.stats.aparatur)} aparatur
                desa melayani {number(village.stats.families)} kepala keluarga.
              </li>
              <li>
                <CheckCircle2 size={18} /> {number(village.stats.umkm)} UMKM terdata,
                dari kopi sangrai hingga anyaman bambu.
              </li>
              <li>
                <CheckCircle2 size={18} /> Laporan APBDes dipublikasikan setiap
                periode anggaran.
              </li>
            </ul>
            <Link to="/tentang" className="btn btn-primary">
              Profil lengkap desa <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <div className="container home-cta-inner">
          <div>
            <span className="eyebrow eyebrow-light">Mulai dari sini</span>
            <h2>Ada urusan administrasi? Tidak perlu antre pagi-pagi.</h2>
          </div>
          <div className="home-cta-actions">
            <Link
              to={user ? '/warga/layanan' : '/login?next=/warga/layanan'}
              className="btn btn-light btn-lg"
            >
              Ajukan surat sekarang <ArrowRight size={17} />
            </Link>
            <Link to="/register" className="btn btn-outline-light btn-lg">
              Buat akun warga
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
