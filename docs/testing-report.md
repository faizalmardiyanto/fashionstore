# Testing Documentation & Report — FashionStore

**Fase:** Phase 6 — Testing  
**Framework Uji:** Vitest v3.2.7 + Supertest + Embedded PostgreSQL (`@electric-sql/pglite`)  
**Berkas Uji:** [fashionstore.test.ts](file:///C:/Users/faiza/.gemini/antigravity/scratch/fashionstore/backend/tests/fashionstore.test.ts)

---

## 1. Strategi & Cakupan Pengujian

1. **Integration & API Functional Testing:** Menguji endpoint REST API (`/api/v1`) terhadap skema PostgreSQL nyata melalui Prisma ORM.
2. **Concurrency & Data Integrity Testing:** Simulasi dua permintaan checkout paralel pada varian dengan sisa stok terbatas guna memastikan transaksi atomik mencegah *overselling*.
3. **Security & RBAC Testing:** Verifikasi penolakan akses tanpa token (`401`), penolakan akses `CUSTOMER` pada rute `/api/v1/admin/*` (`403`), validasi input Zod (`422`), pembatasan token reset password sekali pakai, serta kalkulasi ongkos kirim/total di server.
4. **Build Verification:** Kompilasi TypeScript backend (`tsc`) dan bundling produksi frontend (`tsc -b && vite build`).

---

## 2. Test Cases & Observed Results

| ID | Skenario Pengujian | Hasil |
| :--- | :--- | :--- |
| **TC-01** | `GET /api/v1/health` mengembalikan status `200 OK` | **PASS** |
| **TC-02** | Registrasi customer, penolakan password lemah (`422`), email duplikat (`409`), login, serta alur *Forgot Password* & penolakan token reset bekas pakai (`400`) | **PASS** |
| **TC-03** | Security RBAC: akses `/api/v1/admin/dashboard` tanpa token (`401`), dengan token Customer (`403`), dengan token Admin (`200`) | **PASS** |
| **TC-04** | Katalog: Homepage (`5` kategori + featured), filter & sorting katalog, detail produk beserta varian & *related products* | **PASS** |
| **TC-05** | Cart & Checkout: penolakan kuantitas melebihi stok (`409`), checkout atomik mengurangi stok varian, pembatalan sebelum `PROCESSING` mengembalikan stok | **PASS** |
| **TC-06** | Concurrency Race Condition: dua checkout paralel pada sisa stok terakhir menghasilkan tepat satu `201` dan satu `409`, stok akhir `0` (nol *overselling*) | **PASS** |
| **TC-07** | Admin Workflow & Reporting: validasi *state machine* order, tracking wajib saat `SHIPPED`, ulasan *Verified Buyer* & moderasi `HIDDEN`, *stock adjustment* & penolakan stok negatif (`422`), serta ekspor laporan CSV | **PASS** |

**Ringkasan Eksekusi Terakhir (`npm test`):**
- `Test Files: 1 passed (1)`
- `Tests: 7 passed (7)`
- Frontend Production Build (`npm run build`): `✓ built in 2.63s` (0 errors)
- Backend TypeScript Build (`npm run build`): `exit code 0` (0 errors)
