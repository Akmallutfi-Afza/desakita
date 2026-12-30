# DesaKita — Portal Pemerintah Desa (Admin)

Project mandiri modul **Pemerintah Desa / Admin** (React + Vite). Terpisah dari modul Warga (`desakita-warga`) dan UMKM (`desakita-umkm`), tetapi memakai backend yang sama (`../desakita-backend`, default `http://localhost:3000/api`).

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

Buka `http://localhost:5176`.

- Build produksi: `npm run build`
- Preview build: `npm run preview`
- Backend lain? Salin `.env.example` menjadi `.env` lalu ubah `VITE_API_URL`.

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Staf Desa | `staf@desakita.id` | `staf1234` |
| Kepala Desa | `kades@desakita.id` | `kades1234` |
| Admin Website | `admin@desakita.id` | `admin1234` |

Portal ini hanya menerima role `staf`, `kades`, dan `admin`. Akun warga/UMKM ditolak saat login. Tidak ada pendaftaran mandiri; menu yang tampil menyesuaikan peran (mis. Kepala Desa untuk persetujuan surat & anggaran, Admin Website untuk verifikasi UMKM & konten).

## Fitur

- Auth: login khusus pemerintah desa, sesi tersimpan di `localStorage`.
- Portal pemerintah (`/pemerintah`):
  - `/pemerintah` — dashboard ringkasan desa sesuai peran.
  - `/pemerintah/layanan` — daftar pengajuan surat warga; detail: verifikasi, minta revisi, setujui (kades), tolak.
  - `/pemerintah/laporan` — laporan/aspirasi warga; detail: teruskan ke unit, beri tanggapan.
  - `/pemerintah/umkm` — daftar usaha; detail: verifikasi/tolak pendaftaran UMKM.
  - `/pemerintah/anggaran` — kelola APBDes: ubah rincian, ajukan, putuskan (kades).
  - `/pemerintah/penduduk` — data penduduk & tambah penduduk.
  - `/pemerintah/konten` — kelola berita & agenda; editor berita baru.
  - `/pemerintah/notifikasi` — notifikasi akun.
- Pencarian global di topbar, badge notifikasi belum dibaca, logout.

## Struktur

```
src/
├── App.jsx              → routing modul pemerintah/admin
├── context/             → AuthContext (role staf/kades/admin), DataContext, ToastContext
├── components/          → AppShell, ProtectedRoute, Modal, dll.
├── pages/
│   ├── auth/            → Login (tanpa register)
│   └── pemerintah/      → dashboard, layanan, laporan, umkm, anggaran, penduduk, konten
├── lib/                 → api client, format
└── styles/              → base, portal
```
