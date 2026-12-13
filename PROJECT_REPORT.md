# ShopSphere — ADBMS Project Report

**Course:** Advanced Database Management Systems (ADBMS)
**Project:** ShopSphere e-commerce database & web application
**Database layer:** `shopsphere_final.sql` (MySQL 8.0+ / verified on MySQL 9.7.1)
**Application layer:** `shopsphere/` — React 19 + Vite 8 (currently mock-data driven)

---

## 1. Abstract

ShopSphere models a modern e-commerce platform's database: users and their addresses, hierarchical product categories, products with pricing and full-text search, inventory with a reservation workflow, carts whose items **physically reserve stock via triggers**, immutable orders with item snapshots, one payment and one shipment per order, verified-purchase-only reviews, and wishlists. The second deliverable is a React storefront/admin SPA that currently presents the same domain through browser-local mock data, so the front end can be demonstrated independent of the backend that is a planned next phase.

The schema is **executed end-to-end with zero errors on MySQL 9.7.1** (clearly labeled in this report), including working demonstrations of its transactional behavior (COMMIT, ROLLBACK, SAVEPOINT, `FOR UPDATE` row locking, implicit-commit-of-DDL) and its declarative integrity (FKs, CHECKs, UNIQUE, generated columns, triggers).

## 2. Objectives

1. Design and implement a normalized, constraint-rich relational schema for an e-commerce domain.
2. Encapsulate business workflows in the database itself: `sp_checkout` (atomic cart→order conversion with reservation consumption), `sp_cancel_order` (ownership-checked cancellation with stock release), `sp_process_payment`.
3. Enforce integrity at multiple layers: declarative (FK / CHECK / UNIQUE), structural (generated column for stock availability), and procedural (triggers that keep `inventory.reserved_quantity` in lockstep with cart lines).
4. Provide business analytics via SQL views (sales by category, customer lifetime value, low stock, order summary).
5. Build the React SPA prototype demonstrating the same domain model from the application side.
6. Verify everything executed, not just claimed.

## 3. System architecture

```mermaid
flowchart TD
    subgraph Present["Application layer (implemented)"]
        UI["React 19 SPA<br/>customer storefront + /admin dashboard<br/>(react-router-dom 7, Tailwind 4, Recharts 3)"]
        MOCK["src/data/mockData.js<br/>browser-local data store<br/>(current only data source)"]
        CTX["AuthContext / CartContext / WishlistContext"]
    end

    subgraph Backend["Planned next phase (not implemented)"]
        API["Node.js + Express REST API"]
    end

    subgraph Data["Database layer (implemented, verified)"]
        DB[("MySQL 8.0+<br/>shopsphere schema<br/>15 tables, 5 views, 4 functions,<br/>3 procedures, 5 triggers")]
    end

    UI --> CTX --> MOCK
    UI -.->|"planned: API client"| API
    API -.->|"mysql2 / connection pool"| DB
```

Today the SPA is self-contained on mock data. The database layer is complete and independently demonstrable. The seam between the two — and why it exists — is documented in the viva guide and audit.

## 4. ER model

15 entities, 21 enforced relationships. Key columns shown only.

```mermaid
erDiagram
    USERS {
        bigint user_id PK
        varchar email UK
        enum role
    }
    CATEGORIES ||--o{ CATEGORIES : "parent_category_id (self-ref)"
    USERS ||--o{ ADDRESSES : "fk_addr_user (CASCADE)"
    USERS ||--o| CARTS : "fk_cart_user, UK uk_user (CASCADE)"
    USERS ||--o{ ORDERS : "fk_order_user (RESTRICT)"
    USERS ||--o{ WISHLISTS : "composite PK (CASCADE)"
    USERS ||--o{ REVIEWS : "fk_rev_user (CASCADE)"
    CATEGORIES ||--o{ PRODUCTS : "fk_prod_category (RESTRICT)"
    PRODUCTS ||--|| INVENTORY : "fk_inv_product (CASCADE)"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "fk_img_product (CASCADE)"
    PRODUCTS ||--o{ ORDER_ITEMS : "fk_oi_product (RESTRICT)"
    PRODUCTS ||--o{ WISHLISTS : "composite PK (CASCADE)"
    CARTS ||--o{ CART_ITEMS : "composite PK (CASCADE)"
    PRODUCTS ||--o{ CART_ITEMS : "composite PK (RESTRICT)"
    ADDRESSES ||--o{ ORDERS : "shipping+billing reference (RESTRICT)"
    COUPONS ||--o{ ORDERS : "fk_order_coupon (SET NULL)"
    ORDERS ||--o{ ORDER_ITEMS : "fk_oi_order (CASCADE)"
    ORDERS ||--|| PAYMENTS : "UK uk_order (RESTRICT)"
    ORDERS ||--|| SHIPMENTS : "UK uk_order (RESTRICT)"
    ORDER_ITEMS ||--o| REVIEWS : "fk_rev_order_item (CASCADE)"
```

**Relationship summary (verified against executed DDL):**

| Side | Cardinality | Enforced by |
|---|---|---|
| users → addresses | 1 : N | `fk_addr_user` |
| users → carts | 1 : 0..1 | `fk_cart_user` + `UNIQUE uk_user` (one cart per user) |
| users → orders, reviews, wishlists | 1 : N | FKs |
| categories → products | 1 : N | `fk_prod_category` (delete product category restricted) |
| products ↔ inventory | 1 : 1 | `fk_inv_product`, `PRIMARY KEY (product_id)` |
| products → product_images, cart line, wishlist | 1 : N | FKs |
| carts → cart_items | 1 : N | composite PK `(cart_id, product_id)` — one line per product per cart |
| orders → order_items | 1 : N | `fk_oi_order` + `UNIQUE uk_order_product` (per order, one line per product) |
| orders → payments / shipments | 1 : 0..1 | `UNIQUE uk_order` on both |
| order_items → reviews | 1 : 0..1 | `UNIQUE uk_order_item` |
| categories → categories | self-reference | `fk_cat_parent` (subcategories under a parent) |
| orders → addresses | 2 : 1 | shipping + billing, RESTRICT |

## 5. Data dictionary

All statements transcribed from `SHOW CREATE TABLE` of the executed schema (InnoDB, `utf8mb4` / `utf8mb4_unicode_ci`).

### 5.1 users
| Column | Type | Notes |
|---|---|---|
| user_id | BIGINT UNSIGNED PK AI | |
| email | VARCHAR(255) NOT NULL | `UNIQUE uk_email` |
| password_hash | VARCHAR(255) NOT NULL | bcrypt-style hash; seed hash verified NOT to match 'password123' |
| full_name | VARCHAR(150) | |
| phone | VARCHAR(20) NULL | `UNIQUE uk_phone` |
| role | ENUM('customer','admin') DEFAULT 'customer' | |
| is_active, email_verified | TINYINT(1) DEFAULT 1 / 0 | |
| created_at / updated_at | TIMESTAMP | auto, ON UPDATE |
| Indexes | `idx_role_active (role, is_active)` | |

### 5.2 categories
| Column | Type | Notes |
|---|---|---|
| category_id | PK AI | |
| name / slug | VARCHAR(100)/(120) | both `UNIQUE` (`uk_name`, `uk_slug`) |
| description, image_url | TEXT / VARCHAR(500) NULL | |
| parent_category_id | BIGINT UNSIGNED NULL | self-FK `fk_cat_parent`, `ON DELETE SET NULL`. NULL = top-level |
| is_active, display_order | TINYINT(1)=1, INT UNSIGNED=0 | |
| Indexes | `idx_parent (parent_category_id)` | |

### 5.3 products
| Column | Type | Notes |
|---|---|---|
| product_id, category_id, sku, name, slug | | `UNIQUE uk_sku`, `UNIQUE uk_slug` |
| description TEXT, short_description VARCHAR(500) | | both indexed in FULLTEXT |
| base_price DECIMAL(10,2) NOT NULL | | |
| sale_price / cost_price DECIMAL(10,2) NULL | | CHECK >= 0; `effective_price = COALESCE(sale, base)` computed in views |
| weight_grams / dimensions / meta_title / meta_description | NULLable | |
| is_active / is_featured | TINYINT(1) | |
| Indexes | `idx_category_active, idx_featured, idx_price(base_price), idx_created, FULLTEXT ft_search(name, description, short_description)` | verified used by EXPLAIN |
| CHECKs | `chk_base_price, chk_cost_price, chk_sale_price` | |

### 5.4 inventory (1:1 with products, separated by design)
| Column | Type | Notes |
|---|---|---|
| product_id | PK, FK | |
| quantity / reserved_quantity | INT UNSIGNED | CHECK `reserved_quantity <= quantity` |
| **available_quantity** | **INT GENERATED ALWAYS AS (quantity - reserved_quantity) VIRTUAL** | stored nowhere; always consistent |
| low_stock_threshold | INT UNSIGNED DEFAULT 5 | |
| track_inventory | TINYINT(1)=1 | |
| last_restocked_at | TIMESTAMP NULL | |
| Indexes | `idx_low_stock (available_quantity, low_stock_threshold)` — index on virtual column, supports `v_low_stock` |

### 5.5 addresses
Per-user list. `type ENUM('shipping','billing')`, `full_name, phone, address_line1/2, city, state, postal_code, country (DEFAULT 'India')`, `is_default`. Index `idx_user_default (user_id, is_default, type)`. FK CASCADE.

### 5.6 carts / cart_items
`carts`: PK cart_id, user_id UNIQUE `uk_user` (also `uk_session` on session_token NULL-able for guest carts), timestamps, `expires_at NULL`.
`cart_items`: composite PK `(cart_id, product_id)`; `quantity` CHECK > 0; `unit_price` snapshot of the price AT ADD TIME (denormalized on purpose so later price edits don't mutate an in-flight cart line); `added_at/updated_at`. FKs: cart CASCADE, product RESTRICT.

### 5.7 orders (the fact table)
| Group | Columns |
|---|---|
| Identification | order_id PK, order_number `UNIQUE uk_order_number` (`ORD-YYYYMMDD-######`) |
| Party | user_id (FK RESTRICT), coupon_id NULL (FK SET NULL — deleting a coupon keeps historical orders intact) |
| Money | subtotal / tax_amount / shipping_amount / discount_amount / total_amount (all DECIMAL 10,2, CHECK >= 0), currency CHAR(3) DEFAULT 'INR' |
| Status | status ENUM(pending, confirmed, processing, shipped, delivered, cancelled, returned, refunded), payment_status ENUM(pending, paid, failed, refunded, partially_refunded) |
| Immutability via snapshots | shipping_address_snapshot JSON NOT NULL, billing_address_snapshot JSON NOT NULL (+ cancelled_at, cancel_reason) |
| History | created_at, updated_at |
| Indexes | `idx_user_created (user_id, created_at DESC)` — the DESC-index variant, `idx_status_created, idx_payment_status, idx_coupon, fk_order_ship_addr, fk_order_bill_addr` |

### 5.8 order_items
order_id, product_id, quantity (CHECK > 0), `unit_price` and `total_price` — **`chk_oi_total_price: total_price = unit_price * quantity` (a working relational algebra CHECK)**; `product_name_snapshot VARCHAR(200)` + `product_sku_snapshot VARCHAR(64)` (frozen display data — a deliberate 3NF trade-off, see §7). `UNIQUE uk_order_product`; FKs order CASCADE / product RESTRICT.

### 5.9 payments (1:0..1 with orders)
order_id `UNIQUE uk_order`; payment_method ENUM(cod, card, upi, netbanking, wallet); transaction_id `UNIQUE uk_transaction` NULL (COD orders legitimately have none); amount >= 0; status ENUM(pending, completed, failed, refunded, partially_refunded); gateway_response JSON; paid_at / refunded_at / refund_amount (>= 0); `idx_status_paid`.

### 5.10 shipments (1:0..1 with orders)
order_id `UNIQUE uk_order`; tracking_number `UNIQUE uk_tracking` NULL; carrier; status ENUM(pending, picked_up, in_transit, out_for_delivery, delivered, failed, returned, cancelled); shipped_at, estimated_delivery DATE, delivered_at; `shipping_address_snapshot JSON NOT NULL`; `idx_status`.

### 5.11 reviews
product_id, user_id, order_item_id **`UNIQUE uk_order_item`** — the "one review per purchased line, verified purchases only" anchor; rating TINYINT UNSIGNED `CHECK 1..5`; title/comment; is_verified_purchase, is_approved, helpful_count; `idx_product_approved (product_id, is_approved)`.

### 5.12 wishlists
Composite PK `(user_id, product_id)`; both FKs CASCADE; created_at. (`idx_product` covers admin-side "who wants product X".)

## 6. Procedural layer (verified signatures)

```sql
-- information_schema.PARAMETERS, verified:
fn_get_available_stock(p_product_id BIGINT) -> INT UNSIGNED
fn_calculate_order_total(p_subtotal DECIMAL(10,2), p_tax_rate DECIMAL(5,4),
                         p_shipping DECIMAL(10,2), p_discount DECIMAL(10,2)) -> DECIMAL(10,2)
fn_is_coupon_valid(p_code VARCHAR(50), p_user_id BIGINT, p_order_amount DECIMAL(10,2)) -> BOOLEAN
fn_calculate_coupon_discount(p_coupon_id BIGINT, p_subtotal DECIMAL(10,2)) -> DECIMAL(10,2)

sp_checkout(p_user_id IN, p_shipping_address_id IN, p_billing_address_id IN,
            p_coupon_id IN, p_notes IN TEXT, p_order_id OUT BIGINT, p_order_number OUT VARCHAR(32))
sp_cancel_order(p_order_id IN, p_user_id IN, p_reason IN VARCHAR(255))
sp_process_payment(p_order_id IN, p_payment_method IN ENUM, p_transaction_id IN VARCHAR(128),
                   p_status IN ENUM, p_gateway_response IN JSON)
```

**sp_checkout — atomic cart→order (executed-verified):**
1. `START TRANSACTION`; locks the relevant inventory rows `FOR UPDATE` so concurrent carts on the same product serialize.
2. Validates the reservation sum equals the cart sum — on mismatch it `SIGNAL`'s (`SQLSTATE 45000`) and everything rolls back (executed: `ERROR 1644: Insufficient reserved stock - reservation mismatch`, order count unchanged before/after).
3. Inserts `orders` with both address snapshots as JSON, copies each cart line into `order_items` **with name/SKU/price snapshots and CHECK'd `total_price`**, creates the `payments` row (`cod` hardcoded by design in this build), clears the cart (drained with the checkout flag set so no reservation is released back), and converts reservations into real quantity reductions in `inventory`. In our verified run order 6 (`ORD-20261023-843533`) was created for user 5: subtotal 128899.00 + tax 23201.82 (18%) + shipping 0.00 = 152100.82, payment `cod`/`pending`, cart emptied, inventory decremented and reservations zeroed — atomically.

**`sp_cancel_order`** — validates ownership via `p_user_id`, cancels the order, restocks ordered quantities back into inventory, records reason/timestamp. Seed order 5 is the shipped example of a cancelled order (`v_order_summary` capture shows `cancelled` / `refunded`); the audit documents that cancelled COD payments created through `sp_checkout` would remain `pending` unless `sp_process_payment` later moves them.

**`sp_process_payment`** — records transaction id + gateway JSON, flips `payments.status` and `orders.payment_status` together.

## 7. Trigger architecture — cart lines physically reserve stock

Five triggers on `cart_items` keep `inventory.reserved_quantity` in lockstep with cart lines:

| Trigger | Timing | Effect (verified) |
|---|---|---|
| trg_cart_items_before_insert | BEFORE INSERT | Guard: if requested qty exceeds 'available'; `INSERT (cart 1, product 1, qty 100)` → `ERROR 1644 (45000): Insufficient stock for product 1: requested 100, available 24`; **and no reservation leaks** |
| trg_cart_items_before_update | BEFORE UPDATE | Guard on UPDATE. `quantity 2→1000` → `Insufficient stock for product 5: need additional 998, available 98` |
| trg_cart_item_after_insert | AFTER INSERT | `reserved += NEW.quantity` — the demo insert raised reserved exactly by +2 |
| trg_cart_item_after_update | AFTER UPDATE | `reserved += NEW.quantity - OLD.quantity` |
| trg_cart_item_after_delete | AFTER DELETE | `reserved -= OLD.quantity` — the demo delete released it exactly |

Known design nuance (worth quoting in viva): a session-modifiable variable `@shop_checkout_active` suppresses the after-delete release while `sp_checkout` drains the cart, so the sale consumes the reservation instead of returning it to `available_quantity`.

## 8. Normalization analysis

**1NF.** All tables have atomic columns and true PKs (composites where natural: `cart_items`, `wishlists`), no repeating groups. The seed JSON address snapshots are structured columns, not CSVs — 1NF-correct usage of JSON.

**2NF.** Only two tables have composite PKs:
- `cart_items (cart_id, product_id)`: quantity, added_at depend on **both** (the line). `unit_price` is partially in 2NF conflict (it would also "depend on product alone"); it is intentionally denormalized as the **line's price snapshot at add time** — required so an in-flight cart line doesn't reprice mid-checkout. This is a business-driven 2NF exception, documented deliberately.
- `wishlists (user_id, product_id)`: only created_at as the dependency on both; compliant.

**3NF.** Apart from documented snapshot columns, no transitive dependencies: category data is not duplicated inside products; the order header is not stored per-line. The exceptions are **history snapshots**, the canonical denormalization justification:
- `order_items.product_name_snapshot / product_sku_snapshot / unit_price` — survive later product rename/reprice.
- `orders.shipping_address_snapshot / billing_address_snapshot` (JSON) + `shipments.shipping_address_snapshot` — survive later address edits or deletion.
- `carts.cart_items.unit_price` — survives price churn in checkout window.

These are stated trade-offs, each one's rationale explained in the viva doc.

**Other denormalizations as tools:** the `inventory` table is split from `products` so hot stock writers never lock product-editing DML; virtual column for `available_quantity` avoids invalid derived data; views encapsulate multi-table analytics instead of dumping denormalized data into tables.

## 9. Views, index strategy, query catalog (executed)

**Views** (`SHOW CREATE VIEW` verified):
- `v_product_catalog` — denormalized storefront catalog with `effective_price`, availability, is_low_stock.
- `v_order_summary` — orders + item count + shipment status/tracking.
- `v_low_stock` — products at/below threshold (empty on verified seed snapshot: no product was below threshold).
- `v_customer_lifetime_value` — per-customer total orders, paid revenue, recency.
- `v_sales_by_category` — verified: Smartphones 129,900.00 | Laptops 114,900.00 | Electronics 26,990.00 | Sports 13,999.00.

**Indexes** — verified from `SHOW INDEX` / `information_schema.STATISTICS`; secondary indexes on `orders` (user+date DESC, status+date, payment_status, coupon), `payments (status, paid_at)`, `categories (parent)`, `coupons (valid_from, valid_until, is_active)`, `inventory (available_quantity, low_stock_threshold)`, FULLTEXT `ft_search` and unique/side-search appropriate. EXPLAIN (verified):
```text
EXPLAIN ... WHERE category_id=6 AND is_active=1
 -> Index lookup on products using idx_category_active (cost=0.7 rows=2)

EXPLAIN for orders×order_items WHERE o.user_id=2
 -> Nested loop inner join (cost=2.18 rows=4.8)
    -> Index lookup on o using idx_user_created (user_id=2)
    -> Index lookup on oi using uk_order_product (order_id = o.order_id)
```

**FULLTEXT search** executed verification:
```sql
SELECT product_id, name, MATCH(...) AGAINST('wireless noise cancelling')
→ 13, Sony WH-1000XM5 (Headphones, relevance 2.77)
```

**Query catalog verified in-session (MySQL 9.7.1):**
- Aggregation with GROUP BY/HAVING: per-customer COUNT/AVG/MIN/MAX; `popular orders (units > 1)` → Levi's ×2 5,598.00, Psychology of Money ×2 958.00.
- LEFT JOIN + NULL semantics: `users LEFT JOIN orders` → Admin User has 0 / NULL avg.
- `NOT EXISTS` subquery: 6 products with no sales (Dell XPS 14, Samsung Galaxy S24 Ultra, Apple Watch Series 9, Dyson V15, North Face, Nike Dri-FIT).
- Subquery with correlation: products priced above their category's average (7 rows, anchored list: Dell XPS 14 149,990 → Psychology of Money 599).
- `UNION` row-count rollup over all 15 tables (5, 7, 5, 15, 15, 15, 8, 4, 8, 5, 10, 5, 5, 8, 8 — users → wishlists).

## 10. Transaction management (executed examples, verified)

| Demo | Executed result |
|---|---|
| COMMIT | wishlist insert persists (count 8→9), cleaned up afterward |
| ROLLBACK | insert visible inside txn (10), gone after (9) |
| SAVEPOINT + `ROLLBACK TO SAVEPOINT` | 11 → 10 → final ROLLBACK → 9 |
| Failure atomicity via sp_checkout | broken reservation → SIGNAL, order count unchanged (6→6), cart intact |
| DDL inside a transaction | `CREATE TABLE` + insert + ROLLBACK — **row survived** (implicit commit of DDL), then dropped |
| `FOR UPDATE` row lock | session A held row; session B blocked; `ERROR 1205 (HY000): Lock wait timeout exceeded` after 3 s |

ISOLATION level context: repeatable-read (InnoDB default); snapshots + FOR UPDATE make the reservation/checkout path correct by construction rather than by luck.

## 11. Verification summary

Executed on an isolated disposable MySQL 9.7.1 instance on 2026-10-23:

- `mysql ... < shopsphere_final.sql` — **exit code 0**, zero errors.
- `SHOW TABLES` — 15 tables + 5 views; SHOW CREATE TABLE captured for all 19.
- All views/functions/procedures/triggers exercised as above.
- Row counts on load: users 5, categories 7, coupons 5, products 15, product_images 15, inventory 15, addresses 8, carts 4, cart_items 8, orders 5, order_items 10, payments 5, shipments 5, reviews 8, wishlists 8.
- Frontend: `npm run lint` → 0 errors / 21 warnings; `npm run build` → ok (~845 kB / 232 kB gzip).

**Known issues (see PROJECT_AUDIT.md for file:line):**
1. Seed data bug: order 1 subtotal 3,198.00 vs items 5,997.00 — live-verified via subquery; a teaching-grade data error to mention up front rather than hide.
2. The file's own commented "Test 19" (`INSERT (cart 1, product 5, qty 1000)`) fails on the PK `(cart_id=1, product_id=5)` duplicate before reaching the stock trigger; use a different product to demo the trigger (documented in the demo guide).
3. `product_images` lacks `UNIQUE (product_id, is_primary)`.
 4. Coupon date window (valid 2026-02 … 2027-12) vs the 2024 order_numbers: `fn_is_coupon_valid` executed correctly; the framing mismatch is a seed-data oddity to explain, not a validation failure.
5. Data-dependent functions declared `DETERMINISTIC`.
6. `sp_checkout` hardcodes payment `cod` even though `sp_process_payment` accepts the `p_payment_method` enum; minor API gap.
7. Cancelled COD orders leave the payments row `pending` (documented in the audit as `sp_cancel_order` behavior).
8. Mock-vs-DB mismatches: mock users/coupons/password don't match the seed (by design of the two-layer demo; be explicit about it, never accidentally).

## 12. Limitations and future work

- Backend API (Express), API client, and real wire-up of the React app to MySQL — planned phase.
- Automated test-report file not yet produced; verification results recorded in §11 during the audit session.
- The database demos degrade a freshly seeded dataset (sp_checkout creates order 6 etc.); the demo guide includes a fresh-restore procedure since they're risky to repeat against a shared machine.

## 13. Prerequisites for reproducing this report

- Load the SQL (from README §Quick start), then execute the query sequence in `DATABASE_DEMO_GUIDE.md` — every command there is a copy-paste block with its captured expected output labeled.
- Frontend: `cd shopsphere && npm install && npm run dev`.
