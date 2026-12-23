import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Users,
} from 'lucide-react'
import { village } from '../../data/mockData'
import { number } from '../../lib/format'

export default function About() {
  return (
    <div className="page about-page">
      <section className="about-hero">
        <img src="/images/hero-lake-toba.jpg" alt="Perbukitan dan Danau Toba" />
        <div className="about-hero-shade" />
        <div className="container about-hero-copy">
          <span className="hero-kicker">
            <span className="hero-kicker-dot" /> Profil desa
          </span>
          <h1>Desa Tanjung Beringin</h1>
          <p>
            Kabupaten Dairi, Sumatera Utara. Sebuah desa pertanian di sekitar
            Danau Toba yang tumbuh bersama warga, petani, dan pelaku UMKM-nya.
          </p>
        </div>
      </section>

      <section className="section section-white">
        <div className="container about-intro-grid">
          <div>
            <span className="eyebrow">Tentang kami</span>
            <h2>Melayani dengan data yang rapi, informasi yang terbuka.</h2>
            <p>
              Pemerintah Desa Tanjung Beringin menjalankan pelayanan administrasi,
              pembangunan, pembinaan kemasyarakatan, dan pemberdayaan masyarakat.
              Portal DesaKita disiapkan agar warga tidak perlu menebak urutan
              pengurusan surat atau menunggu kabar tanpa kepastian.
            </p>
            <p>
              Portal ini masih terus dikembangkan. Masukan dari warga menjadi
              bagian dari perbaikan layanan berikutnya.
            </p>
            <div className="about-stats">
              <div>
                <strong>{number(village.stats.population)}</strong>
                <span>Jiwa</span>
              </div>
              <div>
                <strong>{number(village.stats.families)}</strong>
                <span>Kepala Keluarga</span>
              </div>
              <div>
                <strong>{number(village.stats.umkm)}</strong>
                <span>UMKM Terdata</span>
              </div>
              <div>
                <strong>{number(village.stats.aparatur)}</strong>
                <span>Aparatur Desa</span>
              </div>
            </div>
          </div>
          <div className="about-intro-photo">
            <img src="/images/village-office.jpg" alt="Kantor Desa Tanjung Beringin" loading="lazy" />
            <span>Kantor Desa Tanjung Beringin</span>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container vision-grid">
          <div className="vision-card">
            <span className="eyebrow">Visi</span>
            <h2>{village.vision}</h2>
          </div>
          <div className="mission-card">
            <span className="eyebrow">Misi</span>
            <ul className="check-list">
              {village.mission.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={18} /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Pelayanan</span>
              <h2>Siapa yang melayani di kantor desa</h2>
            </div>
            <p>
              Datang langsung pada jam kerja atau gunakan portal untuk layanan
              yang sudah tersedia secara daring.
            </p>
          </div>
          <div className="people-grid">
            <div className="person-card">
              <span className="avatar avatar-lg">MS</span>
              <h3>Manahan Sihombing</h3>
              <span>Kepala Desa Tanjung Beringin</span>
              <p>
                Menandatangani surat keterangan dan menyetujui publikasi APBDes
                setelah melalui pembahasan bersama BPD.
              </p>
            </div>
            <div className="person-card">
              <span className="avatar avatar-lg avatar-amber">SS</span>
              <h3>Sari Simanjuntak</h3>
              <span>Staf Pelayanan Administrasi</span>
              <p>
                Memeriksa kelengkapan berkas surat, mendisposisikan aspirasi
                warga, dan membantu pendataan kependudukan.
              </p>
            </div>
            <div className="person-card">
              <span className="avatar avatar-lg avatar-green">DP</span>
              <h3>Dodi Pratama</h3>
              <span>Admin Website Desa</span>
              <p>
                Mengelola berita, agenda, katalog UMKM, data penduduk, dan draf
                laporan anggaran desa.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container contact-grid">
          <div>
            <span className="eyebrow">Kunjungi kami</span>
            <h2>Kantor Desa Tanjung Beringin</h2>
            <p>
              Silakan datang membawa dokumen asli untuk verifikasi bila diminta.
              Untuk pertanyaan cepat, gunakan nomor WhatsApp kantor desa.
            </p>
            <div className="contact-list">
              <div>
                <MapPin size={18} />
                <span>{village.address}</span>
              </div>
              <div>
                <Phone size={18} />
                <span>{village.phone}</span>
              </div>
              <div>
                <Mail size={18} />
                <span>{village.email}</span>
              </div>
              <div>
                <Clock size={18} />
                <span>Senin–Kamis 08.00–15.00 · Jumat 08.00–11.30</span>
              </div>
              <div>
                <Users size={18} />
                <span>Pelayanan publik untuk {number(village.stats.families)} kepala keluarga</span>
              </div>
            </div>
          </div>
          <div className="contact-card">
            <span className="eyebrow">Butuh surat?</span>
            <h3>Ajukan dari rumah, ambil di kantor atau unduh online.</h3>
            <p>
              Surat yang sudah ditandatangani Kepala Desa dapat diunduh langsung
              dari dashboard warga.
            </p>
            <Link to="/login?next=/warga/layanan" className="btn btn-primary btn-block">
              Masuk ke layanan warga <ArrowRight size={16} />
            </Link>
            <Link to="/katalog" className="btn btn-secondary btn-block">
              Lihat katalog UMKM
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
