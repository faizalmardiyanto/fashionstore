# Product Discovery Document — FashionStore

**Dokumen:** Phase 1 — Product Discovery  
**Nama Produk:** FashionStore  
**Industri:** Fashion Retail E-Commerce  
**Peran Penyusun:** Senior Product Manager & Software Architect  
**Status:** Menunggu Review & Persetujuan Stakeholder (Gate ke Phase 2: Requirement Analysis)

---

## 1. Business Problem

Dalam industri ritel fashion modern, pergeseran perilaku belanja ke kanal digital menuntut pengalaman belanja yang cepat, akurat, dan terpercaya. Namun, banyak bisnis fashion ritel yang belum memiliki platform e-commerce terdedikasi masih menghadapi kendala operasional dan pengalaman pelanggan sebagai berikut:

### A. Masalah dari Sisi Pelanggan (Customer Pain Points)
1. **Ketidakpastian Ketersediaan Varian:** Pelanggan sering kesulitan memastikan apakah ukuran (*size*) dan warna (*color*) tertentu benar-benar tersedia sebelum melakukan checkout, yang berujung pada pembatalan sepihak atau kekecewaan.
2. **Pencarian & Eksplorasi Produk Tidak Efisien:** Katalog tanpa filter multi-kriteria (harga, kategori, ukuran, warna, rating) dan pengurutan (*sorting*) membuat pelanggan lambat menemukan produk yang sesuai preferensi.
3. **Proses Checkout & Pembayaran yang Rumit:** Kurangnya transparansi rincian biaya (subtotal, ongkos kirim, metode pembayaran) menurunkan kepercayaan dan memicu *cart abandonment*.
4. **Minimnya Transparansi Status Pesanan:** Pelanggan tidak dapat memantau status pembayaran, proses pengemasan, hingga pelacakan pengiriman secara mandiri dan real-time.
5. **Kurangnya Validasi Sosial:** Tanpa ulasan dan rating yang terstruktur dari pembeli lain, pelanggan ragu terhadap kesesuaian ukuran, bahan, dan kualitas produk fashion.

### B. Masalah dari Sisi Bisnis & Pengelola Toko (Admin Pain Points)
1. **Sinkronisasi Stok Multi-Varian yang Rentan Error:** Produk fashion memiliki kombinasi SKU kompleks (Produk × Ukuran × Warna). Pengelolaan stok manual sering menyebabkan *overselling* (stok terjual melebihi stok fisik) atau *dead stock* akibat tidak adanya notifikasi stok menipis (*low-stock alert*).
2. **Proses Pemrosesan Pesanan Tidak Terpusat:** Verifikasi pembayaran, pembaruan status pengiriman, dan pengelolaan pembatalan yang tersebar di berbagai saluran (chat, spreadsheet) memperlambat SLA pemenuhan pesanan.
3. **Minimnya Visibilitas Data Bisnis:** Pengelola toko kesulitan melihat ringkasan pendapatan, performa produk terlaris, tren pesanan, dan histori perubahan stok secara real-time untuk mendukung keputusan *restocking* dan promosi.

---

## 2. Product Vision

> **"Menjadi platform e-commerce fashion pilihan utama yang menghadirkan pengalaman belanja online yang personal, akurat, dan tepercaya—didukung oleh manajemen inventaris varian dan operasional toko yang terintegrasi secara real-time."**

Visi ini menekankan dua pilar utama: **kemudahan dan kepuasan belanja pelanggan** serta **efisiensi dan kendali penuh bagi pengelola toko**.

---

## 3. Product Mission

Untuk mewujudkan visi tersebut, misi FashionStore adalah:
1. **Menyederhanakan Perjalanan Belanja Fashion:** Menyediakan antarmuka modern, responsif, dan intuitif mulai dari penemuan produk hingga pembayaran dan pelacakan pesanan.
2. **Menjamin Akurasi Inventaris Level Varian:** Mengelola stok secara presisi per kombinasi ukuran dan warna dengan validasi real-time di keranjang dan checkout.
3. **Membangun Kepercayaan Transaksi Digital:** Menyediakan autentikasi aman, integrasi payment gateway terverifikasi, serta transparansi penuh atas status pesanan dan pengiriman.
4. **Memberdayakan Operasional Toko Berbasis Data:** Memberikan dashboard admin yang komprehensif untuk mengelola katalog, stok, pesanan, pelanggan, ulasan, dan laporan penjualan dalam satu sistem terpadu.

---

## 4. Target Market

### A. Customer Segment (B2C — End Buyers)
| Dimensi | Profil Target Pasar |
| :--- | :--- |
| **Demografis** | Usia 18–40 tahun (Gen Z & Milenial), pelajar/mahasiswa, pekerja muda, hingga profesional mapan; kelas ekonomi menengah ke atas. |
| **Geografis** | Area urban dan sub-urban dengan penetrasi internet dan akses logistik ekspedisi yang baik (skala nasional). |
| **Psikografis** | Peduli terhadap penampilan dan gaya hidup, menghargai kepraktisan belanja online, mengutamakan kejelasan informasi ukuran/bahan, serta sensitif terhadap ulasan dan kepercayaan brand. |
| **Perilaku** | Aktif berbelanja melalui smartphone dan desktop, terbiasa membandingkan produk lewat filter harga/kategori, serta mengharapkan notifikasi/status pengiriman yang jelas. |

### B. Operational User Segment (Internal Store Team)
- **Store Owner / Business Admin:** Pengelola toko fashion ritel (pakaian, celana, sepatu, tas, aksesoris) yang membutuhkan kontrol penuh atas katalog, inventaris varian, verifikasi transaksi, pengiriman, dan laporan performa bisnis.

> [!NOTE]
> Estimasi ukuran pasar kuantitatif (TAM/SAM/SOM) belum dimasukkan sebagai angka pasti karena perlu disesuaikan dengan target wilayah operasional dan skala katalog aktual pemilik bisnis.

---

## 5. User Personas

### Persona 1: Rania Putri — *Trend-Conscious Young Professional* (Customer)
- **Usia / Profesi:** 25 tahun, Marketing Executive.
- **Perangkat Utama:** Smartphone (mobile web) saat jam istirahat & Desktop saat malam hari.
- **Goals:** Menemukan pakaian dan tas kerja/kasual yang modis dengan cepat, memastikan ukuran (M/L) dan warna favorit tersedia, serta checkout tanpa hambatan.
- **Pain Points:** Sering menemukan toko online yang gambar produknya menarik tetapi ukuran yang diinginkan ternyata kosong saat akan bayar; kesulitan memfilter produk berdasarkan warna dan kisaran harga.
- **Needs:** Filter katalog yang akurat, tampilan detail varian (size & color) + stok tersisa, ulasan pembeli sebelumnya, dan tracking status pengiriman.

### Persona 2: Dimas Pratama — *Practical Quality-Focused Shopper* (Customer)
- **Usia / Profesi:** 32 tahun, Software Engineer.
- **Perangkat Utama:** Desktop & Smartphone.
- **Goals:** Membeli sepatu dan celana berkualitas tanpa menghabiskan banyak waktu mencari, dengan informasi harga, ongkos kirim, dan histori pesanan yang rapi.
- **Pain Points:** Proses registrasi/checkout yang bertele-tele, status pembayaran yang tidak langsung terkonfirmasi, serta tidak bisa melihat riwayat transaksi sebelumnya dengan mudah.
- **Needs:** Pencarian cepat (*search*), *related products* yang relevan, ringkasan pesanan transparan sebelum bayar, dan fitur *order history* serta *profile/address management*.

### Persona 3: Sari Wijaya — *Store Operations & Inventory Admin* (Admin)
- **Usia / Profesi:** 29 tahun, E-Commerce Operations Manager.
- **Perangkat Utama:** Desktop / Laptop.
- **Goals:** Mengelola ratusan SKU fashion (ukuran & warna) tanpa salah hitung stok, memproses pesanan masuk dengan cepat, dan memantau performa penjualan harian/bulanan.
- **Pain Points:** Harus mengecek stok satu per satu secara manual saat ada pesanan masuk; terlambat mengetahui produk best-seller yang stoknya hampir habis; kesulitan merekap laporan penjualan.
- **Needs:** Dashboard KPI ringkas, manajemen produk & varian yang terstruktur, notifikasi *low-stock* & histori penyesuaian stok, alur verifikasi pembayaran dan pembaruan status pengiriman yang jelas, serta fitur ekspor laporan.

---

## 6. Value Proposition

### Untuk Customer
- **Belanja Tanpa Tebak-Tebakan:** Informasi stok real-time di tingkat varian (ukuran & warna) mencegah kekecewaan saat checkout.
- **Penemuan Produk yang Cepat:** Pencarian, kategori terstruktur, filter harga/ukuran/warna, dan pengurutan mempercepat pelanggan menemukan item yang tepat.
- **Transaksi Aman & Transparan:** Ringkasan biaya lengkap, integrasi payment gateway, pelacakan status pesanan real-time, serta aturan pembatalan yang jelas.
- **Keputusan Belanja Terinformasi:** Ulasan dan rating terverifikasi membantu pelanggan menilai kecocokan produk sebelum membeli.

### Untuk Admin / Pemilik Bisnis
- **Kendali Inventaris Presisi:** Manajemen varian ukuran × warna, pencatatan riwayat stok (*stock history*), dan peringatan stok rendah (*low-stock notification*).
- **Efisiensi Operasional End-to-End:** Satu panel terpusat untuk mengelola katalog, verifikasi pembayaran, status pengiriman, moderasi ulasan, dan data pelanggan.
- **Wawasan Bisnis Actionable:** Dashboard metrik utama (pendapatan, jumlah pesanan, pelanggan, produk) dan laporan performa yang dapat diekspor untuk pengambilan keputusan strategis.

---

## 7. Business Model

FashionStore dirancang sebagai **B2C Fashion Retail E-Commerce Platform** (Direct-to-Consumer / Single-Storefront Retail).

| Komponen | Deskripsi |
| :--- | :--- |
| **Revenue Streams** | 1. Penjualan langsung produk fashion (pakaian, celana, sepatu, tas, aksesoris).<br>2. Peningkatan *Average Order Value (AOV)* melalui fitur *Related Products*, *Best Sellers*, dan *Promotional Banners*. |
| **Cost Structure** | 1. Pengadaan & penyimpanan inventaris (*COGS* & *warehousing*).<br>2. Biaya pemrosesan transaksi (*payment gateway fee*).<br>3. Logistik & pengiriman.<br>4. Infrastruktur hosting, domain, SSL, dan pemeliharaan sistem. |
| **Key Success Metrics (KPIs)** | - **Conversion Rate:** Persentase pengunjung yang menyelesaikan pembelian.<br>- **Average Order Value (AOV):** Rata-rata nilai transaksi per pesanan.<br>- **Cart Abandonment Rate:** Tingkat keranjang yang tidak dilanjutkan ke checkout.<br>- **Order Fulfillment SLA:** Waktu dari pembayaran terverifikasi hingga barang dikirim.<br>- **Stockout & Oversell Rate:** Target 0% *overselling* melalui validasi stok atomik. |

---

## 8. Competitor Analysis

| Kategori Kompetitor | Contoh | Kekuatan (Strengths) | Kelemahan (Weaknesses) | Peluang bagi FashionStore |
| :--- | :--- | :--- | :--- | :--- |
| **General Marketplace** | Shopee, Tokopedia | Trafik masif, ekosistem logistik & pembayaran sangat lengkap. | Persaingan harga ekstrem, identitas brand toko tenggelam, biaya komisi platform tinggi. | Kontrol penuh atas *brand experience*, margin lebih sehat tanpa komisi marketplace, tampilan katalog kurasi premium. |
| **Fashion Vertical Marketplace** | Zalora | Kurasi fashion kuat, pengalaman filter ukuran/warna matang, kredibilitas tinggi. | Sulit diakses untuk brand/toko independen skala berkembang, persaingan langsung antar banyak brand di halaman yang sama. | Menyediakan pengalaman UX setara fashion vertical e-commerce namun eksklusif untuk katalog dan pelanggan toko sendiri. |
| **Social Commerce / Manual Store** | Instagram Shop + WhatsApp | Biaya awal rendah, interaksi personal cepat. | Tidak ada katalog berfilter, stok varian tidak real-time, checkout & rekap order manual rawan human error. | Mengotomatisasi seluruh siklus pemesanan, stok varian, pembayaran, dan pelaporan secara profesional 24/7. |

---

## 9. Product Features

Berikut pemetaan seluruh fitur inti FashionStore (Customer & Admin) beserta tujuan bisnis dan prioritasnya (*MoSCoW*):

### A. Customer Features
| Modul | Sub-Fitur Utama | Tujuan Bisnis | Prioritas |
| :--- | :--- | :--- | :--- |
| **1. Homepage** | Hero section, featured products, new arrivals, best sellers, promotional banners, product categories | Meningkatkan *engagement* awal & mengarahkan trafik ke produk prioritas | **Must-Have** |
| **2. Authentication** | Register, login, logout, forgot password, profile management | Mengamankan identitas pengguna & mempersonalisasi pengalaman belanja | **Must-Have** |
| **3. Product Catalog** | Listing, kategori, search, filter (harga, kategori, ukuran, warna), sorting, product ratings | Mempercepat penemuan produk & meningkatkan konversi | **Must-Have** |
| **4. Product Detail** | Galeri gambar, deskripsi, harga, pilih ukuran & warna, stok tersedia, ulasan pelanggan, related products | Memberikan keyakinan beli & mendorong *cross-sell* | **Must-Have** |
| **5. Shopping Cart** | Add to cart, update quantity, remove item, hitung subtotal, validasi varian & stok | Memastikan kelayakan item sebelum checkout & mencegah *overselling* | **Must-Have** |
| **6. Checkout** | Alamat pelanggan, metode pengiriman, ringkasan pesanan, ongkos kirim, metode pembayaran (sandbox), konfirmasi pesanan | Menyelesaikan transaksi secara aman, jelas, dan terstruktur | **Must-Have** |
| **7. Order Management** | Riwayat pesanan, detail pesanan, status pembayaran, status pengiriman, tracking, pembatalan sesuai aturan bisnis | Memberikan transparansi pasca-pembelian & menekan beban CS | **Must-Have** |
| **8. Customer Profile** | Informasi pribadi, manajemen alamat, manajemen password, riwayat pesanan | Memudahkan pembelian berulang (*repeat order*) | **Must-Have** |
| **9. Reviews & Ratings** | Rating produk, ulasan produk, riwayat ulasan | Membangun kepercayaan sosial (*social proof*) | **Should-Have** (In-MVP Core) |

### B. Admin Features
| Modul | Sub-Fitur Utama | Tujuan Bisnis | Prioritas |
| :--- | :--- | :--- | :--- |
| **1. Admin Dashboard** | Total revenue, total orders, total customers, total products, transaksi terbaru, statistik penjualan | Memberikan visibilitas performa bisnis secara instan | **Must-Have** |
| **2. Product Management** | CRUD produk, upload gambar, kelola kategori, ukuran, warna, dan varian produk | Menjaga katalog tetap akurat, menarik, dan terstruktur | **Must-Have** |
| **3. Inventory Management** | Kelola stok varian, penyesuaian stok (*stock adjustment*), notifikasi *low-stock*, histori stok | Mencegah *overselling* dan memastikan kesiapan stok | **Must-Have** |
| **4. Order Management** | Lihat pesanan, ubah status pesanan, verifikasi pembayaran, kelola pengiriman, detail transaksi | Mempercepat pemrosesan pesanan & menjaga akurasi status | **Must-Have** |
| **5. Customer Management** | Lihat daftar pelanggan, detail pelanggan, kelola akun pelanggan (aktivasi/nonaktif) | Mendukung layanan pelanggan & kontrol keamanan akun | **Must-Have** |
| **6. Review Management** | Lihat ulasan, moderasi ulasan (tampilkan/sembunyikan ulasan tidak pantas) | Menjaga kualitas & kredibilitas ulasan pada halaman produk | **Should-Have** (In-MVP Core) |
| **7. Reporting** | Laporan penjualan, laporan pesanan, performa produk, ekspor laporan (CSV/PDF) | Mendukung audit dan pengambilan keputusan bisnis berbasis data | **Should-Have** (In-MVP Core) |

---

## 10. MVP Scope (Minimum Viable Product)

Agar FashionStore dapat diluncurkan dengan cepat namun sudah memenuhi seluruh tujuan bisnis inti tanpa fitur berlebih (*scope creep*), berikut batasan MVP:

### In-Scope (Rilis v1.0 — MVP)
1. **End-to-End Customer Shopping Flow:** Homepage dinamis, registrasi/login/reset password, katalog dengan pencarian/filter/sorting, detail produk dengan pemilih varian ukuran & warna + stok real-time, keranjang belanja tervalidasi stok, checkout lengkap dengan perhitungan ongkos kirim & integrasi **Payment Gateway Sandbox**, serta manajemen profil, alamat, dan pelacakan/pembatalan pesanan.
2. **Social Proof & Moderasi:** Pemberian rating & ulasan oleh pelanggan serta moderasi ulasan oleh admin.
3. **End-to-End Admin Operations:** Dashboard KPI & grafik penjualan, CRUD produk + kategori + varian (ukuran & warna) + upload gambar, manajemen inventaris (penyesuaian stok, *low-stock alert*, *stock history*), pemrosesan pesanan & verifikasi pembayaran + resi pengiriman, manajemen akun pelanggan, dan ekspor laporan penjualan/pesanan/performa produk.
4. **Keamanan & Responsivitas Dasar:** RBAC (Customer vs Admin), validasi input sisi klien & server, proteksi endpoint API, serta UI responsif (Desktop, Tablet, Mobile).

### Out-of-Scope (Ditunda ke Post-MVP / Fase Berikutnya)
- Sistem *multi-vendor / marketplace* (banyak penjual dalam satu platform).
- Program loyalitas / poin reward, *flash sale timer* otomatis, dan *voucher/coupon engine* kompleks.
- Integrasi *live chat* real-time atau chatbot AI di dalam website.
- Aplikasi mobile native (iOS/Android) — MVP berfokus pada *Responsive Web App*.
- Rekomendasi berbasis *machine learning* (pada MVP, *related products* menggunakan kesamaan kategori).

---

## 11. Product Roadmap

Peta jalan pengembangan produk dibagi ke dalam 3 horizon utama, mengikuti metodologi Agile Scrum:

```mermaid
flowchart LR
    P1["Phase 1: Foundation & MVP (Sprint 1 - 6)"] --> P2["Phase 2: Growth & Retention (Post-MVP)"]
    P2 --> P3["Phase 3: Scale & Optimization (Long-Term)"]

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
        B3["Automated Courier Rate & Tracking API"]
    end

    subgraph S3["Fase 3: Scale"]
        C1["Loyalty Points & Tier Membership"]
        C2["Personalized Recommendations"]
        C3["Multi-Warehouse Inventory"]
    end
```

| Tahap | Fokus Utama | Target Outcome |
| :--- | :--- | :--- |
| **Phase 1: MVP Launch** (Saat ini → Rilis v1.0) | Seluruh fase Agile Scrum (Discovery → Requirement → Design → UI/UX → Development → Testing → Deployment → Docs) untuk 9 modul Customer & 7 modul Admin. | Website FashionStore siap produksi (dengan payment sandbox), bebas bug kritis, dan terdokumentasi lengkap. |
| **Phase 2: Growth & Retention** (v1.1 – v1.3) | Wishlist, kode promo/kupon diskon, notifikasi stok kembali (*back-in-stock*), dan integrasi API kurir eksternal real-time. | Peningkatan *repeat purchase rate* dan pengurangan *cart abandonment*. |
| **Phase 3: Scale & Optimization** (v2.0+) | Sistem poin loyalitas, analitik lanjutan, rekomendasi personalisasi, serta dukungan multi-gudang. | Skalabilitas bisnis untuk volume transaksi tinggi dan ekspansi lini produk. |

---

## 12. Potential Risks & Mitigation

| Kategori | Potensi Risiko | Dampak | Strategi Mitigasi |
| :--- | :--- | :--- | :--- |
| **Operasional & Data** | **Overselling / Race Condition:** Dua pelanggan checkout varian ukuran & warna terakhir secara bersamaan. | Tinggi | Terapkan validasi stok atomik di level database (*database transaction* / *row-level locking*) saat pembuatan pesanan dan pengurangan stok. |
| **Keamanan & Transaksi** | **Manipulasi Harga / Status Pembayaran:** Klien mencoba mengubah total harga atau memalsukan status lunas. | Kritis | Hitung seluruh harga, diskon, dan ongkos kirim secara eksklusif di sisi server; verifikasi pembayaran hanya melalui *webhook/callback signature* atau pengecekan server-to-server ke payment gateway. |
| **Keamanan Aplikasi** | **Akses Tidak Sah / Kebocoran Data:** Akses halaman/API admin oleh customer atau serangan umum (XSS, SQLi, CSRF). | Kritis | Terapkan *Role-Based Access Control (RBAC)* yang ketat, parameterized queries/ORM, password hashing (bcrypt/argon2), rate limiting, dan sanitasi/validasi input. |
| **Teknis & Skalabilitas** | **Kegagalan Upload / Aset Gambar Berat:** Gambar produk resolusi besar memperlambat halaman katalog. | Sedang | Batasi ukuran & format file upload, optimasi dimensi gambar, dan gunakan *lazy loading* di frontend. |
| **UX & Adopsi** | **Kompleksitas Pemilihan Varian:** Pengguna bingung melihat stok per kombinasi ukuran dan warna. | Sedang | Desain UI pemilih varian yang jelas (indikator habis/tersedia per kombinasi ukuran-warna) dan pesan error validasi yang informatif. |
| **Scope Creep** | **Penambahan Fitur di Tengah Jalan:** Fitur tambahan tanpa tujuan bisnis jelas menunda rilis MVP. | Tinggi | Kunci ruang lingkup MVP di dokumen PRD/SRS yang disetujui; catat permintaan tambahan ke *Backlog Post-MVP*. |
