# Deployment & Installation Guide — FashionStore

**Fase:** Phase 7 — Deployment

---

## 1. Menjalankan Secara Lokal (Development)

### Prasyarat
- Node.js v20+ (`v26.13.0` terverifikasi) & npm
- Opsional: Docker + PostgreSQL 16 (atau gunakan mode *Embedded PostgreSQL* bawaan tanpa instalasi DB eksternal)

### Langkah Instalasi
1. **Install dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
2. **Konfigurasi Environment Backend (`backend/.env`):**
   Salin `backend/.env.example` menjadi `backend/.env`. Untuk menjalankan tanpa server Postgres eksternal, biarkan `USE_EMBEDDED_POSTGRES="true"`.
3. **Migrasi Skema & Seed Data:**
   ```bash
   npm run db:bootstrap
   ```
4. **Jalankan Backend & Frontend (2 terminal):**
   ```bash
   # Terminal 1 (API di http://localhost:4000)
   npm run dev:backend

   # Terminal 2 (UI di http://localhost:5173)
   npm run dev:frontend
   ```

---

## 2. Deployment Online Gratis Tanpa Kartu Kredit (Vercel All-in-One + Neon)

Repositori sudah dilengkapi `api/index.ts`, `vercel.json`, serta aset statis di `frontend/public/uploads/products/` agar **Frontend React dan Backend Express berjalan sekaligus di Vercel** dengan **Neon PostgreSQL**.

### Langkah 1 — Buat Database di Neon (`neon.tech`)
1. Daftar/login di https://neon.tech (gratis, tanpa kartu kredit).
2. Buat project baru (PostgreSQL 16) lalu salin **Connection String** (`postgresql://...?sslmode=require`).
3. Push skema Prisma & isi data awal (seed) dari komputer Anda ke Neon:
   ```powershell
   cd backend
   $env:DATABASE_URL="<PASTE_CONNECTION_STRING_NEON_ANDA>"
   $env:USE_EMBEDDED_POSTGRES="false"
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

### Langkah 2 — Push ke GitHub & Deploy ke Vercel (`vercel.com`)
1. Pastikan commit terbaru sudah di-push ke GitHub (`git push`).
2. Login ke https://vercel.com (Hobby plan gratis, tanpa kartu kredit).
3. Klik **Add New... → Project** → pilih repository GitHub `fashionstore`.
4. Biarkan **Root Directory** di root (`.`), karena `vercel.json` sudah mengatur build `backend` + `frontend` otomatis.
5. Tambahkan **Environment Variables** di Vercel:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(paste Connection String dari Neon)*
   - `USE_EMBEDDED_POSTGRES` = `false`
   - `JWT_SECRET` = *(string acak minimal 32 karakter)*
   - `JWT_EXPIRES_IN` = `7d`
   - `PAYMENT_WEBHOOK_SECRET` = *(secret webhook pilihan Anda)*
6. Klik **Deploy**. Setelah live, uji endpoint `https://<domain-vercel-anda>/api/v1/health` dan buka halaman utama toko!

> [!NOTE]
> Pada mode Vercel Serverless, upload gambar baru oleh Admin disimpan sementara ke `/tmp/uploads` (ephemeral). Seluruh gambar katalog awal tetap tampil permanen melalui `frontend/public/uploads/products/`.

---

## 3. Alternatif Deployment (Docker / VPS)

Gunakan `docker-compose.yml`, `backend/Dockerfile`, dan `frontend/Dockerfile` untuk deployment kontainer penuh di VPS dengan reverse proxy Nginx + SSL Let's Encrypt (`certbot --nginx`).
