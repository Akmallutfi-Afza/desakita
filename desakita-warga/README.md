# DesaKita — Portal Warga

Project mandiri modul **Warga**: situs publik Desa Tanjung Beringin + portal layanan warga (React + Vite). Terpisah dari modul UMKM (`desakita-umkm`) dan Pemerintah/Admin (`desakita-admin`), tetapi memakai backend yang sama (`../desakita-backend`, default `http://localhost:3000/api`).

## Menjalankan

1. Pastikan backend DesaKita sudah jalan di `http://localhost:3000/api`:

```bash
cd ../desakita-backend
npm install
npm run start:dev
```

2. Install & jalankan project ini:

```bash
npm install
npm run dev
```

Buka `http://localhost:5174`.

- Build produksi: `npm run build`
- Preview build: `npm run preview`
- Backend lain? Salin `.env.example` menjadi `.env` lalu ubah `VITE_API_URL`.

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Warga | `warga@desakita.id` | `warga1234` |

Portal ini hanya menerima akun dengan role `warga`. Akun UMKM/pemerintah akan ditolak saat login. Warga baru bisa mendaftar lewat halaman `/register`.

## Fitur

- Publik: beranda, berita & detail, agenda (unduh `.ics`), katalog UMKM & detail usaha, transparansi APBDes, tentang desa.
- Auth: login (khusus warga), daftar akun warga, sesi tersimpan di `localStorage`.
- Portal warga (`/warga`): beranda, layanan administrasi surat (jenis surat, formulir, unggah berkas), lacak pengajuan & detail (ajukan ulang saat revisi, unduh PDF), aspirasi & laporan (buat, pantau, detail), notifikasi, profil saya.
- Pencarian global di topbar, notifikasi belum dibaca, logout.

## Struktur

```
src/
├── App.jsx              → routing modul warga + halaman publik
├── context/             → AuthContext (role warga), DataContext, ToastContext
├── components/          → AppShell, PublicLayout, ProtectedRoute, dll.
├── pages/
│   ├── public/          → beranda, berita, agenda, katalog, transparansi, tentang
│   ├── auth/            → Login, Register (khusus warga)
│   └── warga/           → dashboard, layanan, pengajuan, laporan, profil
├── lib/                 → api client, format, pdf, business
└── styles/              → base, public, portal
```
