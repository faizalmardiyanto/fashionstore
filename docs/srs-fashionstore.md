# Software Requirement Specification (SRS) — FashionStore

**Versi:** 1.0  
**Fase:** Phase 2 — Requirement Analysis  
**Referensi PRD:** [prd-fashionstore.md](file:///C:/Users/faiza/.gemini/antigravity/brain/1b1d1ceb-415e-4278-990f-6d80a296c65b/prd-fashionstore.md)

---

## 1. Overall Description

### 1.1 System Environment & Interfaces
- **User Interface:** Single Page Application (SPA) responsif berbasis web (React.js + Tailwind CSS) yang dapat diakses melalui browser modern (Chrome, Edge, Firefox, Safari) pada perangkat Desktop, Tablet, dan Smartphone.
- **Application Server / API:** RESTful API berbasis JSON (Node.js + Express.js) dengan autentikasi JWT Bearer / HttpOnly Cookie.
- **Database Interface:** PostgreSQL 15+ melalui Prisma ORM.
- **External Service Interfaces:**
  - **Payment Gateway Sandbox API / Simulator:** Pembuatan transaksi pembayaran, pengiriman tautan/token pembayaran, serta penerimaan notifikasi status pembayaran (*webhook/callback*).
  - **File Storage:** Penyimpanan gambar produk lokal terstruktur (`/uploads/products`) atau kompatibel S3-object storage dengan validasi tipe MIME dan ukuran file.

---

## 2. Functional Requirements (FR)

### 2.1 Customer Functional Requirements

#### Modul 1: Homepage (`FR-CUST-01`)
- **FR-CUST-01.1:** Sistem harus menampilkan *Hero Section* berisi headline, deskripsi singkat, gambar utama, dan tombol CTA menuju katalog produk.
- **FR-CUST-01.2:** Sistem harus menampilkan daftar produk unggulan (*Featured Products*), produk terbaru (*New Arrivals*), dan produk terlaris (*Best Sellers*) secara dinamis dari database.
- **FR-CUST-01.3:** Sistem harus menampilkan *Promotional Banners* yang dapat diklik menuju kategori atau halaman promo terkait.
- **FR-CUST-01.4:** Sistem harus menampilkan daftar kategori produk aktif (*Product Categories*) sehingga pengguna dapat memfilter katalog langsung dengan satu klik.

#### Modul 2: Authentication (`FR-CUST-02`)
- **FR-CUST-02.1:** Sistem harus menyediakan form registrasi pelanggan (nama lengkap, email unik, password minimal 8 karakter dengan kombinasi huruf & angka, serta nomor telepon).
- **FR-CUST-02.2:** Sistem harus mengenkripsi password menggunakan hashing satu arah (`bcrypt`) sebelum disimpan ke database.
- **FR-CUST-02.3:** Sistem harus menyediakan fitur Login menggunakan email dan password, serta menerbitkan token sesi yang valid.
- **FR-CUST-02.4:** Sistem harus menolak login akun yang dinonaktifkan oleh admin dengan pesan error yang jelas.
- **FR-CUST-02.5:** Sistem harus menyediakan fitur Logout yang menghapus/merevokasi sesi pengguna.
- **FR-CUST-02.6:** Sistem harus menyediakan alur *Forgot Password* (permintaan reset password melalui email -> validasi token reset berbatas waktu -> pembaruan password baru).

#### Modul 3: Product Catalog (`FR-CUST-03`)
- **FR-CUST-03.1:** Sistem harus menampilkan daftar produk aktif secara paginated (mis. 12 produk per halaman) beserta foto utama, nama, harga, kategori, dan rata-rata rating.
- **FR-CUST-03.2:** Sistem harus mendukung pencarian kata kunci (*search*) berdasarkan nama produk dan deskripsi.
- **FR-CUST-03.3:** Sistem harus mendukung filter berdasarkan kategori, rentang harga (`minPrice`–`maxPrice`), ukuran (*size*), dan warna (*color*) secara terpisah maupun kombinasi.
- **FR-CUST-03.4:** Sistem harus mendukung pengurutan (*sorting*) berdasarkan: Terbaru, Harga Terendah, Harga Tertinggi, Rating Tertinggi, dan Terlaris.

#### Modul 4: Product Detail (`FR-CUST-04`)
- **FR-CUST-04.1:** Sistem harus menampilkan galeri gambar produk (gambar utama + thumbnail yang dapat diganti).
- **FR-CUST-04.2:** Sistem harus menampilkan nama produk, deskripsi lengkap, harga, kategori, rata-rata rating, dan jumlah ulasan.
- **FR-CUST-04.3:** Sistem harus menyediakan pemilih ukuran dan warna yang terhubung dengan daftar varian produk; sistem harus menampilkan jumlah stok tersedia secara real-time untuk kombinasi ukuran + warna yang dipilih dan menonaktifkan kombinasi yang stoknya 0 atau tidak tersedia.
- **FR-CUST-04.4:** Sistem harus menampilkan daftar ulasan pelanggan yang berstatus *Published/Approved*.
- **FR-CUST-04.5:** Sistem harus menampilkan bagian *Related Products* (maksimal 4 produk aktif dari kategori yang sama, di luar produk yang sedang dilihat).

#### Modul 5: Shopping Cart (`FR-CUST-05`)
- **FR-CUST-05.1:** Pelanggan dapat menambahkan varian produk (ukuran & warna spesifik) beserta kuantitas ke dalam keranjang belanja selama kuantitas ≤ stok varian tersedia.
- **FR-CUST-05.2:** Jika varian yang sama sudah ada di keranjang, sistem harus menambahkan kuantitasnya dan memvalidasi agar total tidak melebihi stok varian.
- **FR-CUST-05.3:** Pelanggan dapat mengubah kuantitas atau menghapus item di keranjang belanja.
- **FR-CUST-05.4:** Sistem harus menghitung subtotal per item dan total subtotal keranjang secara real-time berdasarkan harga terkini dari server.
- **FR-CUST-05.5:** Sistem harus memvalidasi ulang seluruh varian & ketersediaan stok ketika pelanggan mengakses keranjang atau menekan tombol *Checkout*; jika ada varian yang stoknya berkurang/habis, sistem harus menampilkan peringatan spesifik dan memblokir checkout hingga diperbaiki.

#### Modul 6: Checkout (`FR-CUST-06`)
- **FR-CUST-06.1:** Pelanggan dapat memilih salah satu alamat tersimpan atau menginput alamat pengiriman baru pada halaman checkout.
- **FR-CUST-06.2:** Pelanggan dapat memilih metode pengiriman (*Reguler*, *Express*, *Same-Day*) dan sistem menghitung ongkos kirim serta total pembayaran di sisi server.
- **FR-CUST-06.3:** Sistem harus menampilkan ringkasan pesanan lengkap (*Order Summary*: item, varian, kuantitas, subtotal, ongkos kirim, dan grand total).
- **FR-CUST-06.4:** Pelanggan dapat memilih metode pembayaran yang tersedia pada *Payment Gateway Sandbox* dan mengonfirmasi pembuatan pesanan.
- **FR-CUST-06.5:** Saat pesanan dikonfirmasi, sistem harus menjalankan transaksi database atomik untuk membuat record `Order`, `OrderItem` (menyimpan *snapshot* harga & nama produk/varian saat transaksi), mengurangi stok varian, mencatat `StockHistory`, mengosongkan item terkait di keranjang, dan menghasilkan transaksi pembayaran sandbox.

#### Modul 7: Customer Order Management (`FR-CUST-07`)
- **FR-CUST-07.1:** Pelanggan dapat melihat daftar riwayat pesanan miliknya (kode order, tanggal, total, status pembayaran, status pesanan).
- **FR-CUST-07.2:** Pelanggan dapat membuka halaman detail pesanan berisi alamat pengiriman, rincian item & varian, rincian biaya, status pembayaran, metode pengiriman, nomor resi, dan timeline status pengiriman (*Order Tracking*).
- **FR-CUST-07.3:** Pelanggan dapat membatalkan pesanan hanya jika status masih `PENDING_PAYMENT` atau `PAID` (sebelum diproses admin); pembatalan wajib mengubah status menjadi `CANCELLED` dan mengembalikan stok varian secara atomik.

#### Modul 8: Customer Profile (`FR-CUST-08`)
- **FR-CUST-08.1:** Pelanggan dapat melihat dan memperbarui informasi pribadi (nama lengkap, nomor telepon).
- **FR-CUST-08.2:** Pelanggan dapat menambah, mengedit, menghapus, dan menetapkan alamat utama (*default address*) pada menu manajemen alamat.
- **FR-CUST-08.3:** Pelanggan dapat mengubah password dengan memasukkan password lama yang valid dan password baru.
- **FR-CUST-08.4:** Pelanggan dapat mengakses ringkasan riwayat pesanan dari halaman profil.

#### Modul 9: Reviews & Ratings (`FR-CUST-09`)
- **FR-CUST-09.1:** Pelanggan dapat memberikan rating (bintang 1–5) dan teks ulasan untuk produk pada pesanan yang telah berstatus `DELIVERED`.
- **FR-CUST-09.2:** Sistem harus mencegah pelanggan memberikan lebih dari satu ulasan untuk pasangan `(order_item_id, customer_id)` yang sama.
- **FR-CUST-09.3:** Pelanggan dapat melihat daftar riwayat ulasan yang pernah dikirimkan melalui halaman profil/riwayat ulasan.

---

### 2.2 Admin Functional Requirements

#### Modul 1: Admin Dashboard (`FR-ADMIN-01`)
- **FR-ADMIN-01.1:** Sistem harus menampilkan metrik utama: Total Revenue (dari pesanan berbayar/selesai), Total Orders, Total Customers, dan Total Active Products.
- **FR-ADMIN-01.2:** Sistem harus menampilkan daftar transaksi/pesanan terbaru beserta statusnya.
- **FR-ADMIN-01.3:** Sistem harus menampilkan grafik statistik penjualan berdasarkan periode waktu (mis. 7 hari terakhir, 30 hari terakhir, atau bulanan).

#### Modul 2: Product Management (`FR-ADMIN-02`)
- **FR-ADMIN-02.1:** Admin dapat membuat, mengedit, menonaktifkan/menghapus produk (nama, slug, deskripsi, harga dasar, kategori, flag *featured*, status aktif).
- **FR-ADMIN-02.2:** Admin dapat mengunggah satu atau beberapa gambar produk (JPG/PNG/WebP) dan menentukan gambar utama (*primary image*).
- **FR-ADMIN-02.3:** Admin dapat mengelola master data Kategori (CRUD), Ukuran/Size (CRUD), dan Warna/Color termasuk kode hex warna (CRUD).
- **FR-ADMIN-02.4:** Admin dapat membuat, mengubah, dan menonaktifkan varian produk berdasarkan kombinasi Ukuran + Warna dengan kode SKU unik dan stok masing-masing.

#### Modul 3: Inventory Management (`FR-ADMIN-03`)
- **FR-ADMIN-03.1:** Admin dapat melihat daftar stok seluruh varian produk beserta status stok (Aman, Menipis, Habis).
- **FR-ADMIN-03.2:** Admin dapat melakukan penyesuaian stok (*Stock Adjustment*: tambah/kurang/set stok) dengan wajib mengisi keterangan alasan (mis. *Restock Supplier*, *Koreksi Opname*, *Barang Rusak*).
- **FR-ADMIN-03.3:** Sistem harus menampilkan notifikasi/indikator *Low-Stock Alert* pada dashboard dan daftar inventaris untuk varian yang stoknya ≤ ambang batas minimum (default: 5 unit, dapat dikonfigurasi).
- **FR-ADMIN-03.4:** Sistem harus merekam dan menampilkan histori perubahan stok (*Stock History*) secara kronologis (waktu, SKU, perubahan `+/-`, stok sebelum & sesudah, tipe mutasi, aktor).

#### Modul 4: Admin Order Management (`FR-ADMIN-04`)
- **FR-ADMIN-04.1:** Admin dapat melihat daftar seluruh pesanan dengan fitur pencarian (kode order / nama pelanggan) dan filter status pesanan serta status pembayaran.
- **FR-ADMIN-04.2:** Admin dapat melihat detail lengkap transaksi, alamat pengiriman, item varian, dan log pembayaran.
- **FR-ADMIN-04.3:** Admin dapat memverifikasi pembayaran (konfirmasi status pembayaran apabila menggunakan metode verifikasi manual/pengecekan status gateway).
- **FR-ADMIN-04.4:** Admin dapat memperbarui status pesanan mengikuti transisi valid (`PAID` → `PROCESSING` → `SHIPPED` → `DELIVERED`, atau `CANCELLED`) serta menginput nama kurir dan nomor resi saat status diubah menjadi `SHIPPED`.

#### Modul 5: Customer Management (`FR-ADMIN-05`)
- **FR-ADMIN-05.1:** Admin dapat melihat daftar pelanggan beserta informasi dasar (nama, email, tanggal daftar, jumlah pesanan, status akun).
- **FR-ADMIN-05.2:** Admin dapat melihat detail profil pelanggan, daftar alamat, dan histori pesanan pelanggan tersebut.
- **FR-ADMIN-05.3:** Admin dapat mengaktifkan atau menonaktifkan akun pelanggan (*suspend/activate*).

#### Modul 6: Review Management (`FR-ADMIN-06`)
- **FR-ADMIN-06.1:** Admin dapat melihat seluruh ulasan produk yang masuk beserta rating, nama pelanggan, produk, dan status moderasi.
- **FR-ADMIN-06.2:** Admin dapat memoderasi ulasan (mengubah status antara `PUBLISHED` dan `HIDDEN`) sehingga ulasan yang disembunyikan tidak tampil di halaman publik produk dan tidak dihitung dalam rating publik.

#### Modul 7: Reporting (`FR-ADMIN-07`)
- **FR-ADMIN-07.1:** Admin dapat menghasilkan laporan penjualan berdasarkan rentang tanggal (total omzet, jumlah pesanan berhasil, rata-rata nilai pesanan).
- **FR-ADMIN-07.2:** Admin dapat melihat laporan pesanan (distribusi per status) dan laporan performa produk (produk & varian dengan unit terjual dan pendapatan tertinggi).
- **FR-ADMIN-07.3:** Admin dapat mengekspor laporan penjualan dan performa produk ke format **CSV** (dan/atau tampilan cetak/PDF).

---

## 3. Non-Functional Requirements (NFR)

| ID | Kategori | Spesifikasi Requirement |
| :--- | :--- | :--- |
| **NFR-01** | **Performance** | Waktu muat halaman katalog awal (LCP) ≤ 2.5 detik pada koneksi broadband standar; waktu respons API (P95) < 300 ms untuk query katalog dan < 500 ms untuk proses checkout. |
| **NFR-02** | **Security — Auth & Access** | Password wajib di-hash dengan `bcrypt` (cost factor ≥ 10). Seluruh endpoint privat wajib memvalidasi token autentikasi dan peran pengguna (RBAC: Customer tidak dapat mengakses endpoint `/api/admin/*`). |
| **NFR-03** | **Security — Input & Attack Protection** | Seluruh input API wajib divalidasi dengan skema ketat (*strict schema validation*), sanitasi output untuk mencegah XSS, proteksi SQL Injection via parameterized queries/ORM, *rate limiting* pada endpoint login/forgot-password, serta HTTP security headers (`Helmet`, `CORS` terbatas). |
| **NFR-04** | **Data Integrity & Concurrency** | Operasi checkout, pembatalan pesanan, dan penyesuaian stok wajib menggunakan transaksi database ACID sehingga tidak terjadi *negative stock* maupun *overselling* pada permintaan bersamaan. |
| **NFR-05** | **Reliability & Error Handling** | Sistem harus mengembalikan respons error JSON yang terstruktur dan aman (tanpa membocorkan stack trace di mode produksi) dengan HTTP status code standar (`400`, `401`, `403`, `404`, `409`, `422`, `500`). |
| **NFR-06** | **Usability & Responsiveness** | Antarmuka wajib responsif untuk ukuran layar Mobile (≥ 360px), Tablet (≥ 768px), dan Desktop (≥ 1280px) dengan kontras warna memadai (WCAG AA) dan feedback UI jelas (loading state, empty state, error toast). |
| **NFR-07** | **Maintainability & Modularity** | Kode backend terpisah secara jelas antara layer Routing, Validation Middleware, Controller, Service, dan Data Access; dilengkapi environment variable `.env.example` dan dokumentasi API (OpenAPI/Swagger atau Markdown). |
