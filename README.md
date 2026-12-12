# FashionStore — Modern Fashion Retail E-Commerce

Platform e-commerce ritel fashion full-stack (Customer Storefront & Admin Console) yang dibangun dengan arsitektur modular menggunakan **React.js + TypeScript + Tailwind CSS**, **Node.js + Express.js + TypeScript**, dan **PostgreSQL + Prisma ORM**.

## Fitur Utama
- **Customer Storefront:** Homepage dinamis, autentikasi JWT + reset password, katalog multi-filter (kategori, harga, ukuran, warna, sorting), pemilih varian stok real-time, keranjang belanja tervalidasi stok, checkout atomik, Payment Gateway Sandbox, pelacakan & pembatalan pesanan, profil & buku alamat, serta ulasan *Verified Buyer*.
- **Admin Console:** Dashboard KPI & grafik penjualan, manajemen produk/kategori/ukuran/warna/varian & upload gambar, manajemen inventaris (*low-stock alert* & *stock history*), pemrosesan pesanan + verifikasi pembayaran + nomor resi, manajemen pelanggan, moderasi ulasan, dan laporan penjualan + ekspor CSV.

## Quick Start (Lokal)
```bash
# 1. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 2. Salin environment backend (sudah memakai Embedded PostgreSQL secara default)
cp backend/.env.example backend/.env

# 3. Push skema database & seed data awal
npm run db:bootstrap

# 4. Jalankan Backend (port 4000) & Frontend (port 5173) di 2 terminal terpisah
npm run dev:backend
npm run dev:frontend
```

## Akun Demo
- **Admin:** `admin@fashionstore.id` / `Admin123!`
- **Customer:** `rania@fashionstore.id` / `Customer123!`

## Pengujian & Build
```bash
# Jalankan integration, concurrency & security test suite
npm test

# Build produksi backend & frontend
npm run build
```

## Dokumentasi Lengkap
Seluruh dokumentasi siklus hidup pengembangan tersedia di folder `docs/`:
- [Product Discovery](docs/product-discovery-document.md)
- [PRD](docs/prd-fashionstore.md) & [SRS](docs/srs-fashionstore.md)
- [User Stories & Acceptance Criteria](docs/user-stories-acceptance-criteria.md)
- [System Design Diagrams (Use Case, Activity, Flowchart, DFD)](docs/system-design-diagrams.md)
- [Database Design & ERD](docs/database-design-erd.md)
- [System Architecture & REST API Specification](docs/system-architecture-and-api.md)
- [UI/UX Design Specification](docs/ui-ux-design-specification.md)
- [Testing Report](docs/testing-report.md)
- [Deployment Guide](docs/deployment-guide.md)
- [User Manual](docs/user-manual.md)
