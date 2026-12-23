# Panduan Masuk Berdasarkan Role

Dokumen ini menjelaskan cara masuk ke setiap portal DesaKita pada versi frontend saja (tanpa backend).

## Daftar role

| Role | Halaman utama | Keterangan |
|---|---|---|
| Warga | `/warga` | Mengajukan surat, membuat aspirasi/laporan, melihat notifikasi, mengelola profil |
| Pelaku UMKM | `/umkm/dashboard` | Mengelola produk, pesanan, laporan penjualan, profil usaha |
| Pemerintah Desa | `/pemerintah` | Verifikasi surat, aspirasi masyarakat, verifikasi UMKM, APBDes, data penduduk, konten |

## Akun demo

| Role | Nama | Email | NIK | Kata sandi |
|---|---|---|---|---|
| Warga | Budi Santoso | `warga@desakita.id` | `1211021503920004` | `warga1234` |
| Pelaku UMKM | Rina Sihombing | `umkm@desakita.id` | — | `umkm1234` |
| Pemerintah Desa | Sari Simanjuntak | `staf@desakita.id` | — | `staf1234` |

## Cara masuk

### 1. Tombol masuk cepat

Buka `/login`, lalu klik salah satu tombol di bagian **Masuk cepat**:

- **Warga** → langsung masuk ke `/warga`
- **Pelaku UMKM** → langsung masuk ke `/umkm/dashboard`
- **Pemerintah Desa** → langsung masuk ke `/pemerintah`

Cara ini tidak memerlukan email maupun kata sandi.

### 2. Email/NIK dengan kata sandi kosong

Di halaman `/login`:

1. Isi kolom **Email atau NIK** dengan email atau NIK apa saja.
2. Biarkan kolom **Kata sandi (opsional)** kosong.
3. Klik **Masuk**.

Sistem akan langsung masuk sebagai akun demo **Warga** dan membuka `/warga`.

Contoh:

- Email: `warga@desakita.id`, kata sandi kosong → `/warga`
- NIK: `1211021503920004`, kata sandi kosong → `/warga`

### 3. Email/NIK dengan kata sandi akun demo

Jika kolom kata sandi diisi, email/NIK dan kata sandi harus cocok dengan salah satu akun demo:

- Warga: `warga@desakita.id` atau NIK `1211021503920004`, kata sandi `warga1234` → `/warga`
- Pelaku UMKM: `umkm@desakita.id`, kata sandi `umkm1234` → `/umkm/dashboard`
- Pemerintah Desa: `staf@desakita.id`, kata sandi `staf1234` → `/pemerintah`

### 4. Akses langsung portal pemerintah

Portal pemerintah desa tersedia sebagai halaman terpisah dan dapat dibuka tanpa login:

- `/pemerintah`
- `/pemerintah.html`

Pada deploy Vercel, `vercel.json` mengarahkan `/pemerintah` dan `/pemerintah/...` ke `pemerintah.html`.

### 5. Registrasi akun baru

Halaman `/register` dapat membuat akun **Warga** atau **Pelaku UMKM** untuk sesi berjalan. Akun hasil registrasi hanya tersimpan di memori browser dan hilang saat halaman dimuat ulang.

## Setelah masuk

- Warga diarahkan ke `/warga`; membuka halaman pemerintah atau UMKM akan dikembalikan ke halaman warga.
- Pelaku UMKM diarahkan ke `/umkm/dashboard`; membuka halaman warga atau pemerintah akan dikembalikan ke dashboard UMKM.
- Pemerintah Desa diarahkan ke `/pemerintah`; seluruh menu pemerintah tersedia dalam satu role terpadu.

## Catatan

- Tidak ada backend, database, atau environment variable.
- Data dummy dan status login hanya berada di memori browser.
- Reload halaman mengembalikan aplikasi ke kondisi awal.
