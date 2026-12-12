# Database Design & ERD — FashionStore

**Versi:** 1.0  
**Fase:** Phase 3 — System Design  
**Database Engine:** PostgreSQL 15+ (via Prisma ORM)  
**Status:** Menunggu Persetujuan ERD sebelum Implementasi Database (Working Rule 5)

---

## 1. Entity Relationship Diagram (ERD)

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
        string phone
        string role
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    PASSWORD_RESET_TOKENS {
        uuid id PK
        uuid user_id FK
        string token_hash UK
        timestamp expires_at
        timestamp used_at
        timestamp created_at
    }

    ADDRESSES {
        uuid id PK
        uuid user_id FK
        string label
        string recipient_name
        string phone
        string street_address
        string city
        string province
        string postal_code
        boolean is_default
        timestamp created_at
        timestamp updated_at
    }

    CATEGORIES {
        uuid id PK
        string name
        string slug UK
        string description
        string image_url
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    SIZES {
        uuid id PK
        string name UK
        int sort_order
    }

    COLORS {
        uuid id PK
        string name UK
        string hex_code
    }

    PRODUCTS {
        uuid id PK
        uuid category_id FK
        string name
        string slug UK
        text description
        int base_price
        boolean is_featured
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    PRODUCT_IMAGES {
        uuid id PK
        uuid product_id FK
        string image_url
        boolean is_primary
        int sort_order
    }

    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        uuid size_id FK
        uuid color_id FK
        string sku UK
        int price_override
        int stock
        int low_stock_threshold
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    STOCK_HISTORIES {
        uuid id PK
        uuid variant_id FK
        uuid changed_by_user_id FK
        string mutation_type
        int quantity_change
        int stock_before
        int stock_after
        string reason
        string reference_id
        timestamp created_at
    }

    CARTS {
        uuid id PK
        uuid user_id FK
        timestamp updated_at
    }

    CART_ITEMS {
        uuid id PK
        uuid cart_id FK
        uuid variant_id FK
        int quantity
        timestamp created_at
        timestamp updated_at
    }

    ORDERS {
        uuid id PK
        string order_number UK
        uuid user_id FK
        string shipping_recipient
        string shipping_phone
        text shipping_address_snapshot
        string shipping_method
        int shipping_cost
        int subtotal
        int total_amount
        string status
        string courier_name
        string tracking_number
        string cancellation_reason
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        uuid variant_id FK
        string product_name_snapshot
        string sku_snapshot
        string size_snapshot
        string color_snapshot
        int unit_price
        int quantity
        int line_total
    }

    PAYMENTS {
        uuid id PK
        uuid order_id FK
        string gateway_provider
        string payment_method
        string gateway_transaction_id
        string payment_token
        string payment_url
        int amount
        string status
        timestamp paid_at
        json raw_callback_payload
        timestamp created_at
        timestamp updated_at
    }

    REVIEWS {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        uuid order_item_id FK
        int rating
        text comment
        string status
        timestamp created_at
        timestamp updated_at
    }

    PROMOTIONAL_BANNERS {
        uuid id PK
        string title
        string subtitle
        string image_url
        string target_url
        boolean is_active
        int sort_order
        timestamp created_at
    }
```

---

## 2. Database Schema & Normalization (3NF)

Seluruh tabel dirancang memenuhi **Third Normal Form (3NF)** dengan pengecualian terkontrol berupa *snapshot fields* pada `orders` dan `order_items` untuk menjaga integritas data historis transaksi apabila harga produk, nama varian, atau alamat pelanggan diubah di kemudian hari.

### 2.1 Enumerations
- **`Role`**: `CUSTOMER`, `ADMIN`
- **`OrderStatus`**: `PENDING_PAYMENT`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`
- **`PaymentStatus`**: `PENDING`, `PAID`, `FAILED`, `EXPIRED`, `REFUNDED`
- **`StockMutationType`**: `INITIAL`, `RESTOCK`, `ADJUSTMENT`, `ORDER_DEDUCTION`, `ORDER_CANCEL_RESTORE`
- **`ReviewStatus`**: `PUBLISHED`, `HIDDEN`

### 2.2 Table Definitions, Constraints & Indexes

| Tabel | Kolom Kunci & Tipe Data Penting | Constraints & Indexes |
| :--- | :--- | :--- |
| **`users`** | `id` (UUID PK), `email` (VARCHAR 255), `password_hash` (TEXT), `role` (`Role` default `CUSTOMER`), `is_active` (BOOLEAN default `true`) | `UNIQUE(email)`, `INDEX(role, is_active)` |
| **`password_reset_tokens`** | `id` (UUID PK), `user_id` (FK -> `users.id` ON DELETE CASCADE), `token_hash` (VARCHAR 255), `expires_at` (TIMESTAMPTZ), `used_at` (TIMESTAMPTZ NULL) | `UNIQUE(token_hash)`, `INDEX(user_id)` |
| **`addresses`** | `id` (UUID PK), `user_id` (FK -> `users.id` ON DELETE CASCADE), `label`, `recipient_name`, `phone`, `street_address`, `city`, `province`, `postal_code`, `is_default` (BOOLEAN) | `INDEX(user_id, is_default)` |
| **`categories`** | `id` (UUID PK), `name` (VARCHAR 100), `slug` (VARCHAR 120), `is_active` (BOOLEAN) | `UNIQUE(slug)`, `INDEX(is_active)` |
| **`sizes`** | `id` (UUID PK), `name` (VARCHAR 30), `sort_order` (INT) | `UNIQUE(name)` |
| **`colors`** | `id` (UUID PK), `name` (VARCHAR 50), `hex_code` (VARCHAR 7) | `UNIQUE(name)` |
| **`products`** | `id` (UUID PK), `category_id` (FK -> `categories.id`), `name`, `slug`, `description` (TEXT), `base_price` (INT ≥ 0), `is_featured` (BOOLEAN), `is_active` (BOOLEAN) | `UNIQUE(slug)`, `INDEX(category_id, is_active)`, `INDEX(is_featured, created_at)` |
| **`product_images`** | `id` (UUID PK), `product_id` (FK -> `products.id` ON DELETE CASCADE), `image_url`, `is_primary` (BOOLEAN), `sort_order` (INT) | `INDEX(product_id, sort_order)` |
| **`product_variants`** | `id` (UUID PK), `product_id` (FK -> `products.id` ON DELETE CASCADE), `size_id` (FK), `color_id` (FK), `sku` (VARCHAR 64), `price_override` (INT NULL), `stock` (INT ≥ 0), `low_stock_threshold` (INT default 5), `is_active` (BOOLEAN) | `UNIQUE(sku)`, `UNIQUE(product_id, size_id, color_id)`, `CHECK(stock >= 0)`, `INDEX(stock)` |
| **`stock_histories`** | `id` (UUID PK), `variant_id` (FK -> `product_variants.id`), `changed_by_user_id` (FK -> `users.id` NULL), `mutation_type` (`StockMutationType`), `quantity_change` (INT), `stock_before` (INT), `stock_after` (INT), `reason` (VARCHAR 255), `reference_id` (VARCHAR 100 NULL) | `INDEX(variant_id, created_at DESC)` |
| **`carts`** | `id` (UUID PK), `user_id` (FK -> `users.id` ON DELETE CASCADE) | `UNIQUE(user_id)` |
| **`cart_items`** | `id` (UUID PK), `cart_id` (FK -> `carts.id` ON DELETE CASCADE), `variant_id` (FK -> `product_variants.id`), `quantity` (INT > 0) | `UNIQUE(cart_id, variant_id)`, `CHECK(quantity > 0)` |
| **`orders`** | `id` (UUID PK), `order_number` (VARCHAR 40), `user_id` (FK -> `users.id`), `shipping_cost` (INT), `subtotal` (INT), `total_amount` (INT), `status` (`OrderStatus`), `courier_name`, `tracking_number`, `cancellation_reason` | `UNIQUE(order_number)`, `INDEX(user_id, created_at DESC)`, `INDEX(status, created_at DESC)` |
| **`order_items`** | `id` (UUID PK), `order_id` (FK -> `orders.id` ON DELETE CASCADE), `product_id` (FK), `variant_id` (FK), `unit_price` (INT), `quantity` (INT), `line_total` (INT), `*_snapshot` | `INDEX(order_id)`, `INDEX(product_id)` |
| **`payments`** | `id` (UUID PK), `order_id` (FK -> `orders.id` ON DELETE CASCADE), `gateway_provider`, `payment_method`, `gateway_transaction_id`, `amount` (INT), `status` (`PaymentStatus`), `paid_at`, `raw_callback_payload` (JSONB) | `UNIQUE(order_id)`, `INDEX(gateway_transaction_id)` |
| **`reviews`** | `id` (UUID PK), `user_id` (FK -> `users.id`), `product_id` (FK -> `products.id`), `order_item_id` (FK -> `order_items.id`), `rating` (INT 1–5), `comment` (TEXT), `status` (`ReviewStatus`) | `UNIQUE(order_item_id)`, `CHECK(rating BETWEEN 1 AND 5)`, `INDEX(product_id, status)` |
| **`promotional_banners`** | `id` (UUID PK), `title`, `subtitle`, `image_url`, `target_url`, `is_active`, `sort_order` | `INDEX(is_active, sort_order)` |
