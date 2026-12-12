# System Design Diagrams — FashionStore

**Versi:** 1.0  
**Fase:** Phase 3 — System Design  
**Referensi:** [srs-fashionstore.md](file:///C:/Users/faiza/.gemini/antigravity/brain/1b1d1ceb-415e-4278-990f-6d80a296c65b/srs-fashionstore.md)

---

## 1. Use Case Diagram

Diagram berikut memetakan interaksi aktor (**Guest**, **Customer**, dan **Admin**) dengan modul fungsional **FashionStore**:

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

---

## 2. Use Case Descriptions (Core Flows)

| ID | Nama Use Case | Aktor | Pre-condition | Main Flow | Alternative / Exception Flow | Post-condition |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UC-04** | Registrasi & Autentikasi | Guest / User | User berada di halaman Register / Login. | 1. User mengisi email & password.<br>2. Sistem memvalidasi format & keunikan email.<br>3. Password di-hash (`bcrypt`).<br>4. Sistem menerbitkan JWT token. | Email duplikat -> `409 Conflict`. Password salah -> `401 Unauthorized`. Akun nonaktif -> `403 Forbidden`. | Sesi autentikasi aktif terbentuk. |
| **UC-05** | Kelola Keranjang Belanja | Customer | Customer telah login; produk & varian aktif tersedia. | 1. Customer memilih ukuran & warna.<br>2. Klik *Add to Cart*.<br>3. Sistem cek stok varian.<br>4. Item disimpan/ditambah kuantitasnya di `cart_items`. | Kuantitas melebihi stok -> `409/422` dengan pesan sisa stok tersedia. | Keranjang & subtotal terbarui secara akurat. |
| **UC-06** | Checkout & Pembayaran Sandbox | Customer | Keranjang tidak kosong; Customer memiliki alamat pengiriman. | 1. Pilih alamat & metode pengiriman.<br>2. Sistem hitung ongkos kirim & total di server.<br>3. Customer konfirmasi order.<br>4. Transaksi DB mengunci & mengurangi stok varian, membuat `Order` (`PENDING_PAYMENT`), mencatat `StockHistory`, mengosongkan keranjang, dan membuat sesi `Payment`.<br>5. Customer bayar via sandbox & callback mengupdate status ke `PAID`. | Stok habis saat lock DB -> rollback transaksi & tampilkan peringatan item habis. Pembayaran gagal/expired -> status `FAILED/EXPIRED`. | Order & Payment tercatat; stok varian berkurang atomik. |
| **UC-07** | Pembatalan Pesanan | Customer / Admin | Pesanan ada dan belum memasuki status `SHIPPED`. | 1. Aktor klik *Batalkan Pesanan*.<br>2. Sistem memvalidasi aturan transisi (Customer: hanya `PENDING_PAYMENT`/`PAID`).<br>3. Transaksi DB mengubah status ke `CANCELLED` & mengembalikan stok varian ke `product_variants` + mencatat `StockHistory`. | Customer mencoba batalkan order `PROCESSING`/`SHIPPED` -> ditolak (`400 Bad Request`). | Pesanan `CANCELLED` dan stok kembali tersedia. |
| **UC-09** | Kirim Rating & Ulasan | Customer | Pesanan berstatus `DELIVERED`; item belum pernah diulas oleh Customer. | 1. Customer buka detail pesanan selesai.<br>2. Isi rating 1–5 dan komentar.<br>3. Sistem simpan review dengan status `PUBLISHED`. | Order belum `DELIVERED` atau sudah pernah diulas -> ditolak (`403`/`409`). | Ulasan tampil di halaman produk & riwayat ulasan. |
| **UC-12** | Stock Adjustment | Admin | Admin telah login; varian produk ada. | 1. Admin pilih varian & input selisih stok + alasan.<br>2. Transaksi DB memperbarui `stock` & membuat log `stock_histories`. | Penyesuaian menghasilkan stok `< 0` -> ditolak (`422`). | Stok & riwayat mutasi tercatat akurat. |
| **UC-13** | Update Status & Resi Pesanan | Admin | Admin telah login; pesanan berstatus `PAID` atau `PROCESSING`. | 1. Admin ubah status ke `PROCESSING` lalu `SHIPPED` beserta kurir & nomor resi.<br>2. Sistem validasi transisi state machine & simpan perubahan. | Transisi tidak valid atau `SHIPPED` tanpa resi -> ditolak (`400`/`422`). | Status & tracking pengiriman terupdate untuk Customer. |

---

## 3. Activity Diagrams

### 3.1 Activity Diagram — Checkout & Pembayaran Atomik

```mermaid
flowchart TD
    Start(["Mulai: Customer di Halaman Keranjang"]) --> ClickCheckout["Klik Checkout"]
    ClickCheckout --> ValidateCart{"Apakah semua varian di keranjang valid & stok cukup?"}
    ValidateCart -- "Tidak" --> ShowStockErr["Tampilkan peringatan item stok kurang/habis"]
    ShowStockErr --> EndFail(["Kembali ke Keranjang"])
    ValidateCart -- "Ya" --> SelectAddrShip["Pilih Alamat & Metode Pengiriman"]
    SelectAddrShip --> ServerCalc["Server hitung Subtotal + Ongkos Kirim = Grand Total"]
    ServerCalc --> SelectPay["Pilih Metode Pembayaran & Klik Buat Pesanan"]
    SelectPay --> BeginTx["Mulai Database Transaction + Row Lock product_variants"]
    BeginTx --> ReCheckStock{"Stok varian masih mencukupi?"}
    ReCheckStock -- "Tidak" --> RollbackTx["Rollback Transaction"]
    RollbackTx --> ShowStockErr
    ReCheckStock -- "Ya" --> CreateOrder["Kurangi stok, catat StockHistory, buat Order & OrderItems, kosongkan Cart"]
    CreateOrder --> CommitTx["Commit Transaction & Buat Sesi Payment Sandbox"]
    CommitTx --> PayGateway["Customer selesaikan pembayaran di Sandbox"]
    PayGateway --> Webhook{"Webhook / Callback Pembayaran"}
    Webhook -- "Sukses (PAID)" --> UpdatePaid["Update Payment & Order ke PAID"]
    UpdatePaid --> EndSuccess(["Selesai: Pesanan Siap Diproses Admin"])
    Webhook -- "Gagal / Expired" --> UpdateFail["Update Payment ke FAILED/EXPIRED"]
    UpdateFail --> EndFailPay(["Selesai: Menunggu Pembayaran Ulang / Batal"])
```

### 3.2 Activity Diagram — Pemrosesan Pesanan & Pengiriman (Admin)

```mermaid
flowchart TD
    AStart(["Mulai: Admin Buka Menu Orders"]) --> ViewList["Lihat Daftar Pesanan (Filter PAID / PROCESSING)"]
    ViewList --> OpenOrder["Buka Detail Pesanan"]
    OpenOrder --> CheckPay{"Pembayaran sudah terverifikasi PAID?"}
    CheckPay -- "Belum" --> VerifyAction["Cek Status Sandbox / Verifikasi Pembayaran"]
    VerifyAction --> IsPaid{"Valid Paid?"}
    IsPaid -- "Tidak" --> WaitOrCancel["Tunggu Pembayaran / Batalkan jika Expired"]
    WaitOrCancel --> AEnd(["Selesai"])
    IsPaid -- "Ya" --> SetProc
    CheckPay -- "Sudah" --> SetProc["Ubah Status Order menjadi PROCESSING (Siapkan Barang)"]
    SetProc --> PackGoods["Gudang Kemas Produk sesuai Varian (Size & Color)"]
    PackGoods --> InputResi["Input Nama Kurir & Nomor Resi, Ubah Status ke SHIPPED"]
    InputResi --> CustomerReceive["Barang Dikirim -> Konfirmasi DELIVERED"]
    CustomerReceive --> AEnd
```

---

## 4. System Flowchart & Order State Machine

### 4.1 System Flowchart (End-to-End Platform Flow)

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
    S6 -- "ADMIN" --> A1["Admin Dashboard (KPI & Low-Stock Alert)"]
    A1 --> A2["Kelola Produk, Varian & Stok"]
    A2 --> A3["Verifikasi Pembayaran & Proses Pengiriman"]
    A3 --> A4["Moderasi Ulasan, Kelola Customer & Ekspor Laporan"]
    A4 --> C6
```

### 4.2 Order Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT : Order Created (Stok Dikurangi)
    PENDING_PAYMENT --> PAID : Payment Gateway PAID
    PENDING_PAYMENT --> CANCELLED : Customer/Admin Cancel (Stok Dikembalikan)
    PAID --> PROCESSING : Admin Mulai Proses Pesanan
    PAID --> CANCELLED : Customer Cancel sblm Proses / Admin Cancel (Stok Dikembalikan)
    PROCESSING --> SHIPPED : Admin Input Kurir & Resi
    PROCESSING --> CANCELLED : Admin Cancel (Stok Dikembalikan)
    SHIPPED --> DELIVERED : Pesanan Diterima Pelanggan
    DELIVERED --> [*]
    CANCELLED --> [*]
```

---

## 5. Data Flow Diagram (DFD)

### 5.1 DFD Level 0 (Context Diagram)

```mermaid
flowchart LR
    Customer["External Entity: Customer"]
    Admin["External Entity: Admin"]
    PG["External Entity: Payment Gateway Sandbox"]

    System(("0.0 Sistem E-Commerce FashionStore"))

    Customer -- "Data Registrasi, Pencarian, Keranjang, Checkout, Ulasan" --> System
    System -- "Katalog, Info Stok Varian, Ringkasan Order, Status Pengiriman" --> Customer

    Admin -- "Data Produk, Varian, Penyesuaian Stok, Update Status Order, Moderasi" --> System
    System -- "Dashboard KPI, Low-Stock Alert, Daftar Order, Laporan CSV" --> Admin

    System -- "Permintaan Transaksi Pembayaran" --> PG
    PG -- "Webhook Status Pembayaran" --> System
```

### 5.2 DFD Level 1 (Proses Utama & Data Stores)

```mermaid
flowchart TD
    Cust["Customer"]
    Adm["Admin"]
    PG["Payment Sandbox"]

    P1(("1.0 Manajemen Auth & Profil"))
    P2(("2.0 Katalog & Pencarian Produk"))
    P3(("3.0 Keranjang & Checkout"))
    P4(("4.0 Pembayaran & Pelacakan Order"))
    P5(("5.0 Manajemen Produk & Inventaris"))
    P6(("6.0 Ulasan & Pelaporan Admin"))

    D1[("D1: Users & Addresses")]
    D2[("D2: Products, Categories & Variants")]
    D3[("D3: Stock Histories")]
    D4[("D4: Carts & Cart Items")]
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
