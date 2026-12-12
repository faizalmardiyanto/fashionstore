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

## 2. Deployment Produksi (Recommended Cloud Setup)

### A. Database (Managed PostgreSQL 16 / Docker)
1. Jalankan PostgreSQL 16 (`docker compose up -d` atau layanan seperti Neon / Supabase / RDS).
2. Set `DATABASE_URL` pada environment produksi dan matikan embedded mode (`USE_EMBEDDED_POSTGRES="false"`).
3. Jalankan migrasi:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

### B. Backend API (Render / Railway / VPS + Docker)
- Gunakan `backend/Dockerfile`.
- Wajib konfigurasi environment variables produksi:
  - `NODE_ENV=production`
  - `PORT=4000`
  - `DATABASE_URL=<production-postgres-url>`
  - `JWT_SECRET=<random-64-char-secret>`
  - `CORS_ORIGIN=https://fashionstore.domainanda.com`
  - `USE_EMBEDDED_POSTGRES=false`
  - `PAYMENT_WEBHOOK_SECRET=<strong-webhook-secret>`

### C. Frontend SPA (Vercel / Netlify / Nginx)
- Build command: `npm run build` (output `frontend/dist`).
- Arahkan proxy `/api` dan `/uploads` ke domain backend produksi (via `vercel.json` rewrites atau Nginx reverse proxy).

### D. Domain, SSL & Verification
1. Arahkan DNS `A`/`CNAME` domain ke layanan hosting (Vercel & Render otomatis menyediakan sertifikat SSL/TLS Let's Encrypt; untuk VPS gunakan Nginx + Certbot `certbot --nginx`).
2. Verifikasi setelah deployment:
   - `GET https://api.domainanda.com/api/v1/health` mengembalikan `200 OK`.
   - Login Admin & Customer berfungsi melalui HTTPS.
   - Uji alur checkout + callback pembayaran sandbox berhasil.
