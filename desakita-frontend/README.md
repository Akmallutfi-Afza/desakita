# DesaKita — Frontend

Frontend portal pelayanan publik digital terpadu **Desa Tanjung Beringin, Kabupaten Dairi**. Dibangun dengan React JS (Vite) berdasarkan skenario use case dan desain pada folder `Refrensi/` dan `Desain/`.

> Status: **frontend saja**. Belum terhubung ke backend NestJS maupun Supabase. Seluruh data contoh dan perubahan pengguna disimpan di `localStorage` browser.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

Build produksi:

```bash
npm run build
npm run preview
```

## Akun demo

Gunakan tombol **Isi otomatis** pada halaman login, atau ketik manual:

| Peran | Email | Kata sandi |
|---|---|---|
| Warga | `warga@desakita.id` | `warga1234` |
| Pelaku UMKM | `umkm@desakita.id` | `umkm1234` |
| Staf Desa | `staf@desakita.id` | `staf1234` |
| Kepala Desa | `kades@desakita.id` | `kades1234` |
| Admin Website | `admin@desakita.id` | `admin1234` |

Passphrase tanda tangan digital demo: `desakita2026`.

Halaman login juga dapat membuka akun hasil registrasi baru (warga atau UMKM). Akun baru dan data layanan disimpan di browser yang sama.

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
  context/         Auth, data aplikasi (localStorage), toast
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

## Integrasi backend berikutnya

Frontend saat ini memakai `DataContext` sebagai lapisan data tiruan. Saat backend NestJS dan Supabase siap, ganti aksi di `src/context/DataContext.jsx` dengan pemanggilan API (misalnya `fetch`/Axios) tanpa mengubah komponen halaman. Titik integrasi utama:

- Autentikasi dan sesi: `src/context/AuthContext.jsx`.
- Pengajuan surat, verifikasi, tanda tangan, aspirasi, UMKM, APBDes, konten, penduduk: `src/context/DataContext.jsx`.
- Berkas saat ini hanya metadata di memori/localStorage; unggahan nyata perlu disambungkan ke Supabase Storage.
- Generator PDF surat berjalan di klien (`src/lib/pdf.js`); dapat dipindahkan ke backend bila diperlukan.

## Deploy ke Vercel

1. Import repositori ke Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. `vercel.json` sudah berisi rewrite SPA agar rute seperti `/berita/:slug` dan `/warga/pengajuan/:id` tidak 404 saat di-refresh.

## Catatan aset

- Foto Danau Toba dan Kabupaten Dairi: Wikimedia Commons (`Lake_Toba_and_the_surrounding_hills.jpg`, `Kabupaten_Dairi,_Sumatra_Utara_(01).jpg`).
- Foto berita, produk, dan suasana: Unsplash.
- Semua data nama, NIK, alamat, nominal anggaran, dan transaksi adalah data contoh untuk pengembangan.
