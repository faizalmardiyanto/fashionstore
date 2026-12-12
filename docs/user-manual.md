# User Manual — FashionStore

**Fase:** Phase 8 — Documentation

---

## 1. Panduan Customer (Pelanggan)

### Akun Demo
- **Email:** `rania@fashionstore.id`
- **Password:** `Customer123!`

### Alur Belanja
1. **Jelajahi Produk:** Buka Homepage (`/`) untuk melihat *Hero*, *Kategori*, *Produk Unggulan*, *Produk Terbaru*, dan *Paling Laris*. Gunakan halaman **Katalog** (`/products`) untuk mencari kata kunci, memfilter harga, kategori, ukuran, warna, dan mengurutkan produk.
2. **Pilih Varian & Tambah ke Keranjang:** Buka detail produk, pilih **Warna** dan **Ukuran** (jumlah stok tersedia ditampilkan real-time), tentukan kuantitas, lalu klik **Tambah ke Keranjang**.
3. **Kelola Keranjang & Checkout:** Buka ikon tas (`/cart`) untuk menyesuaikan jumlah atau menghapus item. Klik **Lanjut ke Checkout**, pilih alamat tersimpan atau isi alamat baru, pilih metode pengiriman (*Reguler / Express / Same-Day*), pilih metode pembayaran sandbox, lalu klik **Konfirmasi & Bayar**.
4. **Pembayaran Sandbox:** Pada halaman **Payment Gateway Sandbox**, klik **Simulasikan Pembayaran Berhasil (PAID)** untuk menyelesaikan transaksi.
5. **Pelacakan, Pembatalan & Ulasan:** Buka menu **Pesanan** (`/orders`) untuk memantau status (*Menunggu Pembayaran → Dibayar → Diproses → Dikirim → Selesai*) dan nomor resi. Pembatalan mandiri tersedia sebelum pesanan diproses admin. Setelah status **Selesai**, klik **Tulis Ulasan** pada item pesanan.
6. **Profil & Buku Alamat:** Buka menu profil (`/profile`) untuk mengubah nama, telepon, password, menambah/menghapus alamat pengiriman, dan melihat riwayat ulasan.

---

## 2. Panduan Admin (Pengelola Toko)

### Akun Demo Admin
- **Email:** `admin@fashionstore.id`
- **Password:** `Admin123!`

### Modul Operasional (`/admin`)
1. **Dashboard (`/admin`):** Pantau KPI (Total Pendapatan, Pesanan, Pelanggan, Produk Aktif), grafik penjualan harian, transaksi terbaru, serta peringatan stok rendah.
2. **Produk & Varian (`/admin/products`):** Tambah produk baru beserta varian awal, unggah foto produk, tambah varian ukuran × warna baru, serta kelola master Kategori, Ukuran, dan Warna.
3. **Inventaris (`/admin/inventory`):** Aktifkan filter **Low-Stock Saja** untuk memantau SKU kritis, klik **Sesuaikan Stok** untuk mencatat penambahan/pengurangan stok dengan alasan resmi, dan audit mutasi pada tabel **Stock History**.
4. **Pesanan (`/admin/orders`):** Filter/cari pesanan, klik **Kelola** untuk memverifikasi pembayaran, mengubah status pesanan ke `PROCESSING`, menginput nama kurir & nomor resi saat `SHIPPED`, hingga `DELIVERED`.
5. **Pelanggan (`/admin/customers`):** Lihat daftar pelanggan, detail alamat & riwayat belanja, serta aktifkan/nonaktifkan akun pelanggan.
6. **Moderasi Ulasan (`/admin/reviews`):** Sembunyikan (`HIDDEN`) atau tampilkan (`PUBLISHED`) ulasan pelanggan.
7. **Laporan (`/admin/reports`):** Filter laporan berdasarkan rentang tanggal, lihat performa produk terlaris, dan klik **Export CSV** untuk mengunduh laporan penjualan.

---

## 3. Panduan Demo Walkthrough (Untuk Rekaman Video Demo)
1. Tunjukkan Homepage & Katalog (demo filter Ukuran + Warna + Harga).
2. Buka Detail Produk, tunjukkan perubahan stok saat ganti Ukuran/Warna, lalu *Add to Cart*.
3. Lakukan Checkout, simulasikan pembayaran `PAID` di Payment Sandbox, dan tunjukkan status berubah di Order Tracking.
4. Login sebagai Admin, tunjukkan Dashboard KPI & Low-Stock Alert, ubah status order menjadi `PROCESSING` → `SHIPPED` (isi resi), lalu `DELIVERED`.
5. Kembali ke akun Customer untuk melihat nomor resi dan mengirim Rating & Ulasan, lalu tunjukkan Ekspor CSV di Admin Reports.
