# System Architecture & API Specification — FashionStore

**Versi:** 1.0  
**Fase:** Phase 3 — System Design  
**Referensi ERD:** [database-design-erd.md](file:///C:/Users/faiza/.gemini/antigravity/brain/1b1d1ceb-415e-4278-990f-6d80a296c65b/database-design-erd.md)

---

## 1. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Layer (Browser / Mobile / Desktop)"]
        SPA["React.js SPA + TypeScript + Tailwind CSS"]
    end

    subgraph Backend["Backend Layer (Node.js + Express.js + TypeScript)"]
        MW["Security & Validation Middlewares (Helmet, CORS, Rate Limit, Zod, JWT Auth, RBAC)"]
        Routes["REST API Router (/api/v1)"]
        Controllers["Controllers (HTTP Request/Response)"]
        Services["Business Services (Auth, Catalog, Cart, Checkout, Order, Inventory, Report)"]
        PayAdapter["Payment Sandbox Adapter (Simulator / Midtrans-Compatible)"]
        ORM["Prisma ORM (Type-safe Data Access & ACID Transactions)"]
    end

    subgraph Data["Data & External Layer"]
        DB[("PostgreSQL 15+ Database")]
        Storage[("Local / Object File Storage (/uploads/products)")]
        ExtPG["External Payment Gateway Sandbox (Optional Mode)"]
    end

    SPA -- "HTTPS JSON + Bearer JWT" --> MW
    MW --> Routes
    Routes --> Controllers
    Controllers --> Services
    Services --> PayAdapter
    Services --> ORM
    Services --> Storage
    ORM -- "SQL + Row-Level Locking" --> DB
    PayAdapter -. "Webhook / Callback" .-> ExtPG
```

### Prinsip Arsitektur Modular
1. **Separation of Concerns:**
   - **Routes & Middlewares:** Autentikasi JWT, otorisasi RBAC (`requireRole('ADMIN')`), upload file (`Multer`), dan validasi skema request (`Zod`).
   - **Controllers:** Hanya menangani parsing input HTTP dan memformat response standar `{ success, message, data, meta }`.
   - **Services:** Menyimpan seluruh *business logic* (kalkulasi ongkos kirim, validasi stok atomik, state machine pesanan, generator CSV laporan).
   - **Prisma ORM:** Akses data terstruktur dan transaksi ACID (`prisma.$transaction`).
2. **Concurrency Safety:** Checkout menggunakan `SELECT ... FOR UPDATE` (atau atomic conditional update `WHERE stock >= quantity`) di dalam transaksi PostgreSQL untuk menjamin nol *overselling*.

---

## 2. REST API Specification (`/api/v1`)

### 2.1 Format Response Standar
```json
// Sukses
{
  "success": true,
  "message": "Operasi berhasil",
  "data": {},
  "meta": { "page": 1, "limit": 12, "total": 48, "totalPages": 4 }
}

// Error
{
  "success": false,
  "message": "Stok varian tidak mencukupi",
  "errorCode": "INSUFFICIENT_STOCK",
  "details": []
}
```

### 2.2 Auth & Profile Endpoints
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Registrasi customer baru (`name, email, phone, password`) |
| `POST` | `/auth/login` | Public | Login & terbitkan Access + Refresh Token |
| `POST` | `/auth/logout` | Authenticated | Revoke sesi/refresh token |
| `POST` | `/auth/forgot-password` | Public | Request token reset password |
| `POST` | `/auth/reset-password` | Public | Reset password dengan token valid |
| `GET` | `/profile` | Customer/Admin | Ambil data profil pengguna saat ini |
| `PATCH` | `/profile` | Customer/Admin | Update nama & nomor telepon |
| `PATCH` | `/profile/password` | Customer/Admin | Ganti password (wajib `currentPassword`) |
| `GET` | `/profile/addresses` | Customer | Daftar alamat tersimpan |
| `POST` | `/profile/addresses` | Customer | Tambah alamat pengiriman baru |
| `PATCH` | `/profile/addresses/:id` | Customer | Edit alamat atau jadikan `isDefault` |
| `DELETE` | `/profile/addresses/:id` | Customer | Hapus alamat milik sendiri |

### 2.3 Public Storefront & Catalog Endpoints
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/homepage` | Public | Hero, promo banners, kategori aktif, featured, new arrivals, best sellers |
| `GET` | `/categories` | Public | Daftar kategori aktif |
| `GET` | `/filters/options` | Public | Daftar master ukuran (`sizes`), warna (`colors`), dan rentang harga min-max |
| `GET` | `/products` | Public | Katalog produk dengan query: `search, category, minPrice, maxPrice, sizeId, colorId, sort, page, limit` |
| `GET` | `/products/:slug` | Public | Detail produk, galeri gambar, daftar varian (size, color, stok), ulasan `PUBLISHED`, & `relatedProducts` |

### 2.4 Cart, Checkout, Orders & Reviews (Customer)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/cart` | Customer | Ambil keranjang belanja + validasi stok terbaru per item + subtotal |
| `POST` | `/cart/items` | Customer | Tambah varian ke keranjang (`variantId, quantity`) |
| `PATCH` | `/cart/items/:itemId` | Customer | Ubah kuantitas item keranjang (`quantity`) |
| `DELETE` | `/cart/items/:itemId` | Customer | Hapus item dari keranjang |
| `GET` | `/shipping-methods` | Customer | Daftar metode pengiriman & tarif (`REGULER`, `EXPRESS`, `SAMEDAY`) |
| `POST` | `/checkout` | Customer | Validasi stok atomik, buat `Order` + `OrderItem` + `Payment` sandbox |
| `POST` | `/payments/sandbox/callback` | Public/Signed | Webhook / simulator konfirmasi pembayaran (`PAID` / `FAILED` / `EXPIRED`) |
| `GET` | `/orders` | Customer | Riwayat pesanan milik customer |
| `GET` | `/orders/:orderNumber` | Customer | Detail pesanan, rincian biaya, tracking & nomor resi |
| `POST` | `/orders/:orderNumber/cancel` | Customer | Batalkan pesanan (`PENDING_PAYMENT` / `PAID` sblm `PROCESSING`) & restore stok |
| `GET` | `/reviews/me` | Customer | Riwayat ulasan yang pernah dikirim customer |
| `POST` | `/reviews` | Customer | Kirim rating & ulasan untuk `orderItemId` pada order berstatus `DELIVERED` |

### 2.5 Admin Endpoints (Wajib Role `ADMIN`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/admin/dashboard` | KPI (Revenue, Orders, Customers, Products), recent orders, low-stock count, sales chart series |
| `GET` / `POST` / `PATCH` / `DELETE` | `/admin/categories`, `/admin/sizes`, `/admin/colors` | CRUD master kategori, ukuran, dan warna |
| `GET` / `POST` / `PATCH` / `DELETE` | `/admin/products`, `/admin/products/:id` | CRUD produk + manajemen gambar (`POST /admin/products/:id/images`) |
| `POST` / `PATCH` / `DELETE` | `/admin/products/:id/variants`, `/admin/variants/:variantId` | CRUD varian produk (size, color, SKU, stok awal, harga override) |
| `GET` | `/admin/inventory` | Daftar stok semua varian + filter `lowStockOnly=true` |
| `POST` | `/admin/inventory/:variantId/adjust` | Penyesuaian stok manual (`quantityChange`, `reason`) + catat `StockHistory` |
| `GET` | `/admin/inventory/history` | Riwayat mutasi stok semua/per varian |
| `GET` | `/admin/orders` | Daftar semua order (filter status pesanan, status pembayaran, search kode/nama) |
| `GET` | `/admin/orders/:id` | Detail lengkap transaksi order & pembayaran |
| `POST` | `/admin/orders/:id/verify-payment` | Verifikasi pembayaran manual / sinkronisasi status payment |
| `PATCH` | `/admin/orders/:id/status` | Update status order (`PROCESSING`, `SHIPPED` + `courierName` + `trackingNumber`, `DELIVERED`, `CANCELLED`) |
| `GET` / `GET :id` / `PATCH :id/status` | `/admin/customers` | Daftar pelanggan, detail + riwayat order, serta aktivasi/nonaktif akun |
| `GET` / `PATCH :id/moderate` | `/admin/reviews` | Daftar ulasan & moderasi (`PUBLISHED` / `HIDDEN`) |
| `GET` | `/admin/reports/sales` | Laporan penjualan, distribusi order, & top-performing products (filter `startDate`, `endDate`) |
| `GET` | `/admin/reports/export` | Ekspor laporan penjualan & performa produk dalam format CSV (`Content-Type: text/csv`) |
