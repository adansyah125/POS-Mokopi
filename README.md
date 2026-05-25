# Mokopi ☕ — Coffee Shop POS

Aplikasi Point of Sale (POS) untuk coffee shop berbasis web. Dibangun dengan React + Vite + Tailwind CSS di frontend, Express.js di backend, dan Supabase sebagai database & autentikasi.

## Fitur

- **Dashboard** — Ringkasan omzet, transaksi, dan statistik harian
- **Point of Sale** — Pilih produk, atur jumlah, bayar tunai/QRIS, cetak struk
- **Manajemen Menu** — Tambah, edit, hapus menu dengan kategori (Kopi/Non-Kopi/Makanan)
- **Laporan** — Riwayat transaksi, grafik penjualan, filter harian/mingguan/bulanan
- **Autentikasi** — Login via Supabase Auth

## Tech Stack

| Bagian | Teknologi |
|--------|-----------|
| Frontend | React 19, Vite 7, Tailwind CSS 4 |
| Backend | Express.js (Vercel Serverless) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Deploy | Vercel |

## Cara Clone & Install

```bash
# 1. Clone repository
git clone https://github.com/username/coffee-shop.git
cd coffee-shop

# 2. Install semua dependencies
npm install

# 3. Setup environment variables
cp .env.example .env

# 4. Edit .env — isi credentials Supabase-mu
#    Dapatkan di https://supabase.com/dashboard/project/{project-id}/settings/api

# 5. Setup database
#    Buka Supabase Dashboard → SQL Editor
#    Copy paste isi db/schema.sql → Run

# 6. Buat user
#    Supabase Dashboard → Authentication → Users → Add User

# 7. Jalankan (2 terminal)
npm run dev:api    # Express API server → http://localhost:3001
npm run dev        # Vite frontend    → http://localhost:5173
```

Buka **http://localhost:5173** dan login dengan user yang sudah dibuat di Supabase.

## Environment Variables

Buka `.env` dan isi:

```
# Backend
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# Frontend (wajib pakai prefix VITE_)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## API Endpoints

| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | /api/auth/login | No | Login |
| POST | /api/auth/logout | Yes | Logout |
| GET | /api/auth/me | Yes | User saat ini |
| GET | /api/menu | Yes | List menu |
| POST | /api/menu | Yes | Tambah menu |
| PUT | /api/menu/:id | Yes | Edit menu |
| DELETE | /api/menu/:id | Yes | Hapus menu |
| POST | /api/orders | Yes | Buat order |
| GET | /api/orders | Yes | Riwayat transaksi |
| GET | /api/orders/stats | Yes | Statistik dashboard |

## Struktur Folder

```
coffee-shop/
├── api/
│   ├── index.js            # Express app (Vercel serverless)
│   └── middleware/
│       └── auth.js         # Verifikasi token
├── db/
│   ├── schema.sql          # SQL migrations
│   └── supabase.js         # Backend Supabase client
├── src/
│   ├── lib/
│   │   ├── api.js          # API helper
│   │   └── supabase.js     # Frontend Supabase client
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── PointOfSale.jsx
│   │   ├── DaftarMenu.jsx
│   │   ├── Laporan.jsx
│   │   └── Login.jsx
│   ├── components/
│   │   └── Struk.jsx
│   └── App.jsx
├── vercel.json
└── .env.example
```

## Deploy ke Vercel

```bash
# 1. Push ke GitHub
git add .
git commit -m "initial commit"
git push origin main

# 2. Import project di https://vercel.com

# 3. Set environment variables di Vercel:
#    SUPABASE_URL
#    SUPABASE_ANON_KEY
#    VITE_SUPABASE_URL
#    VITE_SUPABASE_ANON_KEY

# 4. Deploy
```
