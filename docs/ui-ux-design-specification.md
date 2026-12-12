# UI/UX Design Specification — FashionStore

**Versi:** 1.0  
**Fase:** Phase 4 — UI/UX Design  
**Referensi:** [prd-fashionstore.md](file:///C:/Users/faiza/.gemini/antigravity/brain/1b1d1ceb-415e-4278-990f-6d80a296c65b/prd-fashionstore.md), [system-design-diagrams.md](file:///C:/Users/faiza/.gemini/antigravity/brain/1b1d1ceb-415e-4278-990f-6d80a296c65b/system-design-diagrams.md)  
**Status:** Menunggu Persetujuan Stakeholder (Gate ke Phase 5: Development)

---

## 1. User Flows

### 1.1 Customer End-to-End Shopping Flow

```mermaid
flowchart LR
    Home["Homepage (/)"] --> Catalog["Katalog & Filter (/products)"]
    Home --> Detail["Detail Produk (/products/:slug)"]
    Catalog --> Detail
    Detail -->|"Pilih Size + Color -> Add to Cart"| Cart["Keranjang (/cart)"]
    Cart -->|"Login Check"| Auth["Login / Register (/login)"]
    Auth --> Checkout["Checkout (/checkout)"]
    Cart --> Checkout
    Checkout -->|"Pilih Alamat, Kurir & Payment"| Sandbox["Payment Sandbox (/payment/:orderNumber)"]
    Sandbox -->|"Paid / Pending"| Orders["Detail & Tracking Order (/orders/:orderNumber)"]
    Orders -->|"Status DELIVERED"| Review["Tulis Rating & Ulasan"]
```

### 1.2 Admin Operations Flow

```mermaid
flowchart LR
    ALogin["Admin Login (/login)"] --> ADash["Dashboard KPI & Low-Stock (/admin)"]
    ADash --> AProd["Produk, Kategori & Varian (/admin/products)"]
    ADash --> AInv["Inventaris & Stock History (/admin/inventory)"]
    ADash --> AOrd["Pesanan, Verifikasi & Resi (/admin/orders)"]
    ADash --> ACust["Pelanggan (/admin/customers)"]
    ADash --> ARev["Moderasi Ulasan (/admin/reviews)"]
    ADash --> ARep["Laporan & Ekspor CSV (/admin/reports)"]
```

---

## 2. Design System (Editorial Modern Fashion)

### 2.1 Color Palette
| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| **`bg-canvas`** | `#FAF9F7` | Latar utama halaman storefront (hangat, bersih, premium) |
| **`bg-surface`** | `#FFFFFF` | Kartu produk, panel checkout, sidebar admin, modal |
| **`bg-muted`** | `#F3F1ED` | Placeholder gambar, chip filter non-aktif, header tabel |
| **`text-primary`** | `#18181B` | Heading, harga produk, teks utama, tombol CTA utama (Charcoal) |
| **`text-secondary`** | `#52525B` | Deskripsi produk, label form, subjudul |
| **`accent-primary`** | `#9A5B36` | Aksen brand (*Terracotta Bronze*), link aktif, highlight promo |
| **`accent-hover`** | `#7C4728` | Hover state tombol/link aksen |
| **`border-subtle`** | `#E4E4E7` | Garis pemisah kartu, input form, border tabel |
| **`status-success`** | `#15803D` / `#DCFCE7` | `PAID`, `DELIVERED`, stok tersedia |
| **`status-warning`** | `#B45309` / `#FEF3C7` | `PENDING_PAYMENT`, `PROCESSING`, *Low Stock* |
| **`status-info`** | `#1D4ED8` / `#DBEAFE` | `SHIPPED` |
| **`status-danger`** | `#B91C1C` / `#FEE2E2` | `CANCELLED`, `FAILED`, *Out of Stock* |

### 2.2 Typography
- **Display / Editorial Heading:** `Playfair Display` (serif modern untuk Hero headline & judul koleksi).
- **UI & Body Font:** `Plus Jakarta Sans` (sans-serif bersih, keterbacaan tinggi untuk harga, tabel admin, dan form).
- **Scale:**
  - Hero H1: `48px` (Desktop) / `32px` (Mobile), line-height `1.15`
  - Section H2: `28px`–`32px`, font-weight `600`
  - Card Title: `15px`–`16px`, font-weight `600`
  - Body & Form: `14px`, line-height `1.6`
  - Badge / Caption: `12px`, font-weight `500`, tracking `0.02em`

### 2.3 Elevation, Radius & Component Tokens
- **Border Radius:** `12px` (`rounded-xl`) untuk kartu produk & panel dashboard; `8px` (`rounded-lg`) untuk tombol & input; `9999px` (`rounded-full`) untuk pill kategori, color swatch, dan status badge.
- **Shadow:** Subtle elevation (`0 1px 3px rgba(24,24,27,0.06)`) pada card dan dropdown; fokus utama pada whitespace dan hairline border `#E4E4E7`.
- **Interactive States:** Setiap tombol memiliki `hover`, `active`, `focus-visible` ring, `disabled` (`opacity-50 cursor-not-allowed`), dan indikator `loading` spinner saat request API berjalan.

---

## 3. UI/UX Wireframes (Structural Blueprint)

### 3.1 Storefront — Homepage (`/`)
```text
+-----------------------------------------------------------------------+
| [Logo: FashionStore]  [Katalog] [Kategori v]   [Search...] [Cart(2)] [Akun] |
+-----------------------------------------------------------------------+
|  HERO SECTION (2-Column Editorial Banner)                             |
|  "Koleksi Musim Ini: Gaya Minimalis & Nyaman"                         |
|  [CTA: Belanja Sekarang ->]                  [Editorial Fashion Photo]|
+-----------------------------------------------------------------------+
|  KATEGORI PILIHAN                                                     |
|  [Pakaian]   [Celana]   [Sepatu]   [Tas]   [Aksesoris]                |
+-----------------------------------------------------------------------+
|  PROMOTIONAL BANNER                                                   |
|  [Banner 1: Diskon Akhir Pekan]     [Banner 2: Koleksi Sepatu Baru]   |
+-----------------------------------------------------------------------+
|  PRODUK UNGGULAN (Featured)          NEW ARRIVALS        BEST SELLERS |
|  [Card] [Card] [Card] [Card]         (Grid 4 kolom responsif)         |
+-----------------------------------------------------------------------+
|  FOOTER: Tentang Kami | Kategori | Bantuan | Kontak & Copyright       |
+-----------------------------------------------------------------------+
```

### 3.2 Storefront — Product Catalog (`/products`) & Product Detail (`/products/:slug`)
```text
CATALOG (/products)
+--------------------+--------------------------------------------------+
| FILTER SIDEBAR     | Search: [________]  Sort: [Terbaru            v] |
| - Kategori         |--------------------------------------------------|
| - Rentang Harga    | [Card 1]     [Card 2]     [Card 3]     [Card 4]  |
| - Ukuran (S/M/L..) | Foto 3:4     Foto 3:4     Foto 3:4     Foto 3:4  |
| - Warna (Swatches) | Nama Produk  Nama Produk  Nama Produk  Nama      |
| [Reset Filter]     | Rp249.000    Rp399.000    Rp189.000    Rp450.000 |
|                    | ★ 4.8 (12)   ★ 4.9 (8)    ★ 4.5 (4)    ★ 5.0(2)  |
+--------------------+--------------------------------------------------+

PRODUCT DETAIL (/products/:slug)
+-----------------------------------+-----------------------------------+
| [Main Image 3:4]                  | Kategori > Nama Produk            |
|                                   | ★ 4.8 (24 Ulasan)                 |
| [Thumb1] [Thumb2] [Thumb3]        | Rp299.000                         |
|                                   | Pilih Warna: (● Hitam) (○ Cream)  |
|                                   | Pilih Ukuran: [S] [M*] [L] [XL x] |
|                                   | Status Stok: Tersedia 12 unit     |
|                                   | Qty: [-] [1] [+]  [+ Tambah Cart] |
|                                   | Deskripsi Produk & Spesifikasi    |
+-----------------------------------+-----------------------------------+
| ULASAN PELANGGAN (Verified Buyers)                                    |
| ★★★★☆  Rania Putri • 10 Des 2026 • "Bahannya adem, ukuran M pas."     |
+-----------------------------------------------------------------------+
| RELATED PRODUCTS: [Card] [Card] [Card] [Card]                         |
+-----------------------------------------------------------------------+
```

### 3.3 Checkout (`/checkout`) & Order Tracking (`/orders/:orderNumber`)
```text
CHECKOUT (/checkout)
+----------------------------------------+------------------------------+
| 1. ALAMAT PENGIRIMAN                   | RINGKASAN PESANAN            |
|    (•) Alamat Utama - Rania (Jakarta)  | - Kemeja Linen (M, Cream) x1 |
|    ( ) + Tambah Alamat Baru            | - Tote Bag Kulit (Hitam)  x1 |
| 2. METODE PENGIRIMAN                   |------------------------------|
|    (•) Reguler (2-4 hari)   Rp15.000   | Subtotal          Rp548.000  |
|    ( ) Express (1-2 hari)   Rp30.000   | Ongkos Kirim       Rp15.000  |
|    ( ) Same-Day             Rp45.000   | TOTAL             Rp563.000  |
| 3. METODE PEMBAYARAN (SANDBOX)         |                              |
|    (•) Virtual Account / Bank Transfer | [ Buat Pesanan & Bayar ]     |
|    ( ) E-Wallet / QRIS Sandbox         |                              |
+----------------------------------------+------------------------------+

ORDER TRACKING (/orders/:orderNumber)
+-----------------------------------------------------------------------+
| Order #FS-20261212-0001   Status: [SHIPPED]   Kurir: JNE (RESI123456) |
| Timeline: (✓) Dibuat -> (✓) Dibayar -> (✓) Diproses -> (●) Dikirim    |
+-----------------------------------------------------------------------+
```

### 3.4 Admin Panel Layout (`/admin/*`)
```text
+-------------------+---------------------------------------------------+
| ADMIN SIDEBAR     | TOPBAR: Admin FashionStore          [Lihat Toko]  |
| - Dashboard       |---------------------------------------------------|
| - Produk & Varian | [Total Revenue] [Total Orders] [Customers] [Prod] |
| - Kategori/Master |---------------------------------------------------|
| - Inventaris      | Grafik Penjualan (7/30 Hari) | Peringatan LowStock|
| - Pesanan         |---------------------------------------------------|
| - Pelanggan       | Tabel Transaksi Terbaru / CRUD Produk / Orders    |
| - Ulasan          | [Search] [Filter]                   [Export CSV]  |
| - Laporan         |                                                   |
+-------------------+---------------------------------------------------+
```

---

## 4. High-Fidelity & Responsive Layout Strategy

| Breakpoint | Lebar Layar | Grid Katalog | Navigasi & Adaptasi UI |
| :--- | :--- | :--- | :--- |
| **Mobile** | `< 768px` | `2 kolom` (atau `1 kolom` di kartu keranjang/checkout) | Hamburger drawer menu; filter katalog dibuka via *Bottom Sheet / Modal Drawer*; tombol *Add to Cart* & *Buat Pesanan* mudah dijangkau ibu jari (*full-width*). |
| **Tablet** | `768px – 1023px` | `3 kolom` | Header ringkas; admin sidebar dapat di-collapse menjadi slide-over drawer. |
| **Desktop** | `≥ 1024px` | `4 kolom` | Sidebar filter permanen di katalog; layout 2-kolom untuk Detail Produk & Checkout; Admin sidebar tetap di kiri (`256px`). |

### Aksesibilitas & Micro-Interactions
- Rasio aspek gambar kartu produk dikunci `aspect-[3/4]` dengan `object-cover` agar tinggi grid selalu seragam.
- Varian ukuran yang stoknya `0` ditampilkan dengan gaya tercoret/redup (`line-through opacity-40`) sehingga pengguna langsung tahu mana ukuran yang habis tanpa harus klik satu per satu.
- Setiap halaman menggunakan *Skeleton Loader* saat memuat data API dan *Empty State* informatif dengan tombol aksi (mis. *"Keranjang Anda kosong — Jelajahi Katalog"*).
