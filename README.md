# Prototype Web Kedai Bang Jun

Prototype fullstack untuk Digitalisasi Pengelolaan Stok Bahan Baku Kedai Bang Jun
(capstone Asah A26-CS092). Repo ini berisi frontend dan backend sekaligus.

Data bersifat sintetis dari tim Data Science, bukan data operasional kedai.

- Aplikasi: https://kedai-bang-jun.vercel.app
- Layanan AI: https://prototype-ai-stock-assistant.vercel.app
- Repo AI: [prototype-ai-stock-assistant](https://github.com/a26-cs092-capstone/prototype-ai-stock-assistant)
- Repo data: [db-kedai-bang-jun-stok](https://github.com/a26-cs092-capstone/db-kedai-bang-jun-stok) dan [ds_kedai_bang_jun](https://github.com/a26-cs092-capstone/ds_kedai_bang_jun)

## Teknologi

| Lapisan | Framework / library |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 8, Lucide React |
| Backend | Express 5 (Node.js 22+) |
| Database | Supabase PostgreSQL (koneksi langsung via `pg`) |
| AI | FastAPI (repo `prototype-ai-stock-assistant`) |
| Hosting | Vercel (frontend + serverless backend), Supabase (database) |

Struktur: `web/` berisi frontend, `server/` berisi backend, `api/index.js` adalah
entry serverless Vercel.

## Menjalankan

Butuh Node.js 22+ dan connection string PostgreSQL Supabase. Buat `.env`:

```
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/postgres
AI_SERVICE_URL=http://localhost:8000
```

Jangan pernah commit `.env`.

```bash
npm install
npm run build          # build frontend ke web/dist
npm start              # http://localhost:3000
```

Development:

```bash
npm run dev              # backend auto-reload
npm run dev --prefix web # frontend Vite di 5173 (proxy /api ke 3000)
```

## Autentikasi

- Login di `/login` dengan akun di tabel `app_users` (default seed: `admin` / `admin123`).
- Password disimpan dengan scrypt + salt, sesi berupa token acak di `app_sessions` (berlaku 7 hari).
- Semua endpoint `/api/v1/*` selain login wajib `Authorization: Bearer <token>`.
- Percobaan login dibatasi 10 kegagalan per 15 menit per IP atau username.
- Respons memakai security headers (`X-Frame-Options`, `nosniff`, HSTS, dll.).

## API

Base URL: `/api/v1`

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/auth/login` | `{username, password}` → token |
| GET | `/auth/me` | profil sesi aktif |
| POST | `/auth/logout` | hapus sesi |
| GET | `/materials` | daftar bahan, stok, dan status |
| GET | `/materials/:id` | detail bahan dan 20 transaksi terakhir |
| POST | `/materials` | tambah bahan `{name, unit, minimumStock}` |
| PATCH | `/materials/:id` | ubah bahan `{name, unit, minimumStock, active}` |
| GET | `/transactions?search=&type=&from=&to=&page=&pageSize=` | riwayat terpagasi |
| GET | `/transactions/:id` | detail transaksi |
| POST | `/transactions/stock-in` | `{materialId, quantity, unit, date, time, notes}` |
| POST | `/transactions/stock-out` | `{materialId, quantity, unit, reason, date, time, notes}` |
| GET | `/dashboard/summary` | ringkasan jumlah per status |
| GET | `/dashboard/attention` | bahan Menipis dan Kritis |
| GET | `/ai/health` | status layanan AI |
| POST | `/ai/predict` | `{features}` → prediksi status stok H+1 |
| POST | `/ai/assistant` | `{question, stockSummary}` → jawaban asisten |

Semua request dan response memakai nama field frontend; backend menerjemahkan ke
nama kolom database.

## Data

- 69 bahan dan 4.800 transaksi sintetis dari tim Data Science.
- Status stok dihitung view `v_stok_bahan`: `BELUM_DIATUR`, `Kritis` (<= 50% minimum),
  `Menipis` (<= minimum), `Normal`.
- `stok_minimum` memakai nilai demo untuk sebagian bahan.

## Pengujian

- Laporan QA: `qa-and-docs/QA_REPORT.md`
- Suite API otomatis: `node qa-and-docs/api-tests.mjs` (21 skenario, hasil terakhir di `qa-and-docs/last-run.json`)

## Deploy

- `vercel.json` mengatur build frontend dan function `api/index.js`.
- Environment Vercel: `DATABASE_URL`, `AI_SERVICE_URL`.
- Push ke `main` otomatis deploy produksi.

## Catatan

- Data sintetik harus diganti sebelum dipakai operasional.
- Ambang status dan stok minimum masih asumsi, belum dikonfirmasi pemilik kedai.
- RLS Supabase aktif, tetapi backend memakai role database yang melewati RLS;
  policy belum dibuat.
