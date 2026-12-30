# DesaKita — Portal UMKM

Project mandiri modul **Pelaku UMKM** (React + Vite). Terpisah dari modul Warga (`desakita-warga`) dan Pemerintah/Admin (`desakita-admin`), tetapi memakai backend yang sama (`../desakita-backend`, default `http://localhost:3000/api`).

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

Buka `http://localhost:5175`.

- Build produksi: `npm run build`
- Preview build: `npm run preview`
- Backend lain? Salin `.env.example` menjadi `.env` lalu ubah `VITE_API_URL`.

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Pelaku UMKM | `umkm@desakita.id` | `umkm1234` |

Portal ini hanya menerima akun dengan role `umkm`. Akun warga/pemerintah akan ditolak saat login. Pelaku UMKM baru bisa mendaftar lewat halaman `/register`; profil usaha yang dibuat akan menunggu verifikasi Admin Website.

## Fitur

- Auth: login (khusus UMKM), daftar akun pelaku UMKM (nama usaha, NIK, kontak), sesi tersimpan di `localStorage`.
- Portal UMKM (`/umkm`):
  - `/umkm/dashboard` — ringkasan pesanan, pendapatan, stok menipis, status verifikasi usaha.
  - `/umkm/produk` — tambah/ubah produk, aktif/nonaktifkan, atur stok & harga.
  - `/umkm/pesanan` — daftar pesanan & ubah status pesanan.
  - `/umkm/laporan` — laporan penjualan.
  - `/umkm/profil` — lengkapi profil usaha (kategori, deskripsi, alamat, jam buka, WhatsApp).
  - `/umkm/pesan` — chat dengan pembeli, tandai dibaca.
  - `/umkm/notifikasi` — notifikasi akun.
- Pencarian global di topbar, badge pesan belum dibaca, logout.

## Struktur

```
src/
├── App.jsx              → routing modul UMKM
├── context/             → AuthContext (role umkm), DataContext, ToastContext
├── components/          → AppShell, ProtectedRoute, Modal, dll.
├── pages/
│   ├── auth/            → Login, Register (khusus UMKM)
│   └── umkm/            → dashboard, produk, pesanan, laporan, profil, pesan
├── lib/                 → api client, format, business
└── styles/              → base, portal
```
