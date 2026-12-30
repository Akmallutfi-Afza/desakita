# DesaKita Backend

Backend sederhana untuk aplikasi DesaKita (sistem informasi desa) menggunakan **NestJS** dan penyimpanan file JSON (`data/db.json`). Tidak perlu install database, cukup jalankan langsung.

Frontend React di folder `../desakita-frontend` sudah tersambung ke backend ini (default `http://localhost:3000/api`).

## Cara Menjalankan

```bash
npm install
npm run start:dev
```

Server jalan di `http://localhost:3000/api`.

- Build: `npm run build`
- Production: `npm run start:prod`
- Port bisa diganti lewat env `PORT` (default 3000)
- Secret JWT bisa diganti lewat env `JWT_SECRET`

Data contoh ada di `data/seed.json`. Saat pertama kali jalan, file itu disalin ke `data/db.json`. Semua perubahan (pengajuan, laporan, produk, dll) disimpan ke `data/db.json`.

Kalau env `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` diisi, data disimpan ke tabel Supabase `desakita_state` (dipakai saat deploy di Vercel, karena filesystem Vercel tidak permanen). Lihat bagian **Deploy ke Vercel** di bawah.

## Akun Demo

| Role  | Email                 | Password   |
|-------|-----------------------|------------|
| warga | warga@desakita.id     | warga1234  |
| umkm  | umkm@desakita.id      | umkm1234   |
| staf  | staf@desakita.id      | staf1234   |
| kades | kades@desakita.id     | kades1234  |
| admin | admin@desakita.id     | admin1234  |

## Struktur Folder

```
src/
├── auth/          → login, register, profil
├── bootstrap/     → kirim semua data awal sesuai role user
├── public/        → data publik (berita, agenda, katalog, transparansi)
├── requests/      → pengajuan surat warga
├── reports/       → aspirasi/laporan warga
├── umkm/          → profil usaha, produk, pesanan, chat
├── pemerintah/    → anggaran, berita, agenda, penduduk
├── notifications/ → notifikasi
├── db/            → service baca/tulis data JSON
├── common/        → guard, decorator role, tipe data, helper
├── app.module.ts
└── main.ts
```

## Endpoint

Semua endpoint pakai prefix `/api`. Endpoint yang butuh login memakai header:

```
Authorization: Bearer <token>
```

### Auth

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| POST | `/auth/login` | Login, dapat token + data user |
| POST | `/auth/register` | Daftar akun (role `warga` atau `umkm`) |
| GET | `/auth/me` | Data user yang sedang login |
| PATCH | `/auth/profile` | Update profil sendiri |

### Publik (tanpa login)

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET | `/public/village` | Profil desa |
| GET | `/public/letter-types` | Jenis surat yang aktif |
| GET | `/public/news` | Berita terbit (`?category=&search=`) |
| GET | `/public/news/:slug` | Detail berita (views bertambah) |
| GET | `/public/agendas` | Agenda desa |
| GET | `/public/catalog` | Katalog produk UMKM (`?category=&businessId=&search=`) |
| GET | `/public/businesses` | Daftar UMKM terverifikasi |
| GET | `/public/businesses/:slug` | Detail UMKM + produk aktif |
| GET | `/public/budgets` | APBDes yang sudah dipublikasikan |
| GET | `/public/summary` | Ringkasan untuk halaman depan |
| GET | `/public/bootstrap` | Semua data publik sekaligus (dipakai frontend saat belum login) |

### Data Awal (setelah login)

| Method | Endpoint | Role | Keterangan |
|--------|----------|------|------------|
| GET | `/bootstrap` | semua | Semua data sesuai role: warga (pengajuan & laporan sendiri), umkm (usaha, produk, pesanan, chat sendiri), petugas (semua data) + data publik |

### Pengajuan Surat

| Method | Endpoint | Role | Keterangan |
|--------|----------|------|------------|
| GET | `/requests` | semua | Warga lihat miliknya, petugas lihat semua (`?status=`) |
| GET | `/requests/:id` | semua | Detail (warga hanya miliknya) |
| POST | `/requests` | warga, umkm | Buat pengajuan baru |
| PATCH | `/requests/:id/verify` | staf, kades, admin | Verifikasi berkas |
| PATCH | `/requests/:id/revision` | staf, kades, admin | Minta perbaikan (`{ note }`) |
| PATCH | `/requests/:id/approve` | kades, admin | Setujui + tanda tangan |
| PATCH | `/requests/:id/reject` | staf, kades, admin | Tolak (`{ reason }`) |
| PATCH | `/requests/:id/resubmit` | warga, umkm | Unggah ulang berkas (`{ files }`) |

### Laporan / Aspirasi

| Method | Endpoint | Role | Keterangan |
|--------|----------|------|------------|
| GET | `/reports` | semua | Warga lihat miliknya, petugas lihat semua |
| GET | `/reports/:id` | semua | Detail laporan |
| POST | `/reports` | warga, umkm | Kirim laporan baru |
| PATCH | `/reports/:id/forward` | staf, kades, admin | Disposisikan ke bidang (`{ unit }`) |
| PATCH | `/reports/:id/respond` | staf, kades, admin | Beri tanggapan (`{ response, status, targetDate }`) |

### UMKM

| Method | Endpoint | Role | Keterangan |
|--------|----------|------|------------|
| GET | `/umkm/business` | umkm | Profil usaha sendiri |
| POST | `/umkm/business` | umkm | Daftarkan usaha |
| PATCH | `/umkm/business` | umkm | Update profil usaha |
| GET | `/umkm/businesses` | staf, kades, admin | Semua usaha (`?status=`) |
| PATCH | `/umkm/businesses/:id/verify` | staf, kades, admin | Verifikasi usaha (`{ approve, note }`) |
| GET | `/umkm/products` | umkm, petugas | Daftar produk |
| POST | `/umkm/products` | umkm | Tambah produk |
| PATCH | `/umkm/products/:id` | umkm | Update produk |
| PATCH | `/umkm/products/:id/toggle` | umkm | Aktif/nonaktifkan produk (katalog ikut berubah) |
| GET | `/umkm/orders` | umkm, petugas | Daftar pesanan |
| PATCH | `/umkm/orders/:id/status` | umkm, petugas | Ubah status pesanan |
| GET | `/umkm/chats` | umkm, petugas | Daftar chat pembeli |
| POST | `/umkm/chats/:id/messages` | umkm | Kirim pesan (`{ text }`) |
| PATCH | `/umkm/chats/:id/read` | umkm | Tandai chat sudah dibaca |

### Pemerintah Desa

| Method | Endpoint | Role | Keterangan |
|--------|----------|------|------------|
| GET | `/pemerintah/dashboard` | staf, kades, admin | Ringkasan jumlah pengajuan, laporan, UMKM, dll |
| GET | `/budgets` | staf, kades, admin | Daftar APBDes |
| POST | `/budgets` | admin, staf | Buat APBDes baru (`{ period, pendapatan, belanja }`) |
| PATCH | `/budgets/:period` | admin, staf | Simpan draf APBDes |
| PATCH | `/budgets/:period/submit` | admin, staf | Ajukan ke Kepala Desa |
| PATCH | `/budgets/:period/decide` | kades | Setujui/tolak (`{ approve, note }`) |
| GET | `/news` | staf, kades, admin | Semua berita (`?status=`) |
| POST | `/news` | admin, staf | Buat berita |
| PATCH | `/news/:id` | admin, staf | Edit berita |
| PATCH | `/news/:id/status` | admin, staf | Ubah status (`Draf`, `Terbit`, `Arsip`) |
| DELETE | `/news/:id` | admin, staf | Hapus berita |
| GET | `/agendas` | staf, kades, admin | Daftar agenda |
| POST | `/agendas` | admin, staf | Tambah agenda |
| PATCH | `/agendas/:id` | admin, staf | Edit agenda |
| DELETE | `/agendas/:id` | admin, staf | Hapus agenda |
| GET | `/residents` | staf, kades, admin | Data penduduk (`?search=`) |
| POST | `/residents` | admin, staf | Tambah penduduk |

### Notifikasi & Lain-lain

| Method | Endpoint | Role | Keterangan |
|--------|----------|------|------------|
| GET | `/notifications` | semua | Notifikasi milik user yang login |
| PATCH | `/notifications/:id/read` | semua | Tandai satu notifikasi dibaca |
| PATCH | `/notifications/read-all` | semua | Tandai semua notifikasi dibaca |
| POST | `/notifications` | admin | Kirim notifikasi manual |
| GET | `/health` | publik | Cek server |
| POST | `/admin/reset` | semua (login) | Kembalikan data ke data contoh. Akun hasil registrasi tetap disimpan |

## Deploy ke Vercel (backend terpisah dari frontend)

Backend ini sudah disiapkan untuk Vercel: entry serverless ada di `api/index.js`, konfigurasi di `vercel.json`, dan penyimpanan data pindah ke Supabase saat env-nya diisi.

### 1. Siapkan database Supabase

Buat project di https://supabase.com, buka **SQL Editor**, lalu jalankan:

```sql
create table if not exists desakita_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
```

Ambil `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` dari **Project Settings → API**. Data contoh (`data/seed.json`) otomatis dimasukkan ke tabel saat request pertama kalau barisnya belum ada, jadi tidak perlu insert manual.

### 2. Deploy backend ke Vercel

1. Di Vercel: **Add New → Project**, import repo GitHub `desakita`.
2. **Root Directory**: `desakita-backend`.
3. Framework preset: **Other** (build command sudah diatur di `vercel.json`: `npm run build`).
4. Tambahkan Environment Variables:
   - `SUPABASE_URL` = URL project Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` = service role key Supabase (rahasia, jangan di-commit)
   - `JWT_SECRET` = string random bebas
5. Deploy. Cek `https://<nama-backend>.vercel.app/api/health` harus mengembalikan `{"status":"ok",...}`.
6. Semua endpoint ada di bawah `/api`, misalnya `https://<nama-backend>.vercel.app/api/public/bootstrap`.

### 3. Deploy frontend ke Vercel (project terpisah)

1. **Add New → Project** lagi, import repo yang sama.
2. **Root Directory**: `desakita-frontend`.
3. Framework preset: **Vite**.
4. Environment Variable: `VITE_API_URL` = `https://<nama-backend>.vercel.app/api`.
5. Deploy.

Catatan:
- Tanpa env Supabase, backend tetap jalan di lokal memakai `data/db.json`.
- `vercel.json` mengarahkan semua request ke function `api/index.js`.
- Function Vercel dibatasi waktu eksekusi (default 10 detik) — cukup untuk endpoint di backend ini.

## Contoh Request

Login:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"warga@desakita.id","password":"warga1234"}'
```

Buat pengajuan surat:

```bash
curl -X POST http://localhost:3000/api/requests \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"letterType":"skd","purpose":"Persyaratan melamar kerja"}'
```
