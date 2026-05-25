# Coffee Shop — Backend + Supabase Migration

## Stack
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Express.js (Vercel Serverless, `/api/index.js`)
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Deploy**: Vercel

## Struktur Folder
```
coffee-shop/
├── api/
│   ├── index.js          # Express app entry (Vercel)
│   └── middleware/
│       └── auth.js       # Bearer token verification
├── db/
│   ├── schema.sql        # SQL migrations (run in Supabase)
│   └── supabase.js       # Backend Supabase client
├── src/
│   ├── lib/
│   │   ├── api.js        # API helper (fetch + Bearer token)
│   │   └── supabase.js   # Frontend Supabase client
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

## API Endpoints
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | /api/auth/signup | No | Daftar user |
| POST | /api/auth/login | No | Login (via Supabase Auth) |
| POST | /api/auth/logout | Yes | Logout |
| GET | /api/auth/me | Yes | User saat ini |
| GET | /api/menu | Yes | List menu (?category=) |
| POST | /api/menu | Yes | Tambah menu |
| PUT | /api/menu/:id | Yes | Edit menu |
| DELETE | /api/menu/:id | Yes | Hapus menu |
| POST | /api/orders | Yes | Buat order baru |
| GET | /api/orders | Yes | Riwayat (?period=harian/mingguan/bulanan) |
| GET | /api/orders/stats | Yes | Statistik dashboard |

## Database Tables (Supabase)
Jalankan `db/schema.sql` di Supabase SQL Editor untuk membuat tabel + seed data.

## Environment Variables
- `SUPABASE_URL`, `SUPABASE_ANON_KEY` — Backend (Vercel environment)
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` — Frontend (Vite)

## Dependencies
```bash
# Backend
npm install express @supabase/supabase-js @supabase/ssr cors dotenv

# Frontend
npm install react-hot-toast
```

### Package list
| Package | Versi | Keterangan |
|---------|-------|------------|
| express | ^5.x | Web framework (Vercel serverless) |
| @supabase/supabase-js | ^2.x | Supabase client (frontend & backend) |
| @supabase/ssr | ^0.x | Supabase SSR helpers |
| cors | ^2.x | CORS middleware |
| dotenv | ^16.x | Load .env di local development |
| react-hot-toast | ^2.x | Toast notifications |

## Development
```bash
# Terminal 1 - Express API server (port 3001)
npm run dev:api

# Terminal 2 - Vite frontend (port 5173)
npm run dev
```

## Setup
1. Buat project di [supabase.com](https://supabase.com)
2. Jalankan `db/schema.sql` di SQL Editor
3. Buat user di Supabase Auth panel (email/password)
4. Copy `.env.example` → `.env` dan isi credentials
5. `npm run dev:api` + `npm run dev` untuk development

## Deploy ke Vercel
1. Push ke GitHub
2. Import project di Vercel
3. Set environment variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. Deploy
