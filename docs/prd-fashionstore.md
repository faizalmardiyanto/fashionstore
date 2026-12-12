# Product Requirement Document (PRD) — FashionStore

**Versi:** 1.0  
**Fase:** Phase 2 — Requirement Analysis  
**Produk:** FashionStore (E-Commerce Fashion Retail)  
**Referensi Phase 1:** [product-discovery-document.md](file:///C:/Users/faiza/.gemini/antigravity/brain/1b1d1ceb-415e-4278-990f-6d80a296c65b/product-discovery-document.md)  
**Status:** Menunggu Persetujuan Stakeholder (Gate ke Phase 3: System Design)

---

## 1. Project Overview

**FashionStore** adalah platform e-commerce ritel fashion berbasis web (B2C Direct-to-Consumer) untuk menjual produk fashion meliputi **Pakaian, Celana, Sepatu, Tas, dan Aksesoris**. Platform ini melayani dua aktor utama:
1. **Customer:** Pelanggan yang menelusuri katalog, memilih varian produk (ukuran & warna), mengelola keranjang belanja, melakukan checkout & pembayaran (via *payment gateway sandbox*), melacak status pengiriman, serta memberikan ulasan produk.
2. **Admin:** Pengelola toko yang memantau performa penjualan melalui dashboard, mengelola produk & varian SKU, mengontrol stok & riwayat inventaris, memproses pesanan & verifikasi pembayaran, mengelola akun pelanggan, memoderasi ulasan, serta mengekspor laporan bisnis.

### Business Objectives
- Mempermudah pelanggan membeli produk fashion secara online melalui pengalaman belanja yang modern, responsif, cepat, dan aman.
- Menyediakan katalog terstruktur dengan pencarian, kategori, sorting, dan filter multi-kriteria (harga, kategori, ukuran, warna).
- Menjamin akurasi stok berbasis varian (**Produk × Ukuran × Warna**) secara real-time untuk mencegah *overselling*.
- Menyederhanakan alur transaksi, kalkulasi ongkos kirim, pembayaran sandbox, dan transparansi status pengiriman.
- Memberdayakan admin dalam mengelola katalog, inventaris, pesanan, pelanggan, ulasan, dan laporan dalam satu dashboard terpadu.

---

## 2. Tech Stack Decision & Rationale

Sesuai instruksi arsitektur (*pilih satu kombinasi teknologi yang paling sesuai dan jelaskan alasannya sebelum implementasi*), berikut kombinasi teknologi yang ditetapkan untuk **FashionStore**:

| Layer | Teknologi Terpilih | Alasan Teknis & Bisnis |
| :--- | :--- | :--- |
| **Frontend** | **React.js (Vite + TypeScript) + Tailwind CSS** | Komponen UI modular, *state management* bersih untuk keranjang & pemilih varian dinamis, performa build cepat (Vite), *utility-first styling* responsif dengan Tailwind CSS, serta *type safety* dari TypeScript untuk meminimalkan bug UI/API contract. |
| **Backend** | **Node.js + Express.js (TypeScript)** | Ekosistem bahasa tunggal (TypeScript full-stack) mempercepat pengembangan dan konsistensi validasi DTO; arsitektur REST API modular (Controller–Service–Repository) mudah diuji, dirawat, dan dikembangkan. |
| **Database & ORM** | **PostgreSQL + Prisma ORM** | Data e-commerce bersifat sangat relasional (User, Product, Variant, Cart, Order, OrderItem, Payment, StockHistory). PostgreSQL mendukung **ACID Transactions & Row-Level Locking** yang krusial untuk mencegah *race condition* / *overselling* stok varian. Prisma menyediakan skema deklaratif, migrasi terstruktur, dan query aman dari SQL Injection. |
| **Authentication & Security** | **JWT (Access Token + Refresh Token) + bcrypt + RBAC** | Stateless API authentication yang aman, mendukung pemisahan peran tegas (`CUSTOMER` dan `ADMIN`), hashing password standar industri (`bcrypt`), validasi input skema (`Zod`), `helmet`, dan `rate-limiting`. |
| **Payment Sandbox** | **Payment Sandbox Gateway (Midtrans Snap Sandbox-compatible + Built-in Sandbox Simulator)** | Mendukung alur pembayaran gateway nyata (token/redirect, *webhook callback signature*, status `PENDING`, `PAID`, `FAILED`, `EXPIRED`) sekaligus memiliki mode simulator sandbox lokal agar seluruh alur pengujian & demo berjalan andal tanpa ketergantungan kredensial eksternal. |
| **Version Control & Deployment** | **Git + GitHub; Deploy via Vercel (FE) + Render/Railway/VPS + Managed PostgreSQL** | Pemisahan deployment frontend/backend memudahkan *CI/CD*, manajemen SSL otomatis, dan skalabilitas independen. |

---

## 3. User Roles & Permissions Matrix

| Kapabilitas / Modul | Guest (Belum Login) | Customer (Authenticated) | Admin (Authenticated) |
| :--- | :---: | :---: | :---: |
| Melihat Homepage, Katalog, Detail Produk, Filter & Ulasan | ✅ | ✅ | ✅ |
| Registrasi, Login, Lupa Password | ✅ | ✅ (Kelola Profil) | ✅ (Kelola Akun Admin) |
| Mengelola Keranjang Belanja (Server-validated) | ⚠️ (Simpan lokal / wajib login saat checkout) | ✅ | ❌ |
| Checkout, Pembayaran & Manajemen Pesanan Pribadi | ❌ | ✅ | ❌ |
| Memberikan Rating & Ulasan (Verified Buyer) | ❌ | ✅ | ❌ |
| Mengelola Produk, Kategori, Varian & Stok | ❌ | ❌ | ✅ |
| Memproses Pesanan, Verifikasi Pembayaran & Pengiriman | ❌ | ❌ | ✅ |
| Melihat Dashboard, Kelola Customer, Moderasi Ulasan & Export Laporan | ❌ | ❌ | ✅ |

---

## 4. Core Business Rules & Assumptions

Aturan bisnis berikut ditetapkan sebagai standar sistem (silakan koreksi pada review Phase 2 jika ada penyesuaian):

1. **Mata Uang & Bahasa:** Sistem menggunakan Bahasa Indonesia sebagai bahasa antarmuka utama dan **IDR (Rupiah)** sebagai mata uang default (disimpan dalam bilangan bulat di backend untuk presisi kalkulasi).
2. **Struktur Varian & SKU:** Setiap produk memiliki minimal 1 varian aktif yang didefinisikan oleh kombinasi unik `(product_id, size_id, color_id)` dengan kode `SKU` unik, stok masing-masing, serta opsi harga penyesuaian/harga dasar produk.
3. **Validasi Stok Atomik:**
   - Keranjang belanja memvalidasi bahwa jumlah item tidak melebihi stok varian tersedia saat penambahan/pembaruan kuantitas.
   - Saat *Checkout* (pembuatan order), sistem menggunakan transaksi database atomik untuk mengunci baris varian, memverifikasi stok ulang, dan mengurangi stok varian sekaligus mencatat `StockHistory` (`ORDER_DEDUCTION`).
4. **Aturan Pembatalan Pesanan (*Order Cancellation*):**
   - **Customer** dapat membatalkan pesanan secara mandiri apabila status pesanan masih `PENDING_PAYMENT` atau `PAID` (selama belum berstatus `PROCESSING` / `SHIPPED` / `DELIVERED`).
   - **Admin** dapat membatalkan pesanan sebelum status `SHIPPED` dengan wajib menyertakan alasan pembatalan.
   - Setiap pembatalan otomatis mengembalikan stok varian ke inventaris dan mencatat `StockHistory` (`ORDER_CANCEL_RESTORE`).
5. **Aturan Ulasan (*Verified Purchase Review*):**
   - Pelanggan hanya dapat menulis rating (1–5 bintang) dan ulasan untuk produk yang pernah dibelinya dengan status pesanan `DELIVERED` / `COMPLETED` (maksimal 1 ulasan per item pesanan).
   - Admin berhak menyembunyikan (*hide*) atau menampilkan (*publish*) ulasan melalui fitur moderasi apabila mengandung konten tidak pantas/spam.
6. **Kalkulasi Ongkos Kirim (MVP):**
   - Tersedia pilihan metode pengiriman (mis. *Reguler*, *Express*, *Same-Day*) dengan tarif terstruktur yang dihitung dan divalidasi di sisi server (berdasarkan metode + berat/estimasi zona), bukan dipercaya dari input klien.
7. **Status Siklus Hidup Pesanan (*Order State Machine*):**
   - `PENDING_PAYMENT` → `PAID` → `PROCESSING` → `SHIPPED` → `DELIVERED` (atau `CANCELLED` / `PAYMENT_FAILED`).

---

## 5. Product Scope & Feature Breakdown

### A. Customer Scope (9 Modul)
1. **Homepage:** Hero banner dinamis, Featured Products, New Arrivals, Best Sellers, Promotional Banners, navigasi Product Categories.
2. **Authentication & Session:** Register, Login, Logout, Forgot Password (reset token via email/simulasi link reset aman), serta proteksi rute.
3. **Product Catalog:** Grid produk responsif, navigasi kategori, *keyword search*, filter multi-kriteria (rentang harga, kategori, ukuran, warna), *sorting* (terbaru, harga terendah, harga tertinggi, rating tertinggi, terlaris), tampilan rata-rata rating.
4. **Product Detail:** Galeri multi-gambar, deskripsi & spesifikasi bahan, harga, pemilih ukuran (*size selector*) & warna (*color swatch*) interaktif dengan indikator stok real-time per kombinasi, ulasan & distribusi rating pelanggan, serta *Related Products*.
5. **Shopping Cart:** Tambah ke keranjang berdasarkan varian terpilih, ubah kuantitas, hapus item, ringkasan subtotal otomatis, validasi ketersediaan varian & stok sebelum lanjut ke checkout.
6. **Checkout:** Pemilihan/pengisian alamat pengiriman, pemilihan metode pengiriman & kalkulasi ongkos kirim, ringkasan item & total tagihan, pemilihan metode pembayaran sandbox, serta halaman konfirmasi pesanan.
7. **Order Management:** Daftar riwayat pesanan, detail transaksi & item, badge status pembayaran & pengiriman, informasi resi & timeline pelacakan status (*order tracking*), serta tombol pembatalan sesuai aturan bisnis.
8. **Customer Profile:** Pengelolaan data pribadi (nama, telepon), buku alamat (*Address Management*: tambah, edit, hapus, set *default address*), ganti password, serta akses cepat riwayat pesanan.
9. **Reviews & Ratings:** Pemberian rating & ulasan untuk pesanan selesai, serta tab riwayat ulasan yang pernah ditulis pelanggan.

### B. Admin Scope (7 Modul)
1. **Admin Dashboard:** Kartu metrik KPI (Total Revenue, Total Orders, Total Customers, Total Products), daftar transaksi terbaru, serta grafik statistik penjualan (harian/bulanan).
2. **Product Management:** CRUD produk, upload multi-gambar produk, CRUD kategori, CRUD master ukuran & warna, serta pengelolaan varian produk (SKU, stok awal, status aktif).
3. **Inventory Management:** Tabel kontrol stok seluruh varian, fitur penyesuaian stok (*Stock Adjustment*: penambahan/pengurangan manual dengan alasan), notifikasi/filter *Low-Stock Alert* (berdasarkan ambang batas stok minimum), dan log *Stock History*.
4. **Order Management:** Daftar seluruh pesanan dengan filter status/tanggal/pencarian, detail transaksi & pembayaran, verifikasi pembayaran (untuk metode manual/cek status sandbox), pembaruan status pesanan + input nomor resi pengiriman.
5. **Customer Management:** Daftar pelanggan terdaftar, detail profil & riwayat pesanan pelanggan, serta pengelolaan status akun (Aktif / Nonaktif).
6. **Review Management:** Daftar ulasan masuk dengan filter rating/status moderasi, serta aksi moderasi (*Approve/Show* atau *Hide*).
7. **Reporting:** Laporan penjualan per periode, ringkasan status pesanan, laporan performa produk (terlaris & pendapatan tertinggi), serta fitur ekspor laporan (CSV/PDF).

---

## 6. Product Success Metrics (KPIs)

| Metrik | Target Evaluasi MVP |
| :--- | :--- |
| **Checkout Completion Rate** | ≥ 95% alur checkout valid berhasil menghasilkan order & status pembayaran tersinkronisasi. |
| **Inventory Accuracy (Zero Oversell)** | 0 kasus *overselling* pada uji konkurensi checkout varian yang sama. |
| **API Response Time (P95)** | < 300 ms untuk endpoint katalog & detail produk. |
| **Responsive Usability** | 100% halaman Customer bebas horizontal scroll dan berfungsi penuh pada viewport Mobile (375px), Tablet (768px), dan Desktop (1280px+). |
| **Security Compliance** | 100% endpoint terproteksi RBAC, tidak ada kalkulasi harga yang mengandalkan payload klien, dan lolos pengujian kerentanan dasar OWASP Top 10. |
