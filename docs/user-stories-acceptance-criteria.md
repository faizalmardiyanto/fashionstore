# User Stories & Acceptance Criteria — FashionStore

**Versi:** 1.0  
**Fase:** Phase 2 — Requirement Analysis  
**Referensi SRS:** [srs-fashionstore.md](file:///C:/Users/faiza/.gemini/antigravity/brain/1b1d1ceb-415e-4278-990f-6d80a296c65b/srs-fashionstore.md)  
**Status:** Menunggu Persetujuan Stakeholder (Gate ke Phase 3: System Design)

---

## 1. Epic Customer

### US-CUST-01: Eksplorasi Homepage (FR-CUST-01)
- **User Story:** Sebagai **Customer**, saya ingin melihat hero banner, produk unggulan, produk terbaru, produk terlaris, banner promo, dan kategori di Homepage, sehingga saya bisa cepat menemukan inspirasi dan produk fashion populer.
- **Acceptance Criteria:**
  - **Given** saya membuka halaman utama (`/`)
  - **When** halaman selesai dimuat
  - **Then** tampil Hero Section dengan tombol CTA ke katalog, daftar Kategori aktif, bagian *Featured Products*, *New Arrivals*, *Best Sellers*, dan *Promotional Banners* yang dapat diklik.
  - **And** setiap kartu produk menampilkan gambar, nama, harga (format Rupiah), dan rata-rata rating.

### US-CUST-02: Registrasi & Login Akun (FR-CUST-02)
- **User Story:** Sebagai **Pengunjung**, saya ingin mendaftar dan masuk ke akun saya secara aman, sehingga saya dapat berbelanja, menyimpan alamat, dan melacak pesanan saya.
- **Acceptance Criteria:**
  - **Given** saya berada di halaman Register dengan email yang belum terdaftar
  - **When** saya mengisi nama, email valid, nomor telepon, dan password minimal 8 karakter lalu submit
  - **Then** akun baru tersimpan dengan password terenkripsi, akun ber-role `CUSTOMER`, dan saya mendapatkan sesi login yang sah.
  - **Given** saya memasukkan email yang sudah terdaftar atau password < 8 karakter
  - **When** saya submit form Register
  - **Then** sistem menolak registrasi dan menampilkan pesan validasi spesifik.
  - **Given** akun saya dinonaktifkan oleh Admin
  - **When** saya mencoba Login dengan kredensial yang benar
  - **Then** sistem menolak login dan menampilkan pesan bahwa akun tidak aktif.

### US-CUST-03: Pemulihan Kata Sandi / Forgot Password (FR-CUST-02)
- **User Story:** Sebagai **Customer**, saya ingin melakukan reset password jika lupa kata sandi, sehingga saya bisa mengakses kembali akun saya.
- **Acceptance Criteria:**
  - **Given** saya berada di halaman *Forgot Password*
  - **When** saya memasukkan email akun saya dan mengirim permintaan
  - **Then** sistem menghasilkan token reset berbatas waktu (mis. 30 menit) tanpa membocorkan apakah email terdaftar atau tidak di pesan respons publik.
  - **Given** saya memiliki token reset yang valid dan belum kedaluwarsa
  - **When** saya memasukkan password baru yang memenuhi kriteria keamanan
  - **Then** password berhasil diperbarui dan token tidak dapat digunakan ulang.

### US-CUST-04: Pencarian, Filter & Pengurutan Katalog (FR-CUST-03)
- **User Story:** Sebagai **Customer**, saya ingin mencari produk dan memfilternya berdasarkan kategori, harga, ukuran, dan warna serta mengurutkannya, sehingga saya cepat menemukan item yang cocok.
- **Acceptance Criteria:**
  - **Given** saya berada di halaman Katalog (`/products`)
  - **When** saya memasukkan kata kunci "Kemeja", memilih kategori "Pakaian", ukuran "M", warna "Hitam", dan rentang harga Rp100.000–Rp300.000
  - **Then** sistem hanya menampilkan produk aktif yang memiliki varian aktif berukuran "M" dan berwarna "Hitam" dalam rentang harga tersebut serta sesuai kata kunci.
  - **When** saya mengubah urutan ke "Harga Terendah" atau "Terlaris"
  - **Then** daftar produk tersusun ulang sesuai kriteria dan mempertahankan filter yang sedang aktif.

### US-CUST-05: Melihat Detail Produk & Memilih Varian (FR-CUST-04)
- **User Story:** Sebagai **Customer**, saya ingin melihat galeri gambar, deskripsi, ulasan, *related products*, serta memilih ukuran dan warna dengan informasi stok real-time, sehingga saya yakin sebelum membeli.
- **Acceptance Criteria:**
  - **Given** saya membuka halaman Detail Produk
  - **When** saya memilih kombinasi ukuran "L" dan warna "Navy"
  - **Then** sistem menampilkan jumlah stok tersedia secara tepat untuk kombinasi `(L, Navy)` dan mengaktifkan tombol *Add to Cart*.
  - **Given** kombinasi ukuran "XL" dan warna "Navy" memiliki stok `0`
  - **When** saya melihat atau memilih kombinasi tersebut
  - **Then** sistem menandainya sebagai *Stok Habis* dan menonaktifkan tombol *Add to Cart*.
  - **And** bagian bawah halaman menampilkan ulasan yang berstatus *Published* serta maksimal 4 *Related Products* dalam kategori yang sama.

### US-CUST-06: Mengelola Keranjang Belanja (FR-CUST-05)
- **User Story:** Sebagai **Customer**, saya ingin menambah produk bervarian ke keranjang, mengubah jumlahnya, menghapus item, dan melihat subtotal tervalidasi stok, sehingga pesanan saya siap di-checkout.
- **Acceptance Criteria:**
  - **Given** varian `(Sepatu Sneakers, Size 42, Putih)` memiliki stok `3`
  - **When** saya menambahkan `2` unit ke keranjang
  - **Then** item masuk ke keranjang dan subtotal terhitung otomatis (`2 × harga`).
  - **When** saya mencoba mengubah jumlah menjadi `4` (melebihi stok `3`)
  - **Then** sistem menolak pembaruan dan menampilkan pesan bahwa stok maksimum yang tersedia adalah `3`.
  - **Given** stok varian di database berkurang menjadi `0` sebelum saya klik Checkout
  - **When** saya menekan tombol Checkout
  - **Then** sistem memvalidasi stok, memblokir transisi ke checkout, dan memberi notifikasi item mana yang stoknya tidak mencukupi.

### US-CUST-07: Checkout & Pembayaran Sandbox (FR-CUST-06)
- **User Story:** Sebagai **Customer**, saya ingin memilih alamat pengiriman, metode pengiriman beserta ongkos kirimnya, meninjau ringkasan pesanan, dan membayar melalui payment gateway sandbox, sehingga transaksi selesai dengan aman.
- **Acceptance Criteria:**
  - **Given** keranjang saya berisi item valid dengan stok mencukupi
  - **When** saya memilih alamat pengiriman dan metode pengiriman "Express"
  - **Then** sistem menghitung ongkos kirim dan menampilkan *Order Summary* (subtotal + ongkos kirim = grand total) dari server.
  - **When** saya memilih metode pembayaran sandbox dan mengonfirmasi pesanan
  - **Then** sistem secara atomik membuat pesanan berstatus `PENDING_PAYMENT`, mengurangi stok varian terkait, mencatat `StockHistory`, mengosongkan item yang di-checkout dari keranjang, dan mengarahkan saya ke halaman pembayaran sandbox / konfirmasi.
  - **When** pembayaran sandbox berhasil disimulasikan/dikonfirmasi melalui callback
  - **Then** status pembayaran berubah menjadi `PAID` dan status pesanan berubah menjadi `PAID`.

### US-CUST-08: Melacak & Membatalkan Pesanan (FR-CUST-07)
- **User Story:** Sebagai **Customer**, saya ingin melihat riwayat pesanan, melacak status pengiriman, dan membatalkan pesanan sesuai aturan bisnis, sehingga saya selalu mengetahui perkembangan pesanan saya.
- **Acceptance Criteria:**
  - **Given** saya memiliki pesanan dengan status `PENDING_PAYMENT` atau `PAID` (belum `PROCESSING`)
  - **When** saya menekan tombol *Batalkan Pesanan* dan mengonfirmasi
  - **Then** status pesanan berubah menjadi `CANCELLED` dan seluruh stok varian pada pesanan tersebut otomatis dikembalikan ke inventaris.
  - **Given** pesanan saya sudah berstatus `PROCESSING` atau `SHIPPED`
  - **When** saya membuka detail pesanan
  - **Then** opsi pembatalan mandiri tidak tersedia, dan saya dapat melihat timeline pelacakan serta nomor resi pengiriman (jika sudah `SHIPPED`).

### US-CUST-09: Manajemen Profil & Buku Alamat (FR-CUST-08)
- **User Story:** Sebagai **Customer**, saya ingin mengelola profil pribadi, beberapa alamat pengiriman, dan mengubah password saya, sehingga saya tidak perlu mengetik ulang alamat di setiap transaksi.
- **Acceptance Criteria:**
  - **Given** saya login dan membuka halaman Profil
  - **When** saya memperbarui nama/nomor telepon atau menambah alamat baru lalu menandainya sebagai *Default Address*
  - **Then** perubahan tersimpan di database dan alamat default otomatis terpilih saat saya melakukan checkout berikutnya.
  - **When** saya mengganti password dengan password lama yang salah
  - **Then** sistem menolak permintaan dengan pesan error validasi.

### US-CUST-10: Memberikan Rating & Ulasan Produk (FR-CUST-09)
- **User Story:** Sebagai **Customer**, saya ingin memberi rating dan ulasan untuk produk yang sudah saya terima serta melihat riwayat ulasan saya, sehingga saya dapat membantu pembeli lain.
- **Acceptance Criteria:**
  - **Given** saya memiliki pesanan berstatus `DELIVERED` yang berisi produk "Jaket Denim"
  - **When** saya memilih rating `5` bintang dan menulis ulasan lalu mengirimkannya
  - **Then** ulasan tersimpan, tampil di halaman produk (jika default auto-publish sebelum dimoderasi) serta di halaman *Riwayat Ulasan* saya, dan rata-rata rating produk diperbarui.
  - **Given** pesanan saya masih berstatus `PENDING_PAYMENT` atau `SHIPPED`, atau saya sudah pernah mengulas item pesanan tersebut
  - **When** saya mencoba mengirim ulasan
  - **Then** sistem menolak permintaan tersebut.

---

## 2. Epic Admin

### US-ADMIN-01: Memantau Admin Dashboard (FR-ADMIN-01)
- **User Story:** Sebagai **Admin**, saya ingin melihat ringkasan total pendapatan, pesanan, pelanggan, produk, transaksi terbaru, dan grafik penjualan di dashboard, sehingga saya dapat memantau kesehatan bisnis setiap hari.
- **Acceptance Criteria:**
  - **Given** saya login sebagai `ADMIN` dan membuka `/admin/dashboard`
  - **When** halaman dimuat
  - **Then** sistem menampilkan KPI Total Revenue (dari order valid), Total Orders, Total Customers, Total Products, daftar 5–10 transaksi terbaru, notifikasi ringkas *low-stock*, dan grafik tren penjualan.
  - **Given** pengguna dengan role `CUSTOMER` mencoba mengakses endpoint `/api/admin/dashboard`
  - **Then** sistem menolak dengan status HTTP `403 Forbidden`.

### US-ADMIN-02: Mengelola Produk, Kategori, Varian & Gambar (FR-ADMIN-02)
- **User Story:** Sebagai **Admin**, saya ingin membuat, mengedit, dan menghapus produk beserta gambar, kategori, ukuran, warna, dan variannya, sehingga katalog toko selalu mutakhir.
- **Acceptance Criteria:**
  - **Given** saya berada di menu *Product Management*
  - **When** saya menambahkan produk baru, mengunggah gambar JPG/PNG, memilih kategori, dan menambahkan 2 kombinasi varian (mis. `M-Hitam` stok 10, `L-Hitam` stok 5)
  - **Then** produk dan variannya tersimpan, `StockHistory` awal tercatat, dan produk langsung dapat ditemukan di katalog customer.
  - **When** saya mencoba membuat dua varian dengan kombinasi `(produk, ukuran, warna)` yang sama atau SKU duplikat
  - **Then** sistem menolak dengan pesan error konflik data (`409 Conflict`).

### US-ADMIN-03: Mengelola Inventaris, Low-Stock Alert & Stock History (FR-ADMIN-03)
- **User Story:** Sebagai **Admin**, saya ingin menyesuaikan stok varian, mendapat peringatan stok menipis, dan melihat riwayat perubahan stok, sehingga saya terhindar dari kehabisan stok mendadak.
- **Acceptance Criteria:**
  - **Given** varian memiliki stok `3` (di bawah ambang batas `5`)
  - **When** saya membuka menu *Inventory Management* atau *Dashboard*
  - **Then** varian tersebut ditandai badge *Low Stock*.
  - **When** saya melakukan *Stock Adjustment* `+20` dengan alasan "Restock Supplier #04"
  - **Then** stok menjadi `23` dan baris baru tercatat di *Stock History* lengkap dengan nama admin, tanggal, selisih `+20`, stok akhir `23`, dan alasan.

### US-ADMIN-04: Memproses Pesanan, Verifikasi Pembayaran & Pengiriman (FR-ADMIN-04)
- **User Story:** Sebagai **Admin**, saya ingin melihat daftar pesanan, memverifikasi pembayaran, memperbarui status pesanan, dan menginput nomor resi pengiriman, sehingga pesanan pelanggan diproses tepat waktu.
- **Acceptance Criteria:**
  - **Given** terdapat pesanan berstatus `PAID`
  - **When** saya mengubah status menjadi `PROCESSING`, lalu kemudian mengubahnya menjadi `SHIPPED` sambil mengisi kurir dan nomor resi
  - **Then** status pesanan terupdate, nomor resi tersimpan, dan pelanggan langsung melihat pembaruan tersebut di halaman *Order Tracking*.
  - **Given** Admin mencoba memindahkan status langsung dari `PENDING_PAYMENT` ke `DELIVERED` secara tidak valid
  - **Then** sistem menolak transisi status yang melanggar aturan *state machine*.

### US-ADMIN-05: Mengelola Data & Akun Pelanggan (FR-ADMIN-05)
- **User Story:** Sebagai **Admin**, saya ingin melihat daftar pelanggan, detail pesanan mereka, serta mengaktifkan atau menonaktifkan akun pelanggan, sehingga operasional dan keamanan akun terjaga.
- **Acceptance Criteria:**
  - **Given** saya berada di halaman *Customer Management*
  - **When** saya memilih seorang pelanggan
  - **Then** saya dapat melihat profil, daftar alamat, dan riwayat transaksinya.
  - **When** saya menonaktifkan akun pelanggan tersebut
  - **Then** akun berstatus nonaktif dan pelanggan tidak bisa login atau membuat transaksi baru hingga diaktifkan kembali.

### US-ADMIN-06: Memoderasi Ulasan Pelanggan (FR-ADMIN-06)
- **User Story:** Sebagai **Admin**, saya ingin melihat dan memoderasi ulasan pelanggan, sehingga halaman produk bebas dari ulasan spam atau kata-kata tidak pantas.
- **Acceptance Criteria:**
  - **Given** saya berada di halaman *Review Management*
  - **When** saya mengubah status sebuah ulasan menjadi `HIDDEN`
  - **Then** ulasan tersebut tidak lagi muncul di halaman Detail Produk publik dan rata-rata rating produk dihitung ulang tanpa menyertakan ulasan tersebut.

### US-ADMIN-07: Melihat & Mengekspor Laporan Bisnis (FR-ADMIN-07)
- **User Story:** Sebagai **Admin**, saya ingin melihat laporan penjualan, laporan pesanan, dan performa produk berdasarkan periode tanggal serta mengekspornya, sehingga saya bisa membuat evaluasi bisnis berkala.
- **Acceptance Criteria:**
  - **Given** saya berada di halaman *Reporting*
  - **When** saya memilih rentang tanggal tertentu
  - **Then** sistem menampilkan ringkasan omzet, jumlah order per status, serta daftar produk dengan unit terjual & pendapatan tertinggi pada rentang tersebut.
  - **When** saya menekan tombol *Export CSV*
  - **Then** browser mengunduh file `.csv` berisi data laporan yang sesuai dengan filter rentang tanggal aktif.
