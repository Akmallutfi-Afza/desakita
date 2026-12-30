# DesaKita — Frontend

Frontend portal pelayanan publik digital terpadu **Desa Tanjung Beringin, Kabupaten Dairi**. Dibangun dengan React JS (Vite) berdasarkan skenario use case dan desain pada folder `Refrensi/` dan `Desain/`.

> Status: **sudah terhubung ke backend NestJS** di folder `../desakita-backend`. Semua data (akun, pengajuan, laporan, UMKM, APBDes, berita, dll) diambil dari API backend. `localStorage` hanya dipakai untuk menyimpan token login.

## Menjalankan

1. Jalankan backend dulu (lihat `../desakita-backend/README.md`):

```bash
cd ../desakita-backend
npm install
npm run start:dev
```

2. Jalankan frontend:

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`. Backend harus jalan di `http://localhost:3000/api`. Kalau alamat backend berbeda, buat file `.env` di folder frontend:

```
VITE_API_URL=http://localhost:3000/api
```

Build produksi:

```bash
npm run build
npm run preview
```

## Akun demo

Gunakan akun berikut pada halaman login:

| Peran | Email | Kata sandi |
|---|---|---|
| Warga | `warga@desakita.id` | `warga1234` |
| Pelaku UMKM | `umkm@desakita.id` | `umkm1234` |
| Staf Desa | `staf@desakita.id` | `staf1234` |
| Kepala Desa | `kades@desakita.id` | `kades1234` |
| Admin Website | `admin@desakita.id` | `admin1234` |

Passphrase tanda tangan digital demo: `desakita2026`.

Halaman login juga dapat membuka akun hasil registrasi baru (warga atau UMKM). Akun baru dan data layanan disimpan di backend (`desakita-backend/data/db.json`).

## Cakupan halaman

### Publik
- `/` — beranda, hero foto Danau Toba, statistik desa, layanan, berita, agenda, UMKM, APBDes, profil singkat.
- `/berita`, `/berita/:slug` — daftar dan detail berita/pengumuman.
- `/agenda` — kalender interaktif dan agenda mendatang, unduh `.ics`.
- `/katalog`, `/katalog/:id` — katalog UMKM terverifikasi, filter kategori, detail usaha, tombol WhatsApp.
- `/transparansi` — ringkasan APBDes, grafik serapan, rincian pendapatan/belanja.
- `/tentang` — profil, visi-misi, pelayanan, kontak desa.
- `/login`, `/register` — autentikasi dan registrasi warga/UMKM.

### Warga (`/warga`)
- Dashboard ringkasan pengajuan, aspirasi, agenda, dan berita.
- Layanan Administrasi: SKU, SKD, SKTM, validasi berkas JPG/PNG/PDF maksimal 2 MB.
- Lacak pengajuan dan detail timeline, unggah perbaikan, unduh surat PDF.
- Formulir aspirasi/laporan, riwayat, status, dan tanggapan resmi.
- Profil, data kependudukan, notifikasi, reset data demo.

### Pemerintah Desa (`/pemerintah`)
- Dashboard sesuai peran Staf Desa, Kepala Desa, dan Admin Website.
- Layanan Publik: verifikasi berkas oleh Staf Desa, permintaan perbaikan, persetujuan dan tanda tangan elektronik oleh Kepala Desa.
- Laporan Warga: disposisi ke bidang, tanggapan resmi, perubahan status.
- Manajemen UMKM: verifikasi/tolak pengajuan usaha.
- Transparansi Anggaran: edit draf APBDes oleh Admin, pengajuan publikasi, persetujuan oleh Kepala Desa.
- Data Penduduk: pencarian, filter, tambah data contoh.
- Konten & Profil Desa: kelola berita/pengumuman, terbitkan/nonaktifkan, tambah/hapus agenda, editor dengan pratinjau.

### Pelaku UMKM (`/umkm`)
- Dashboard pesanan, stok menipis, produk terlaris, kelengkapan profil.
- Manajemen produk: tambah, ubah, aktif/nonaktifkan, sinkron ke katalog publik.
- Manajemen pesanan: konfirmasi, kirim, selesaikan.
- Laporan penjualan: filter periode, grafik, ekspor CSV/PDF.
- Profil bisnis: edit identitas, kontak, jam operasional, media.
- Pesan pembeli: percakapan, balasan cepat, kirim pesan.
- Notifikasi.

## Struktur

```
src/
  components/      Layout publik, app shell, modal, status badge, upload
  context/         Auth (token JWT), data aplikasi (API backend), toast
  lib/api.js       Helper fetch ke backend
  data/            Data contoh: pengajuan, laporan, berita, agenda, UMKM, APBDes, penduduk
  lib/             Format tanggal/rupiah, helper usaha, generator PDF surat
  pages/
    public/        Halaman publik
    auth/          Login & registrasi
    warga/         Portal warga
    pemerintah/    Portal pemerintah desa
    umkm/          Portal pelaku UMKM
  styles/          Base, public, portal
```

## Integrasi backend

- `src/lib/api.js` — helper `fetch` ke backend, otomatis mengirim header `Authorization: Bearer <token>`. Alamat backend diatur lewat env `VITE_API_URL` (default `http://localhost:3000/api`).
- `src/context/AuthContext.jsx` — login, register, cek sesi (`/auth/me`), update profil (`/auth/profile`). Token dan data user disimpan di `localStorage`.
- `src/context/DataContext.jsx` — mengambil semua data lewat `GET /bootstrap` (sesuai role) atau `GET /public/bootstrap` (belum login), lalu setiap aksi (pengajuan, laporan, UMKM, APBDes, konten, penduduk, notifikasi) memanggil endpoint backend dan memuat ulang data.
- Berkas pengajuan masih berupa metadata (nama, ukuran, tipe); unggahan file nyata belum ada.
- Generator PDF surat berjalan di klien (`src/lib/pdf.js`).

## Deploy ke Vercel

Frontend dan backend di-deploy sebagai **dua project Vercel terpisah** dari repo yang sama.

**Project 1 — frontend:**
1. Import repositori ke Vercel.
2. Root Directory: `desakita-frontend`.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. `vercel.json` sudah berisi rewrite SPA agar rute seperti `/berita/:slug` dan `/warga/pengajuan/:id` tidak 404 saat di-refresh.
7. Set environment variable `VITE_API_URL` ke alamat backend yang sudah di-deploy, misalnya `https://desakita-backend.vercel.app/api`.

**Project 2 — backend:** deploy folder `desakita-backend` sebagai project Vercel terpisah (pakai Supabase untuk database). Langkah lengkapnya ada di `../desakita-backend/README.md` bagian **Deploy ke Vercel**.

## Catatan aset

- Foto Danau Toba dan Kabupaten Dairi: Wikimedia Commons (`Lake_Toba_and_the_surrounding_hills.jpg`, `Kabupaten_Dairi,_Sumatra_Utara_(01).jpg`).
- Foto berita, produk, dan suasana: Unsplash.
- Semua data nama, NIK, alamat, nominal anggaran, dan transaksi adalah data contoh untuk pengembangan.
