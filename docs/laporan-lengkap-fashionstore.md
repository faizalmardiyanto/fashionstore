# LAPORAN LENGKAP PROYEK PENGEMBANGAN PERANGKAT LUNAK
## **FASHIONSTORE â€” PLATFORM E-COMMERCE RITEL FASHION**

---

**Nama Proyek:** FashionStore  
**Jenis Sistem:** Aplikasi Web E-Commerce B2C (*Customer Storefront & Admin Console*)  
**Metodologi:** Agile Scrum (Phase 1 â€“ Phase 8)  
**Tech Stack:** React.js (Vite + TypeScript) + Tailwind CSS | Node.js + Express.js (TypeScript) | PostgreSQL + Prisma ORM  
**Lokasi Repositori:** `C:\Users\faiza\.gemini\antigravity\scratch\fashionstore`  
**Tanggal Penyusunan:** 12 Desember 2026  

---

## RINGKASAN EKSEKUTIF

**FashionStore** adalah platform e-commerce ritel fashion berbasis web yang dirancang untuk menjual produk fashion meliputi **Pakaian, Celana, Sepatu, Tas, dan Aksesoris**. Sistem dibangun untuk menyelesaikan dua persoalan utama dalam ritel fashion digital: ketidakpastian stok pada level kombinasi varian (**Ukuran Ã— Warna**) serta terfragmentasinya proses pengelolaan produk, inventaris, verifikasi pembayaran, dan pengiriman.

Proyek ini dikembangkan mengikuti 8 fase terstruktur: **Product Discovery**, **Requirement Analysis (PRD, SRS, User Stories)**, **System Design (UML/DFD/ERD/API)**, **UI/UX Design**, **Development**, **Testing**, **Deployment Configuration**, dan **Documentation**. Seluruh sistem telah dibangun dalam arsitektur *monorepo* (`backend/` dan `frontend/`), diverifikasi melalui kompilasi produksi tanpa error, serta diuji secara otomatis menggunakan **Vitest + Supertest** terhadap PostgreSQL dengan hasil **7/7 skenario integrasi, konkurensi anti-*overselling*, dan keamanan RBAC lulus 100%**.

---

## DAFTAR ISI

- [RINGKASAN EKSEKUTIF](#ringkasan-eksekutif)
- [DAFTAR ISI](#daftar-isi)
- [DAFTAR DIAGRAM](#daftar-diagram)
- [DAFTAR GAMBAR](#daftar-gambar)
- [DAFTAR TABEL](#daftar-tabel)
- [BAB I â€” PENDAHULUAN & PRODUCT DISCOVERY (PHASE 1)](#bab-i--pendahuluan--product-discovery-phase-1)
  - [1.1 Latar Belakang & Masalah Bisnis](#11-latar-belakang--masalah-bisnis)
  - [1.2 Visi & Misi Produk](#12-visi--misi-produk)
  - [1.3 Target Pasar & User Personas](#13-target-pasar--user-personas)
  - [1.4 Value Proposition & Model Bisnis](#14-value-proposition--model-bisnis)
  - [1.5 Analisis Kompetitor](#15-analisis-kompetitor)
  - [1.6 Ruang Lingkup Fitur, MVP & Product Roadmap](#16-ruang-lingkup-fitur-mvp--product-roadmap)
  - [1.7 Analisis Risiko & Strategi Mitigasi](#17-analisis-risiko--strategi-mitigasi)
- [BAB II â€” ANALISIS KEBUTUHAN PERANGKAT LUNAK (PHASE 2)](#bab-ii--analisis-kebutuhan-perangkat-lunak-phase-2)
  - [2.1 Project Overview & Keputusan Pemilihan Tech Stack](#21-project-overview--keputusan-pemilihan-tech-stack)
  - [2.2 Matriks Peran Pengguna & Aturan Bisnis Inti](#22-matriks-peran-pengguna--aturan-bisnis-inti)
  - [2.3 Kebutuhan Fungsional (Functional Requirements)](#23-kebutuhan-fungsional-functional-requirements)
  - [2.4 Kebutuhan Non-Fungsional (Non-Functional Requirements)](#24-kebutuhan-non-fungsional-non-functional-requirements)
  - [2.5 User Stories & Acceptance Criteria](#25-user-stories--acceptance-criteria)
- [BAB III â€” PERANCANGAN SISTEM & BASIS DATA (PHASE 3)](#bab-iii--perancangan-sistem--basis-data-phase-3)
  - [3.1 Use Case Diagram & Deskripsi Use Case](#31-use-case-diagram--deskripsi-use-case)
  - [3.2 Activity Diagram](#32-activity-diagram)
  - [3.3 System Flowchart & Order State Machine](#33-system-flowchart--order-state-machine)
  - [3.4 Data Flow Diagram (DFD)](#34-data-flow-diagram-dfd)
  - [3.5 Entity Relationship Diagram (ERD) & Skema Basis Data 3NF](#35-entity-relationship-diagram-erd--skema-basis-data-3nf)
  - [3.6 Arsitektur Sistem & Spesifikasi REST API](#36-arsitektur-sistem--spesifikasi-rest-api)
- [BAB IV â€” PERANCANGAN UI/UX & WIREFRAME (PHASE 4)](#bab-iv--perancangan-uiux--wireframe-phase-4)
  - [4.1 User Flow Customer & Admin](#41-user-flow-customer--admin)
  - [4.2 Design System FashionStore](#42-design-system-fashionstore)
  - [4.3 Wireframe Antarmuka (Customer & Admin)](#43-wireframe-antarmuka-customer--admin)
  - [4.4 Strategi Responsive Layout & Aset Visual](#44-strategi-responsive-layout--aset-visual)
- [BAB V â€” IMPLEMENTASI PERANGKAT LUNAK (PHASE 5)](#bab-v--implementasi-perangkat-lunak-phase-5)
  - [5.1 Struktur Direktori & Riwayat Commit Git](#51-struktur-direktori--riwayat-commit-git)
  - [5.2 Implementasi Database PostgreSQL & Embedded Mode](#52-implementasi-database-postgresql--embedded-mode)
  - [5.3 Implementasi Backend REST API & Transaksi Atomik](#53-implementasi-backend-rest-api--transaksi-atomik)
  - [5.4 Implementasi Frontend Storefront & Admin Console](#54-implementasi-frontend-storefront--admin-console)
- [BAB VI â€” PENGUJIAN PERANGKAT LUNAK (PHASE 6)](#bab-vi--pengujian-perangkat-lunak-phase-6)
  - [6.1 Strategi & Lingkungan Pengujian](#61-strategi--lingkungan-pengujian)
  - [6.2 Hasil Pengujian Otomatis (Vitest + Supertest)](#62-hasil-pengujian-otomatis-vitest--supertest)
  - [6.3 Hasil Verifikasi Build Produksi](#63-hasil-verifikasi-build-produksi)
- [BAB VII â€” DEPLOYMENT & PANDUAN OPERASIONAL (PHASE 7 & 8)](#bab-vii--deployment--panduan-operasional-phase-7--8)
  - [7.1 Konfigurasi Deployment Produksi](#71-konfigurasi-deployment-produksi)
  - [7.2 Panduan Instalasi Lokal & Akun Demo](#72-panduan-instalasi-lokal--akun-demo)
  - [7.3 Panduan Pengguna & Skenario Walkthrough Demo](#73-panduan-pengguna--skenario-walkthrough-demo)
- [BAB VIII â€” PENUTUP](#bab-viii--penutup)
  - [8.1 Kesimpulan](#81-kesimpulan)
  - [8.2 Catatan Ruang Lingkup & Rekomendasi Pengembangan](#82-catatan-ruang-lingkup--rekomendasi-pengembangan)

---

## DAFTAR DIAGRAM

| Kode | Judul Diagram | Tautan |
| :--- | :--- | :--- |
| **Diagram 1.1** | Peta Jalan Pengembangan Produk (*Product Roadmap* Phase 1â€“3) | [Lihat Diagram 1.1](#diagram-11) |
| **Diagram 3.1** | *Use Case Diagram* Sistem FashionStore | [Lihat Diagram 3.1](#diagram-31) |
| **Diagram 3.2** | *Activity Diagram* â€” Checkout & Pembayaran Atomik | [Lihat Diagram 3.2](#diagram-32) |
| **Diagram 3.3** | *Activity Diagram* â€” Pemrosesan Pesanan & Pengiriman Admin | [Lihat Diagram 3.3](#diagram-33) |
| **Diagram 3.4** | *System Flowchart* Alur End-to-End Platform | [Lihat Diagram 3.4](#diagram-34) |
| **Diagram 3.5** | *Order Lifecycle State Machine Diagram* | [Lihat Diagram 3.5](#diagram-35) |
| **Diagram 3.6** | *Data Flow Diagram (DFD) Level 0 â€” Context Diagram* | [Lihat Diagram 3.6](#diagram-36) |
| **Diagram 3.7** | *Data Flow Diagram (DFD) Level 1 â€” Proses Utama & Data Store* | [Lihat Diagram 3.7](#diagram-37) |
| **Diagram 3.8** | *Entity Relationship Diagram (ERD)* Basis Data FashionStore | [Lihat Diagram 3.8](#diagram-38) |
| **Diagram 3.9** | *System Architecture Diagram* FashionStore | [Lihat Diagram 3.9](#diagram-39) |
| **Diagram 4.1** | *User Flow* Belanja Pelanggan (*Customer Flow*) | [Lihat Diagram 4.1](#diagram-41) |
| **Diagram 4.2** | *User Flow* Operasional Pengelola (*Admin Flow*) | [Lihat Diagram 4.2](#diagram-42) |

---

## DAFTAR GAMBAR

| Kode | Judul Gambar | Tautan |
| :--- | :--- | :--- |
| **Gambar 4.1** | Skema Palet Warna & Tipografi *Design System* Editorial FashionStore | [Lihat Gambar 4.1](#gambar-41) |
| **Gambar 4.2** | *Wireframe* Halaman Utama (*Storefront Homepage*) | [Lihat Gambar 4.2](#gambar-42) |
| **Gambar 4.3** | *Wireframe* Halaman Katalog & Detail Produk (*Variant Picker*) | [Lihat Gambar 4.3](#gambar-43) |
| **Gambar 4.4** | *Wireframe* Halaman Checkout & Pelacakan Pesanan | [Lihat Gambar 4.4](#gambar-44) |
| **Gambar 4.5** | *Wireframe* Tata Letak Konsol Admin (*Admin Panel*) | [Lihat Gambar 4.5](#gambar-45) |
| **Gambar 4.6** | Pratinjau Aset Visual Katalog Produk (*Seed Studio SVG Assets*) | [Lihat Gambar 4.6](#gambar-46) |

---

## DAFTAR TABEL

| Kode | Judul Tabel | Tautan |
| :--- | :--- | :--- |
| **Tabel 1.1** | Segmentasi Target Pasar & Profil Operasional | [Lihat Tabel 1.1](#13-target-pasar--user-personas) |
| **Tabel 1.2** | Analisis Kompetitor Industri Fashion E-Commerce | [Lihat Tabel 1.2](#15-analisis-kompetitor) |
| **Tabel 1.3** | Matriks Risiko & Strategi Mitigasi | [Lihat Tabel 1.3](#17-analisis-risiko--strategi-mitigasi) |
| **Tabel 2.1** | Keputusan Pemilihan *Tech Stack* & Justifikasi Teknis | [Lihat Tabel 2.1](#21-project-overview--keputusan-pemilihan-tech-stack) |
| **Tabel 2.2** | Matriks Peran Pengguna & Hak Akses (*RBAC*) | [Lihat Tabel 2.2](#22-matriks-peran-pengguna--aturan-bisnis-inti) |
| **Tabel 2.3** | Spesifikasi Kebutuhan Non-Fungsional (`NFR-01` â€“ `NFR-07`) | [Lihat Tabel 2.3](#24-kebutuhan-non-fungsional-non-functional-requirements) |
| **Tabel 3.1** | Deskripsi *Use Case* Utama (*Main & Exception Flows*) | [Lihat Tabel 3.1](#31-use-case-diagram--deskripsi-use-case) |
| **Tabel 3.2** | Definisi Tabel Basis Data, *Constraints* & *Indexes* (17 Tabel) | [Lihat Tabel 3.2](#35-entity-relationship-diagram-erd--skema-basis-data-3nf) |
| **Tabel 3.3** | Ringkasan Endpoint REST API (`/api/v1`) | [Lihat Tabel 3.3](#36-arsitektur-sistem--spesifikasi-rest-api) |
| **Tabel 6.1** | Hasil Eksekusi Pengujian Otomatis (`Vitest + Supertest`) | [Lihat Tabel 6.1](#62-hasil-pengujian-otomatis-vitest--supertest) |

---

## BAB I â€” PENDAHULUAN & PRODUCT DISCOVERY (PHASE 1)

### 1.1 Latar Belakang & Masalah Bisnis

Transformasi ritel fashion ke kanal digital menuntut akurasi data inventaris, transparansi transaksi, dan pengalaman belanja yang responsif. Permasalahan bisnis yang diidentifikasi terbagi menjadi dua perspektif:

1. **Sisi Pelanggan (*Customer Pain Points*):**
   - Ketidakpastian ketersediaan stok pada kombinasi ukuran (*size*) dan warna (*color*) sebelum checkout.
   - Kesulitan menyaring katalog berdasarkan rentang harga, kategori, ukuran, dan warna secara bersamaan.
   - Kurangnya transparansi rincian ongkos kirim, status pembayaran, nomor resi, dan ulasan pembeli terverifikasi.
2. **Sisi Pengelola Toko (*Admin Pain Points*):**
   - Pengelolaan stok multi-varian (SKU per ukuran Ã— warna) yang rentan terhadap *overselling* bila tidak divalidasi secara atomik.
   - Pemrosesan pesanan, verifikasi pembayaran, dan pembaruan resi yang tidak terpusat memperlambat pemenuhan pesanan.
   - Minimnya visibilitas KPI pendapatan, peringatan stok menipis (*low-stock alert*), riwayat mutasi stok, serta ekspor laporan berkala.

### 1.2 Visi & Misi Produk

- **Product Vision:** *"Menjadi platform e-commerce fashion pilihan utama yang menghadirkan pengalaman belanja online yang personal, akurat, dan tepercayaâ€”didukung oleh manajemen inventaris varian dan operasional toko yang terintegrasi secara real-time."*
- **Product Mission:**
  1. Menyederhanakan perjalanan belanja fashion dengan antarmuka web modern dan responsif.
  2. Menjamin akurasi inventaris pada level kombinasi ukuran dan warna secara real-time.
  3. Membangun kepercayaan transaksi digital melalui autentikasi aman, integrasi payment sandbox, dan pelacakan pesanan transparan.
  4. Memberdayakan operasional admin melalui dashboard analitik, manajemen produk/stok, moderasi ulasan, dan laporan ekspor CSV.

### 1.3 Target Pasar & User Personas

#### Tabel 1.1 Segmentasi Target Pasar
| Dimensi | Profil Target Pasar |
| :--- | :--- |
| **Demografis** | Usia 18â€“40 tahun (Gen Z & Milenial), mahasiswa hingga profesional muda kelas menengah ke atas. |
| **Geografis** | Wilayah urban dan sub-urban dengan akses internet dan jaringan ekspedisi nasional. |
| **Psikografis** | Mengutamakan kejelasan informasi ukuran/bahan, estetika produk, ulasan pembeli, dan kecepatan checkout. |
| **Pengelola Internal** | *Store Operations Admin* yang mengelola katalog ratusan SKU, stok harian, dan pengiriman. |

**User Personas Utama:**
1. **Rania Putri (25 th, Marketing Executive â€” Customer):** Berbelanja melalui mobile & desktop; membutuhkan filter warna/harga cepat, stok real-time per ukuran, dan pelacakan pengiriman.
2. **Dimas Pratama (32 th, Software Engineer â€” Customer):** Mengutamakan pencarian cepat, rincian biaya transparan di checkout, buku alamat tersimpan, dan riwayat pesanan rapi.
3. **Sari Wijaya (29 th, Store Operations Manager â€” Admin):** Membutuhkan ringkasan KPI, peringatan *low-stock*, histori penyesuaian stok, alur verifikasi pembayaran & resi, serta ekspor laporan.

### 1.4 Value Proposition & Model Bisnis

- **Model Bisnis:** *B2C Direct-to-Consumer (D2C) Fashion Retail E-Commerce*.
- **Value Proposition Pelanggan:** Belanja bebas tebak-tebakan (stok akurat per varian), pencarian/filter presisi, checkout aman dengan metode pengiriman terhitung di server, dan ulasan terverifikasi.
- **Value Proposition Bisnis:** Kontrol penuh atas *brand identity* tanpa potongan komisi marketplace pihak ketiga, pencegahan *overselling* (target 0%), dan efisiensi pemenuhan pesanan.

### 1.5 Analisis Kompetitor

#### Tabel 1.2 Perbandingan Kompetitor
| Kategori | Contoh | Kekuatan | Kelemahan | Peluang FashionStore |
| :--- | :--- | :--- | :--- | :--- |
| **General Marketplace** | Shopee, Tokopedia | Trafik tinggi, logistik lengkap | Komisi tinggi, identitas brand tenggelam | Pengalaman brand eksklusif dengan margin penuh |
| **Fashion Marketplace** | Zalora | Kurasi & filter fashion matang | Persaingan langsung antar banyak brand | UX setara *vertical fashion* khusus katalog toko sendiri |
| **Social Commerce** | Instagram + WA | Interaksi personal cepat | Stok tidak real-time, rekap order manual | Otomatisasi katalog, stok varian, pembayaran & laporan 24/7 |

### 1.6 Ruang Lingkup Fitur, MVP & Product Roadmap

- **In-Scope MVP (v1.0):** Seluruh 9 modul Customer (Homepage, Auth, Product Catalog, Product Detail, Shopping Cart, Checkout + Payment Sandbox, Order Management, Customer Profile, Reviews & Ratings) dan 7 modul Admin (Dashboard, Product Management, Inventory Management, Order Management, Customer Management, Review Management, Reporting CSV).
- **Out-of-Scope (Post-MVP):** Sistem *multi-vendor marketplace*, mesin kupon/loyalty kompleks, live chat, dan aplikasi mobile native.

<a id="diagram-11"></a>
**Diagram 1.1: Product Roadmap FashionStore**
```mermaid
flowchart LR
    P1["Phase 1: Foundation & MVP (v1.0)"] --> P2["Phase 2: Growth & Retention (v1.1 - v1.3)"]
    P2 --> P3["Phase 3: Scale & Optimization (v2.0+)"]

    subgraph S1["Fase 1: MVP Core Launch"]
        A1["Discovery, PRD, SRS & System Design"]
        A2["UI/UX Design System & Wireframes"]
        A3["Auth, Catalog, Variant Stock & Cart"]
        A4["Checkout, Sandbox Payment & Order Flow"]
        A5["Admin Dashboard, Inventory & Reporting"]
        A6["Testing, Security Audit & Deployment"]
        A1 --> A2 --> A3 --> A4 --> A5 --> A6
    end

    subgraph S2["Fase 2: Growth"]
        B1["Voucher & Promo Code Engine"]
        B2["Wishlist & Back-in-Stock Alerts"]
        B3["Automated Courier Rate API"]
    end

    subgraph S3["Fase 3: Scale"]
        C1["Loyalty Points & Membership"]
        C2["Personalized Recommendations"]
        C3["Multi-Warehouse Inventory"]
    end
```

### 1.7 Analisis Risiko & Strategi Mitigasi

#### Tabel 1.3 Matriks Risiko & Mitigasi
| Kategori | Risiko | Dampak | Mitigasi Implementasi |
| :--- | :--- | :--- | :--- |
| **Data & Stok** | *Overselling / Race Condition* saat dua pembeli checkout varian terakhir bersamaan | Tinggi | Transaksi database atomik + conditional decrement `WHERE stock >= quantity` |
| **Keamanan Transaksi** | Manipulasi harga atau ongkos kirim dari sisi klien | Kritis | Seluruh perhitungan harga, ongkos kirim, dan grand total dihitung eksklusif di server |
| **Keamanan Akses** | Akses endpoint Admin oleh Customer atau serangan XSS/SQLi | Kritis | RBAC ketat (`requireRole('ADMIN')`), Prisma parameterized queries, `bcrypt`, `Helmet`, `Zod`, `rate-limit` |
| **Scope Creep** | Penambahan fitur di luar tujuan bisnis menunda rilis MVP | Tinggi | Penguncian ruang lingkup MVP di dokumen PRD/SRS |

---

## BAB II â€” ANALISIS KEBUTUHAN PERANGKAT LUNAK (PHASE 2)

### 2.1 Project Overview & Keputusan Pemilihan Tech Stack

#### Tabel 2.1 Keputusan Pemilihan Tech Stack
| Layer | Teknologi Terpilih | Alasan Teknis & Arsitektural |
| :--- | :--- | :--- |
| **Frontend** | **React.js (Vite + TypeScript) + Tailwind CSS** | Komponen modular, *type safety* antarmuka/API, build cepat dengan Vite, dan styling responsif konsisten. |
| **Backend** | **Node.js + Express.js (TypeScript)** | Ekosistem TypeScript seragam full-stack, arsitektur REST API berlapis (*Route â†’ Middleware â†’ Controller â†’ Service*), ringan & mudah diuji. |
| **Database & ORM** | **PostgreSQL + Prisma ORM** | Data e-commerce sangat relasional dan membutuhkan **ACID Transactions** untuk menjamin nol *overselling* stok varian. |
| **Auth & Security** | **JWT + bcrypt + Zod + Helmet + Express Rate Limit** | Autentikasi stateless dengan pemisahan peran tegas (`CUSTOMER`, `ADMIN`), validasi payload ketat, dan proteksi brute-force. |
| **Payment Sandbox** | **Payment Sandbox Adapter (Simulator + Webhook Callback)** | Memodelkan alur *payment gateway* nyata (`PENDING`, `PAID`, `FAILED`, `EXPIRED`, `REFUNDED`) secara andal di lingkungan lokal maupun staging. |

### 2.2 Matriks Peran Pengguna & Aturan Bisnis Inti

#### Tabel 2.2 Matriks Hak Akses (RBAC)
| Modul / Aksi | Guest | Customer | Admin |
| :--- | :---: | :---: | :---: |
| Browse Homepage, Katalog, Detail Produk, Filter & Ulasan | âœ… | âœ… | âœ… |
| Registrasi, Login, Forgot/Reset Password | âœ… | âœ… | âœ… |
| Kelola Keranjang, Checkout, Order Tracking & Pembatalan | âŒ | âœ… | âŒ |
| Kirim Rating & Ulasan (*Verified Buyer* `DELIVERED`) | âŒ | âœ… | âŒ |
| Dashboard KPI, CRUD Produk/Varian, Inventaris, Proses Order, Customer, Moderasi, Laporan | âŒ | âŒ | âœ… |

**Aturan Bisnis Inti:**
1. Setiap varian memiliki kombinasi unik `(product_id, size_id, color_id)` dan `sku` unik.
2. **Pembatalan Pesanan:** Customer hanya dapat membatalkan pesanan mandiri saat status `PENDING_PAYMENT` atau `PAID` (sebelum `PROCESSING`). Pembatalan otomatis mengembalikan stok varian ke inventaris dan mencatat `StockHistory` (`ORDER_CANCEL_RESTORE`).
3. **Ulasan Terverifikasi:** Hanya pelanggan dengan pesanan berstatus `DELIVERED` yang dapat menulis 1 ulasan per `order_item_id`.
4. **Ongkos Kirim Server-Side:** `REGULER` (Rp15.000), `EXPRESS` (Rp30.000), dan `SAMEDAY` (Rp45.000) divalidasi di server.

### 2.3 Kebutuhan Fungsional (Functional Requirements)

- **Customer Modules (`FR-CUST-01` s/d `FR-CUST-09`):**
  1. `FR-CUST-01` Homepage (Hero, Featured, New Arrivals, Best Sellers, Promo Banners, Categories).
  2. `FR-CUST-02` Authentication (Register, Login, Logout, Forgot & Reset Password single-use token).
  3. `FR-CUST-03` Product Catalog (Paginasi, search, filter kategori/harga/ukuran/warna, sorting, rating).
  4. `FR-CUST-04` Product Detail (Galeri gambar, deskripsi, harga, pemilih ukuran & warna real-time stock, ulasan, related products).
  5. `FR-CUST-05` Shopping Cart (Add, update qty, remove, subtotal, validasi stok varian).
  6. `FR-CUST-06` Checkout (Alamat tersimpan/baru, metode pengiriman, ringkasan, pembayaran sandbox, pembuatan order atomik).
  7. `FR-CUST-07` Order Management (Riwayat, detail, status bayar & kirim, tracking resi, pembatalan sesuai aturan).
  8. `FR-CUST-08` Customer Profile (Data pribadi, CRUD buku alamat + *default address*, ganti password).
  9. `FR-CUST-09` Reviews & Ratings (Beri rating 1â€“5 & ulasan, riwayat ulasan pribadi).
- **Admin Modules (`FR-ADMIN-01` s/d `FR-ADMIN-07`):**
  1. `FR-ADMIN-01` Admin Dashboard (Revenue, Orders, Customers, Products, Low-Stock count, Recent Orders, Grafik Penjualan).
  2. `FR-ADMIN-02` Product Management (CRUD Produk, upload gambar, CRUD Kategori, Size, Color, Varian SKU).
  3. `FR-ADMIN-03` Inventory Management (Monitor stok, filter *Low-Stock*, *Stock Adjustment* dengan alasan, *Stock History*).
  4. `FR-ADMIN-04` Order Management (Daftar & detail pesanan, verifikasi pembayaran, transisi status + input kurir/resi).
  5. `FR-ADMIN-05` Customer Management (Daftar, detail & histori belanja pelanggan, aktivasi/nonaktif akun).
  6. `FR-ADMIN-06` Review Management (Daftar ulasan & moderasi `PUBLISHED` / `HIDDEN`).
  7. `FR-ADMIN-07` Reporting (Laporan penjualan & performa produk per rentang tanggal + ekspor CSV).

### 2.4 Kebutuhan Non-Fungsional (Non-Functional Requirements)

#### Tabel 2.3 Spesifikasi Non-Functional Requirements
| ID | Kategori | Spesifikasi |
| :--- | :--- | :--- |
| **NFR-01** | *Performance* | Respons API katalog < 300 ms dan checkout < 500 ms. |
| **NFR-02** | *Security (Auth/RBAC)* | Hashing password `bcrypt` (cost 10), proteksi JWT & RBAC di semua rute privat. |
| **NFR-03** | *Attack Protection* | Validasi `Zod`, parameterized ORM queries (anti-SQLi), `Helmet`, `CORS`, dan *rate limiting*. |
| **NFR-04** | *Data Integrity* | Transaksi ACID pada checkout, pembatalan, dan penyesuaian stok (nol stok negatif). |
| **NFR-05** | *Error Handling* | Format JSON standar `{ success, message, errorCode }` tanpa membocorkan stack trace di produksi. |
| **NFR-06** | *Responsiveness* | UI responsif penuh pada viewport Mobile, Tablet, dan Desktop. |
| **NFR-07** | *Maintainability* | Pemisahan layer Controllerâ€“Serviceâ€“ORM serta dokumentasi lengkap di repositori Git. |

### 2.5 User Stories & Acceptance Criteria

Seluruh kebutuhan fungsional telah diturunkan menjadi **17 User Stories** (`US-CUST-01`â€“`US-CUST-10` dan `US-ADMIN-01`â€“`US-ADMIN-07`) dengan kriteria penerimaan format **Givenâ€“Whenâ€“Then** (tersimpan lengkap di `docs/user-stories-acceptance-criteria.md`). Setiap fitur dipastikan memiliki jalur skenario normal maupun penolakan kasus tepi (seperti stok habis, token kadaluarsa, transisi status ilegal, dan akses tanpa hak admin).

---

## BAB III â€” PERANCANGAN SISTEM & BASIS DATA (PHASE 3)

### 3.1 Use Case Diagram & Deskripsi Use Case

<a id="diagram-31"></a>
**Diagram 3.1: Use Case Diagram Sistem FashionStore**
```mermaid
flowchart LR
    Guest(["Guest"])
    Customer(["Customer"])
    Admin(["Admin"])
    PG(["Payment Gateway Sandbox"])

    Guest --> UC1["Browse Homepage & Katalog"]
    Guest --> UC2["Cari & Filter Produk"]
    Guest --> UC3["Lihat Detail Produk & Stok Varian"]
    Guest --> UC4["Registrasi & Login / Reset Password"]

    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC5["Kelola Keranjang Belanja"]
    Customer --> UC6["Checkout & Bayar Pesanan"]
    Customer --> UC7["Lacak & Batalkan Pesanan"]
    Customer --> UC8["Kelola Profil & Alamat"]
    Customer --> UC9["Beri Rating & Ulasan"]

    UC6 -.-> PG

    Admin --> UC10["Lihat Dashboard & Statistik"]
    Admin --> UC11["Kelola Produk, Kategori & Varian"]
    Admin --> UC12["Kelola Inventaris & Stock Adjustment"]
    Admin --> UC13["Kelola Pesanan, Pembayaran & Pengiriman"]
    Admin --> UC14["Kelola Pelanggan"]
    Admin --> UC15["Moderasi Ulasan"]
    Admin --> UC16["Lihat & Ekspor Laporan"]
```

#### Tabel 3.1 Deskripsi Use Case Inti
| ID | Use Case | Aktor | Ringkasan Alur Utama & Exception |
| :--- | :--- | :--- | :--- |
| **UC-04** | Auth & Reset Password | Guest/User | Validasi email/password, hash `bcrypt`, terbit JWT. Email duplikat `409`; akun nonaktif `403`. |
| **UC-05** | Keranjang Belanja | Customer | Validasi varian aktif & kuantitas â‰¤ stok tersedia (`409` jika melebihi). |
| **UC-06** | Checkout Atomik | Customer | Lock & kurangi stok varian atomik, buat `Order`, `OrderItem` snapshot, `StockHistory`, `Payment` sandbox. |
| **UC-07** | Pembatalan Order | Customer/Admin | Customer boleh batal saat `PENDING_PAYMENT`/`PAID`. Stok varian otomatis dikembalikan. |
| **UC-09** | Ulasan Produk | Customer | Hanya untuk order `DELIVERED`, 1 ulasan per item (`403`/`409` jika melanggar). |
| **UC-12** | Stock Adjustment | Admin | Tambah/kurang stok dengan alasan wajib; tolak jika hasil akhir `< 0` (`422`). |
| **UC-13** | Update Status Order | Admin | Validasi *state machine*; status `SHIPPED` wajib kurir & nomor resi (`422`). |

### 3.2 Activity Diagram

<a id="diagram-32"></a>
**Diagram 3.2: Activity Diagram â€” Checkout & Pembayaran Atomik**
```mermaid
flowchart TD
    Start(["Mulai: Customer di Halaman Keranjang"]) --> ClickCheckout["Klik Checkout"]
    ClickCheckout --> ValidateCart{"Semua varian valid & stok cukup?"}
    ValidateCart -- "Tidak" --> ShowStockErr["Tampilkan peringatan item stok kurang/habis"]
    ShowStockErr --> EndFail(["Kembali ke Keranjang"])
    ValidateCart -- "Ya" --> SelectAddrShip["Pilih Alamat & Metode Pengiriman"]
    SelectAddrShip --> ServerCalc["Server hitung Subtotal + Ongkos Kirim = Grand Total"]
    ServerCalc --> SelectPay["Pilih Metode Pembayaran & Buat Pesanan"]
    SelectPay --> BeginTx["Mulai Database Transaction & Conditional Decrement"]
    BeginTx --> ReCheckStock{"Stok varian masih mencukupi?"}
    ReCheckStock -- "Tidak" --> RollbackTx["Rollback Transaction"]
    RollbackTx --> ShowStockErr
    ReCheckStock -- "Ya" --> CreateOrder["Kurangi stok, catat StockHistory, buat Order & kosongkan Cart"]
    CreateOrder --> CommitTx["Commit Transaction & Buat Sesi Payment Sandbox"]
    CommitTx --> PayGateway["Customer selesaikan pembayaran di Sandbox"]
    PayGateway --> Webhook{"Callback Pembayaran"}
    Webhook -- "Sukses (PAID)" --> UpdatePaid["Update Payment & Order ke PAID"]
    UpdatePaid --> EndSuccess(["Selesai: Siap Diproses Admin"])
    Webhook -- "Gagal / Expired" --> UpdateFail["Update Payment ke FAILED/EXPIRED"]
    UpdateFail --> EndFailPay(["Selesai: Menunggu Bayar Ulang / Batal"])
```

<a id="diagram-33"></a>
**Diagram 3.3: Activity Diagram â€” Pemrosesan Pesanan & Pengiriman Admin**
```mermaid
flowchart TD
    AStart(["Mulai: Admin Buka Menu Pesanan"]) --> ViewList["Lihat & Filter Daftar Pesanan"]
    ViewList --> OpenOrder["Buka Detail Pesanan"]
    OpenOrder --> CheckPay{"Status Payment PAID?"}
    CheckPay -- "Belum" --> VerifyAction["Verifikasi Pembayaran"]
    VerifyAction --> IsPaid{"Valid Paid?"}
    IsPaid -- "Tidak" --> WaitOrCancel["Tunggu Pembayaran / Batalkan"]
    WaitOrCancel --> AEnd(["Selesai"])
    IsPaid -- "Ya" --> SetProc
    CheckPay -- "Sudah" --> SetProc["Ubah Status Order ke PROCESSING"]
    SetProc --> PackGoods["Kemas Barang sesuai SKU Varian"]
    PackGoods --> InputResi["Input Kurir & Resi, Ubah Status ke SHIPPED"]
    InputResi --> CustomerReceive["Konfirmasi DELIVERED"]
    CustomerReceive --> AEnd
```

### 3.3 System Flowchart & Order State Machine

<a id="diagram-34"></a>
**Diagram 3.4: System Flowchart Platform FashionStore**
```mermaid
flowchart TD
    S0(["Mulai"]) --> S1["Akses Website FashionStore"]
    S1 --> S2{"Sudah Login?"}
    S2 -- "Belum (Guest)" --> S3["Jelajahi Homepage, Katalog, Filter, Detail Produk"]
    S3 --> S4{"Ingin Beli atau Masuk Admin?"}
    S4 -- "Ya" --> S5["Halaman Login / Register"]
    S5 --> S6{"Role Akun?"}
    S2 -- "Sudah" --> S6
    S6 -- "CUSTOMER" --> C1["Tambah Varian ke Keranjang"]
    C1 --> C2["Checkout & Pembayaran Sandbox"]
    C2 --> C3["Pantau Order Tracking"]
    C3 --> C4{"Order DELIVERED?"}
    C4 -- "Ya" --> C5["Kirim Rating & Ulasan"]
    C4 -- "Belum" --> C6(["Selesai"])
    C5 --> C6
    S6 -- "ADMIN" --> A1["Admin Dashboard & Low-Stock Alert"]
    A1 --> A2["Kelola Produk, Varian & Stok"]
    A2 --> A3["Verifikasi Bayar & Proses Pengiriman"]
    A3 --> A4["Moderasi Ulasan, Kelola Customer & Ekspor CSV"]
    A4 --> C6
```

<a id="diagram-35"></a>
**Diagram 3.5: Order Lifecycle State Machine**
```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT : Order Created (Stok Dikurangi)
    PENDING_PAYMENT --> PAID : Payment Gateway PAID
    PENDING_PAYMENT --> CANCELLED : Customer/Admin Cancel (Stok Kembali)
    PAID --> PROCESSING : Admin Proses Pesanan
    PAID --> CANCELLED : Customer/Admin Cancel (Stok Kembali)
    PROCESSING --> SHIPPED : Admin Input Kurir & Resi
    PROCESSING --> CANCELLED : Admin Cancel (Stok Kembali)
    SHIPPED --> DELIVERED : Pesanan Diterima
    DELIVERED --> [*]
    CANCELLED --> [*]
```

### 3.4 Data Flow Diagram (DFD)

<a id="diagram-36"></a>
**Diagram 3.6: DFD Level 0 (Context Diagram)**
```mermaid
flowchart LR
    Customer["External Entity: Customer"]
    Admin["External Entity: Admin"]
    PG["External Entity: Payment Gateway Sandbox"]

    System(("0.0 Sistem E-Commerce FashionStore"))

    Customer -- "Registrasi, Pencarian, Keranjang, Checkout, Ulasan" --> System
    System -- "Katalog, Stok Varian, Ringkasan Order, Resi" --> Customer

    Admin -- "Data Produk, Varian, Adjustment Stok, Status Order, Moderasi" --> System
    System -- "Dashboard KPI, Low-Stock Alert, Daftar Order, Laporan CSV" --> Admin

    System -- "Permintaan Transaksi Pembayaran" --> PG
    PG -- "Webhook Status Pembayaran" --> System
```

<a id="diagram-37"></a>
**Diagram 3.7: DFD Level 1 (Proses Utama & Data Stores)**
```mermaid
flowchart TD
    Cust["Customer"]
    Adm["Admin"]
    PG["Payment Sandbox"]

    P1(("1.0 Auth & Profil"))
    P2(("2.0 Katalog & Filter"))
    P3(("3.0 Keranjang & Checkout"))
    P4(("4.0 Pembayaran & Order"))
    P5(("5.0 Produk & Inventaris"))
    P6(("6.0 Ulasan & Laporan"))

    D1[("D1: Users & Addresses")]
    D2[("D2: Products & Variants")]
    D3[("D3: Stock Histories")]
    D4[("D4: Carts & Items")]
    D5[("D5: Orders & Payments")]
    D6[("D6: Reviews")]

    Cust <--> P1
    P1 <--> D1

    Cust --> P2
    D2 --> P2
    D6 --> P2

    Cust <--> P3
    D2 --> P3
    P3 <--> D4
    P3 --> D5
    P3 --> D3

    Cust <--> P4
    Adm <--> P4
    PG <--> P4
    P4 <--> D5
    P4 --> D2
    P4 --> D3

    Adm <--> P5
    P5 <--> D2
    P5 --> D3

    Cust --> P6
    Adm <--> P6
    D5 --> P6
    P6 <--> D6
```

### 3.5 Entity Relationship Diagram (ERD) & Skema Basis Data 3NF

<a id="diagram-38"></a>
**Diagram 3.8: Entity Relationship Diagram (ERD) FashionStore**
```mermaid
erDiagram
    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests"
    USERS ||--o{ ADDRESSES : "has"
    USERS ||--o| CARTS : "owns"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ REVIEWS : "writes"
    USERS ||--o{ STOCK_HISTORIES : "performs"

    CATEGORIES ||--o{ PRODUCTS : "contains"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has"
    SIZES ||--o{ PRODUCT_VARIANTS : "defines"
    COLORS ||--o{ PRODUCT_VARIANTS : "defines"

    PRODUCT_VARIANTS ||--o{ STOCK_HISTORIES : "tracks"
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "referenced_in"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "ordered_as"
    PRODUCTS ||--o{ ORDER_ITEMS : "summarized_in"
    PRODUCTS ||--o{ REVIEWS : "receives"

    CARTS ||--o{ CART_ITEMS : "contains"
    ORDERS ||--o{ ORDER_ITEMS : "consists_of"
    ORDERS ||--o| PAYMENTS : "paid_via"
    ORDER_ITEMS ||--o| REVIEWS : "reviewed_by"

    USERS {
        uuid id PK
        string name
        string email UK
        string password_hash
        string role
        boolean is_active
    }
    PRODUCTS {
        uuid id PK
        uuid category_id FK
        string name
        string slug UK
        int base_price
        boolean is_featured
        boolean is_active
    }
    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        uuid size_id FK
        uuid color_id FK
        string sku UK
        int stock
        int low_stock_threshold
    }
    ORDERS {
        uuid id PK
        string order_number UK
        uuid user_id FK
        int subtotal
        int shipping_cost
        int total_amount
        string status
    }
    PAYMENTS {
        uuid id PK
        uuid order_id FK
        string payment_method
        string gateway_transaction_id
        int amount
        string status
    }
```

#### Tabel 3.2 Ringkasan Skema Basis Data Ternormalisasi (17 Tabel & 5 Enum)
| Kelompok | Tabel di `schema.prisma` | Fungsi & Constraint Utama |
| :--- | :--- | :--- |
| **Auth & Profil** | `users`, `password_reset_tokens`, `addresses` | Akun Customer/Admin (`UNIQUE(email)`), token reset SHA-256 kedaluwarsa, buku alamat multi- entri. |
| **Katalog & Varian** | `categories`, `sizes`, `colors`, `products`, `product_images`, `product_variants`, `promotional_banners` | Katalog produk, galeri foto, kombinasi unik `UNIQUE(product_id, size_id, color_id)`, `UNIQUE(sku)`. |
| **Inventaris** | `stock_histories` | Log audit mutasi stok (`INITIAL`, `RESTOCK`, `ADJUSTMENT`, `ORDER_DEDUCTION`, `ORDER_CANCEL_RESTORE`). |
| **Transaksi** | `carts`, `cart_items`, `orders`, `order_items`, `payments` | Keranjang per user, *snapshot* harga/alamat pada `orders` & `order_items`, log `payments`. |
| **Social Proof** | `reviews` | Rating 1â€“5 & ulasan terikat `UNIQUE(order_item_id)` dengan status moderasi (`PUBLISHED`, `HIDDEN`). |

### 3.6 Arsitektur Sistem & Spesifikasi REST API

<a id="diagram-39"></a>
**Diagram 3.9: System Architecture Diagram**
```mermaid
flowchart TB
    subgraph Client["Client Layer (Browser)"]
        SPA["React.js SPA + TypeScript + Tailwind CSS"]
    end

    subgraph Backend["Backend Layer (Node.js + Express.js)"]
        MW["Security Middlewares (Helmet, CORS, Rate Limit, Zod, JWT Auth, RBAC)"]
        Routes["REST API Router (/api/v1)"]
        Controllers["Controllers (HTTP Parsing)"]
        Services["Business Services (Auth, Catalog, Cart, Checkout, Order, Inventory, Report)"]
        ORM["Prisma ORM (ACID Transactions)"]
    end

    subgraph Data["Data & Storage Layer"]
        DB[("PostgreSQL 15+ / Embedded PGlite")]
        Storage[("Static File Storage (/uploads/products)")]
    end

    SPA -- "HTTPS JSON + Bearer JWT" --> MW
    MW --> Routes
    Routes --> Controllers
    Controllers --> Services
    Services --> ORM
    Services --> Storage
    ORM -- "SQL + Atomic Stock Lock" --> DB
```

#### Tabel 3.3 Ringkasan Endpoint REST API (`/api/v1`)
| Grup Endpoint | Method & Path Utama | Akses |
| :--- | :--- | :--- |
| **Auth & Profile** | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`; `GET/PATCH /profile`; `CRUD /profile/addresses` | Public / Auth |
| **Public Catalog** | `GET /homepage`, `/categories`, `/filters/options`, `/products`, `/products/:slug` | Public |
| **Cart, Checkout & Orders** | `GET/POST/PATCH/DELETE /cart*`; `GET /shipping-methods`; `POST /checkout`; `POST /payments/sandbox/callback`; `GET /orders*`; `POST /orders/:orderNumber/cancel` | `CUSTOMER` |
| **Reviews** | `GET /reviews/me`, `POST /reviews` | `CUSTOMER` |
| **Admin Console** | `GET /admin/dashboard`; `CRUD /admin/categories|sizes|colors|products|variants`; `POST /admin/products/:id/images`; `GET/POST /admin/inventory*`; `GET/POST/PATCH /admin/orders*`; `GET/PATCH /admin/customers*`; `GET/PATCH /admin/reviews*`; `GET /admin/reports/sales|export` | `ADMIN` |

---

## BAB IV â€” PERANCANGAN UI/UX & WIREFRAME (PHASE 4)

### 4.1 User Flow Customer & Admin

<a id="diagram-41"></a>
**Diagram 4.1: User Flow Belanja Pelanggan**
```mermaid
flowchart LR
    Home["Homepage (/)"] --> Catalog["Katalog & Filter (/products)"]
    Home --> Detail["Detail Produk (/products/:slug)"]
    Catalog --> Detail
    Detail -->|"Pilih Size + Color -> Add to Cart"| Cart["Keranjang (/cart)"]
    Cart -->|"Auth Check"| Auth["Login / Register (/login)"]
    Auth --> Checkout["Checkout (/checkout)"]
    Cart --> Checkout
    Checkout --> Sandbox["Payment Sandbox (/payment/:orderNumber)"]
    Sandbox --> Orders["Detail & Tracking Order (/orders/:orderNumber)"]
    Orders -->|"Status DELIVERED"| Review["Tulis Rating & Ulasan"]
```

<a id="diagram-42"></a>
**Diagram 4.2: User Flow Operasional Admin**
```mermaid
flowchart LR
    ALogin["Admin Login (/login)"] --> ADash["Dashboard KPI (/admin)"]
    ADash --> AProd["Produk & Varian (/admin/products)"]
    ADash --> AInv["Inventaris (/admin/inventory)"]
    ADash --> AOrd["Pesanan & Resi (/admin/orders)"]
    ADash --> ACust["Pelanggan (/admin/customers)"]
    ADash --> ARev["Moderasi Ulasan (/admin/reviews)"]
    ADash --> ARep["Laporan & Ekspor CSV (/admin/reports)"]
```

### 4.2 Design System FashionStore

<a id="gambar-41"></a>
**Gambar 4.1: Skema Palet Warna & Tipografi Design System**

![Gambar 4.1: Skema Palet Warna dan Tipografi Design System FashionStore](./assets/gambar-4-1-design-system.svg)

### 4.3 Wireframe Antarmuka (Customer & Admin)

<a id="gambar-42"></a>
**Gambar 4.2: Wireframe Halaman Utama (Storefront Homepage)**

![Gambar 4.2: Wireframe Halaman Utama Storefront Homepage](./assets/gambar-4-2-wireframe-homepage.svg)

<a id="gambar-43"></a>
**Gambar 4.3: Wireframe Halaman Katalog & Detail Produk**

![Gambar 4.3: Wireframe Halaman Katalog dan Detail Produk](./assets/gambar-4-3-wireframe-catalog-detail.svg)

<a id="gambar-44"></a>
**Gambar 4.4: Wireframe Halaman Checkout & Pelacakan Pesanan**

![Gambar 4.4: Wireframe Halaman Checkout dan Pelacakan Pesanan](./assets/gambar-4-4-wireframe-checkout-tracking.svg)

<a id="gambar-45"></a>
**Gambar 4.5: Wireframe Tata Letak Konsol Admin**

![Gambar 4.5: Wireframe Tata Letak Konsol Admin](./assets/gambar-4-5-wireframe-admin.svg)

### 4.4 Strategi Responsive Layout & Aset Visual

- **Mobile (`< 768px`):** Grid katalog 2 kolom, navigasi drawer hamburger, dan filter katalog dalam *slide-over drawer*.
- **Tablet (`768px â€“ 1023px`):** Grid katalog 3 kolom, admin sidebar beralih ke drawer responsif.
- **Desktop (`â‰¥ 1024px`):** Grid katalog 4 kolom dengan sidebar filter persisten dan admin sidebar tetap `256px`.

<a id="gambar-46"></a>
**Gambar 4.6: Pratinjau Aset Visual Katalog Produk (Generated Studio SVG Assets)**

![Sampel Produk Kemeja Linen Premium](../backend/uploads/products/kemeja-linen-1.svg)
![Sampel Produk Tote Bag Kulit Minimalis](../backend/uploads/products/tote-bag-1.svg)

---

## BAB V â€” IMPLEMENTASI PERANGKAT LUNAK (PHASE 5)

### 5.1 Struktur Direktori & Riwayat Commit Git

Repositori Git lokal diinisialisasi pada branch `main` dengan 3 commit terstruktur:
1. `ddfcc46` â€” `docs: add discovery, PRD, SRS, system design, UI/UX, testing, deployment and manual documentation`
2. `cb24105` â€” `feat(backend): implement Express REST API, Prisma PostgreSQL schema, atomic checkout and Vitest suite`
3. `5d6fb5c` â€” `feat(frontend): implement React Tailwind customer storefront and admin console`

Struktur utama proyek:
- `backend/`: REST API (`src/routes/`, `src/controllers/`, `src/services/`, `src/middlewares/`), `prisma/schema.prisma`, `prisma/seed.ts`, dan `tests/fashionstore.test.ts`.
- `frontend/`: SPA React (`src/pages/`, `src/pages/admin/`, `src/components/`, `src/context/`, `src/lib/`).
- `docs/`: Seluruh dokumentasi teknis fase 1â€“8.

### 5.2 Implementasi Database PostgreSQL & Embedded Mode

Skema pada `backend/prisma/schema.prisma` mengimplementasikan 17 tabel dan 5 enum pada provider `postgresql`. Untuk mendukung eksekusi lokal tanpa ketergantungan instalasi server database eksternal atau Docker daemon, sistem dilengkapi adaptor `backend/src/db/localPostgres.ts` berbasis `@electric-sql/pglite` + `@electric-sql/pglite-socket` (aktif bila `USE_EMBEDDED_POSTGRES=true`), sedangkan untuk produksi cukup menonaktifkannya dan mengarahkan `DATABASE_URL` ke PostgreSQL 16 (atau `docker-compose.yml`).

Data awal (*seed*) melalui `backend/prisma/seed.ts` menyediakan 2 akun demo (`admin@fashionstore.id` dan `rania@fashionstore.id`), 5 kategori fashion, 9 ukuran, 6 warna, 10 produk lengkap dengan variasi stok (termasuk varian *low-stock* `<= 5`), 2 banner promosi, 1 pesanan selesai, serta 1 ulasan terverifikasi.

### 5.3 Implementasi Backend REST API & Transaksi Atomik

- **Pencegahan Overselling (`order.service.ts`):** Pada proses `checkoutOrder`, pengurangan stok dijalankan di dalam `prisma.$transaction` menggunakan query kondisional atomik `productVariant.updateMany({ where: { id, isActive: true, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } })`. Jika `count === 0`, seluruh transaksi di-*rollback* dan mengembalikan `409 INSUFFICIENT_STOCK`.
- **Keamanan & Upload:** Middleware `authenticate` memverifikasi JWT dan mengecek status `isActive` pengguna di database; `requireRole('ADMIN')` melindungi seluruh rute `/api/v1/admin/*`; `uploadProductImage` membatasi format gambar ke JPG/PNG/WebP maksimal 5 MB.

### 5.4 Implementasi Frontend Storefront & Admin Console

Antarmuka React + Tailwind CSS menyediakan seluruh halaman Customer (`/`, `/products`, `/products/:slug`, `/cart`, `/checkout`, `/payment/:orderNumber`, `/orders`, `/orders/:orderNumber`, `/profile`, `/login`, `/register`, `/forgot-password`) serta 7 halaman Admin terproteksi di bawah rute `/admin/*` termasuk fitur ekspor laporan `.csv` terautentikasi Bearer JWT.

---

## BAB VI â€” PENGUJIAN PERANGKAT LUNAK (PHASE 6)

### 6.1 Strategi & Lingkungan Pengujian

Pengujian otomatis dilakukan menggunakan **Vitest v3.2.7** dan **Supertest** terhadap instance PostgreSQL dalam memori (`@electric-sql/pglite` di port `5439`) dengan skema Prisma dan data seed aktual (`backend/tests/fashionstore.test.ts`).

### 6.2 Hasil Pengujian Otomatis (Vitest + Supertest)

#### Tabel 6.1 Ringkasan Hasil Uji Terverifikasi
| ID | Kasus Uji | Hasil |
| :--- | :--- | :---: |
| **TC-01** | `GET /api/v1/health` mengembalikan status `200 OK` | **PASS** |
| **TC-02** | Registrasi, tolak password lemah (`422`), tolak email duplikat (`409`), login, serta reset password sekali pakai | **PASS** |
| **TC-03** | Security RBAC: akses `/api/v1/admin/dashboard` tanpa token (`401`), oleh Customer (`403`), oleh Admin (`200`) | **PASS** |
| **TC-04** | Homepage, filter katalog, sorting, detail produk beserta varian dan *related products* | **PASS** |
| **TC-05** | Validasi stok keranjang (`409`), checkout atomik mengurangi stok, pembatalan sebelum `PROCESSING` memulihkan stok | **PASS** |
| **TC-06** | Uji konkurensi paralel (`Promise.all`) dua customer merebutkan sisa stok terakhir: 1 berhasil (`201`), 1 ditolak (`409`), stok akhir `0` | **PASS** |
| **TC-07** | *State machine* order Admin, wajib resi pada `SHIPPED` (`422`), ulasan *Verified Buyer*, moderasi `HIDDEN`, *stock adjustment* & tolak stok negatif (`422`), dan ekspor CSV | **PASS** |

**Output Eksekusi Terakhir (`npm test`):** `Test Files: 1 passed (1)`, `Tests: 7 passed (7)` (durasi `8.88s`).

### 6.3 Hasil Verifikasi Build Produksi

Eksekusi `npm run build` pada root monorepo berhasil tanpa error:
- **Backend (`tsc`):** `exit code 0`.
- **Frontend (`tsc -b && vite build`):** `1626 modules transformed`, menghasilkan bundle `dist/assets/index-C_kcydkm.js` (`405.44 kB`) dan `dist/assets/index-Cu_oYz9J.css` (`28.54 kB`) dalam `2.74s`.

---

## BAB VII â€” DEPLOYMENT & PANDUAN OPERASIONAL (PHASE 7 & 8)

### 7.1 Konfigurasi Deployment Produksi

Artefak deployment telah disediakan dalam repositori:
- `docker-compose.yml` untuk database PostgreSQL 16.
- `backend/Dockerfile` (multi-stage build Node 22 Alpine + Prisma generate).
- `frontend/Dockerfile` (multi-stage build Vite + Nginx Alpine).
- `docs/deployment-guide.md` berisi daftar variabel environment produksi (`DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `USE_EMBEDDED_POSTGRES=false`, `PAYMENT_WEBHOOK_SECRET`), konfigurasi domain, serta HTTPS/SSL.

### 7.2 Panduan Instalasi Lokal & Akun Demo

```powershell
# 1. Install dependencies (jika belum)
cd backend; npm install
cd ..\frontend; npm install

# 2. Siapkan .env backend & bootstrap database lokal
Copy-Item backend\.env.example backend\.env
npm run db:bootstrap

# 3. Jalankan Backend (http://localhost:4000) & Frontend (http://localhost:5173)
npm run dev:backend
npm run dev:frontend
```

**Akun Demo Siap Pakai:**
- **Admin:** `admin@fashionstore.id` / `Admin123!`
- **Customer:** `rania@fashionstore.id` / `Customer123!`

### 7.3 Panduan Pengguna & Skenario Walkthrough Demo

Panduan operasional lengkap bagi Customer dan Admin serta skenario rekaman demo video (*walkthrough*) terdokumentasi di `docs/user-manual.md`, mencakup alur belanja hingga pengiriman ulasan dan alur pengelolaan inventaris hingga ekspor laporan CSV oleh Admin.

---

## BAB VIII â€” PENUTUP

### 8.1 Kesimpulan

Seluruh sasaran bisnis dan teknis proyek **FashionStore** pada fase MVP telah terpenuhi. Sistem menyediakan pengalaman belanja ritel fashion yang terstruktur, keamanan akses berbasis RBAC dan validasi server-side, integritas inventaris level varian melalui transaksi atomik PostgreSQL, serta konsol manajemen toko lengkap dengan pengujian otomatis yang terverifikasi lulus.

### 8.2 Catatan Ruang Lingkup & Rekomendasi Pengembangan

1. **Catatan Eksekusi Eksternal:** Push ke remote GitHub, provisioning server cloud/SSL live, dan pembuatan file rekaman video `.mp4` belum dieksekusi di luar lingkungan lokal ini dan disiapkan panduan lengkapnya untuk tim/pemilik proyek.
2. **Rekomendasi Post-MVP:** Penambahan mesin kupon/promo, integrasi API tarif kurir nasional real-time (mis. RajaOngkir/Biteship), notifikasi email/WhatsApp transaksi, serta fitur *wishlist* dan poin loyalitas pelanggan.

