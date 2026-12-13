# ShopSphere → ADBMS Viva Guide (30+ Q&A)

Answers are anchored to this project's **verified** facts (executed on MySQL 9.7.1, 2026-10-23). Literal numbers you can quote are from that run. Sections: [Schema design](#a-schema-design) · [Normalization](#b-normalization) · [Integrity](#c-integrity--constraints) · [Procedural layer](#d-procedural-layer) · [Transactions & concurrency](#e-transactions--concurrency) · [Views, indexing & optimization](#f-views-indexing--optimization) · [Seed data & known issues](#g-seed-data--known-issues) · [Application layer](#h-application-layer) · [Wrap-up](#i-wrap-up)

Create the tables from `shopsphere_final.sql` and demonstrate while you answer.

---

## A. Schema design

**1. Why does products→inventory sit in a separate 1:1 table?**
Editing product metadata (name/description/images) and writing stock are different write loads and lock columns differently; separating them means admin edits never hot-lock the inventory row that checkout guards. FK `fk_inv_product` with `ON DELETE CASCADE` and `PRIMARY KEY (product_id)` enforces 1:1.

**2. How do you guarantee exactly one payment per order?**
`payments.uk_order = UNIQUE (order_id)` with FK `fk_pay_order` `ON DELETE RESTRICT`. Also for shipments. A second payment row would violate the unique key; deleting the order would be blocked, not clipped.

**3. What is the purpose of the composite PKs?**
`cart_items (cart_id, product_id)` and `wishlists (user_id, product_id)`: the key IS the "this line exists" business rule (one line per product per cart; one heart per product per user). A duplicate insert hits `ERROR 1062 Duplicate entry` on the PK — executed in our trigger-demo capture.

**4. Why both `name` and `slug` unique keys on categories and products?**
`name`+`slug` must both be unique for URLs/caching, and `slug` is stable while names can localize. `uk_sku` guarantees no SKU collides; to keep joins cheap they are also enforced unique for URL use.

**5. How does `orders` preserve history when a user edits/deletes an address?**
Two JSON `shipping_address_snapshot` / `billing_address_snapshot` columns NOT NULL, written once at order creation (the live `addresses` row may be mutated; the FKs are `RESTRICT` so orders can't orphan). Same for `shipments.shipping_address_snapshot` and `order_items.product_name_snapshot / unit_price / product_sku_snapshot`.

**6. Where is Unicode (₹, emoji, accents) accounted for?**
All 15 tables `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`. `currency CHAR(3) DEFAULT 'INR'` on orders.

## B. Normalization

**7. What normal form does shopsphere achieve? State exceptions.**
BCNF-level on most tables. Documented exceptions: snapshot columns (`order_items.*_snapshot`, `orders.address snapshot JSONs`, `cart_items.unit_price`) — product/address data repeated *per line* but only as **frozen history**, never live redundancy they can drift from; and the 1:1 inventory split for write-pattern reasons. Explain the **why**, not the label: e.g., seed order 1's subtotal inconsistency (3,198.00 vs items 5,997.00 — proven live with a subquery) is the manual-INSERT hazard the snapshot/CHECK + procedure path prevents; the demo checkout order computed consistent totals (128,899.00 + tax = 152,100.82).

**8. Is `cart_items` in 2NF?**
Strictly: `unit_price` partially depends on `product_id` alone — a deliberate **2NF exception** we accepted because a cart line needs the price snapshot AT ADD TIME. The trigger/snapshot value is written exactly once and CHECK-guarded (`chk_ci_price >= 0`); it never re-derives from `products` — that's the point of the snapshot.

**9. Justify `order_items_product_name_snapshot`.**
Products can be renamed/deactivated after an order. `order_items` survives them (FK RESTRICT protects the id too). Without the snapshot, historical invoices would lie or reference dead rows for display. Standard denormalization: history tables snapshot immutable business facts.

**10. Your JSON address snapshots in `orders` — isn't that breaking normalization?**
The JSON stores a **frozen snapshot**, not a linked entity; its purpose is point-in-time truth, and no live copies of the same fact live side-by-side leaving to contradiction. Not 1NF violation either — values are fully atomic JSON structures, never CSV-ish text.

## C. Integrity & constraints

**11. How is the integrity model layered?**
Five layers: (a) FK/UNIQUE/NULL; (b) CHECK (20 of them: prices ≥ 0, ratings 1..5, `reserved_quantity <= quantity`, `total_price = unit_price * quantity`, coupon date window etc.); (c) generated virtual column `inventory.available_quantity = quantity - reserved_quantity` — never stale; (d) triggers reserving stock on cart writes; (e) procedures wrapping multi-statement business transactions.

**12. Show that CHECK expressions can be algebraic.**
`chk_oi_total_price: total_price = unit_price * quantity` and `chk_reserved_le_quantity: reserved_quantity <= quantity` — constraints on the *relation* between columns, not just single values (alongside scalar ones like `discount_value > 0` and coupon `valid_until >= valid_from`). 20 CHECK constraints total in the schema.

**13. `inventory.available_quantity` — physical or derived?**
VIRTUAL generated column: `quantity - reserved_quantity`, stored only as an expression, yet indexable (`idx_low_stock (available_quantity, low_stock_threshold)`) — derived data that can never go stale while still being searchable.

**14. Why is stock reservation enforced at cart line granularity?**
So an add-to-cart "promises" stock immediately (reservation increments on AFTER INSERT) without yet creating an order, and cart draining at checkout "consumes" the reservation into a sale — preventing oversell even while browsers idle for hours. Guard triggers reject over-stock requests (`INSERT (cart 1, product 1, 100)` → `ERROR 1644 Insufficient stock … requested 100, available 24` — executed).

**15. What happens if a user deletes a product that's inside an existing cart line or order line?**
`fk_ci_product`/`fk_oi_product` are `ON DELETE RESTRICT`: product deletion is blocked while live cart lines or order history reference it. Deactivate (`is_active=0`) is the intended workflow — history stays intact. Contrast: cart/wishlist/review/shipment rows CASCADE away with their user/carts owners (full FK action table in the report).

**16. `reviews` — how is "one review per verified purchase" enforced?**
`reviews.uk_order_item = UNIQUE (order_item_id)` — a review attaches to a BUY of a specific order line. Since only an order_item row is reviewable, "review per purchased line" is structurally unique. The mock review panel in the React mock data does NOT follow this constraint yet (see Known Issues).

## D. Procedural layer

**17. Walk through sp_checkout's failure mode / atomicity.**
Inside one transaction it: locks inventory rows `FOR UPDATE`, verifies reservation sums equal the cart sums, inserts order + address snapshots + order_items + payment row, drains the cart, decrements inventory. Any mismatch `SIGNAL SQLSTATE '45000'` and all earlier work is rolled back — **executed**: we broke a reservation (`UPDATE inventory … reserved_quantity=0`), called `sp_checkout(2, …)` → `ERROR 1644 'Insufficient reserved stock - reservation mismatch'`, and verified NO partial state: order count still 6, cart lines for user 2 intact, and the broken inventory row was unchanged by the procedure (we then hand-restored the reservation to 2 for subsequent demos).

**18. Why does sp_cancel_order take p_user_id explicitly?**
So cancellation requires presenting the caller's identity and matching it against the order's owner inside the procedure — a defensible check even if an API layer above it has a bug (defense in depth for a student project).

**19. What does sp_process_payment coordinate?**
It links payment to order state: records the `UNIQUE` `transaction_id` and `gateway_response` JSON and flips both `payments.status` and `orders.payment_status` together. Seed order 5 (`cancelled` order, `refunded` payment per the `v_order_summary` capture) is the refund end-state; the audit notes cancelled COD payments created by `sp_checkout` would remain `pending` unless a later call moves them.

**20. Careful with MySQL: nested transaction/DDL gotchas in procedures — discuss.**
MySQL has no true nested transactions: `START TRANSACTION` inside a procedure refers to the single active transaction. Our demo guide includes the classic trap: `CREATE TABLE` + `INSERT` + `ROLLBACK` left the demo table populated because **DDL issues an implicit commit** of the pending transaction (executed: `_ddl_demo` row survived the ROLLBACK, then we dropped the table).

**21. Why is payment method `enum('cod','card','upi','netbanking','wallet')`?**
A closed set of legal payment instruments enforced schema-wide; memory-cheap and self-validating. Trade-off acknowledged: adding a method requires an ALTER vs a lookup table (we chose ENUM for a small, stable set), and it keeps `sp_process_payment`'s input type to legal values.

## E. Transactions & concurrency

**22. Show COMMIT and ROLLBACK, and both fail-safes in one view.**
COMMIT demo: wishlist insert persists 8→9 (we then DELETE the demo row so later counts stay anchored to seed). ROLLBACK: insert visible inside the txn (9), gone after (8). SAVEPOINT: two rows inserted (10), `ROLLBACK TO SAVEPOINT` (9), full `ROLLBACK` (8). All numbers executed-verified.

**23. For two concurrent sessions, prevent an oversell of the last item.**
`SELECT … FOR UPDATE` (used inside `sp_checkout` and available for guard-style reads) takes an InnoDB exclusive row lock; concurrent writers wait. Executed: session A locked `inventory.product_id=1`; session B's UPDATE blocked and failed with `ERROR 1205 (HY000): Lock wait timeout exceeded` after 3 s (lock wait timeout shortened for the demo); A's ROLLBACK released everything.

**24. What isolation level, and where does it matter here?**
InnoDB default REPEATABLE READ. It matters for the checkout path: reservation sums are re-checked inside the transaction while holding `FOR UPDATE` locks on the inventory rows, so the check-then-write stays correct even against concurrent cart mutations.

**25. Demonstrate a transaction-statement failure and how the engine contains damage.**
(a) Trigger/CHECK rejections (the `ERROR 1644`/`1062` guards) abort the *statement*, not the surrounding transaction — the outer txn decides; (b) `sp_checkout` deliberately makes the whole business unit atomic via SIGNAL + handler; (c) DDL inside a transaction implicitly commits everything before it (executed `_ddl_demo` demo — the demo row survived ROLLBACK). Three different "who pays for the failure" answers to be able to narrate.

## F. Views, indexing & optimization

**26. Name your views and their computed columns.**
- `v_product_catalog` — `effective_price = COALESCE(sale_price, base_price)`, availability, `is_low_stock`.
- `v_low_stock` — via generated column + `idx_low_stock`; empty on our seed snapshot.
- `v_order_summary` — item_count + total_quantity + shipment status/tracking.
- `v_customer_lifetime_value` — total paid orders, paid revenue, `days_since_last_order` (0 = seeded today, i.e., load script).
- `v_sales_by_category` — Smartphones 129,900.00 / Laptops 114,900.00 / Electronics 26,990.00 / Sports 13,999.00.

**27. Which indexes prove they're used? (EXPLAIN evidence)**
`idx_category_active` → cost 0.7 (category 6 + is_active=1); orders→order_items → nested-loop via `idx_user_created` + `uk_order_product` (cost 2.18). Both captured.

**28. What is interesting about `idx_user_created`?**
`KEY (user_id, created_at DESC)` — a **descending** index (MySQL 8.0+): the common "my recent orders" query sorts descending on created_at, so the index order matches the ORDER BY and filesort is avoided.

**29. Where EXACTLY does full-text search show up?**
FULLTEXT `ft_search (name, description, short_description)` on `products` — executed `MATCH … AGAINST('wireless noise cancelling')` returned Sony WH-1000XM5 (relevance ≈ 2.77). In-database search support without a separate search engine.

**30. What is idx_low_stock indexing?**
A **virtual** generated column `(available_quantity, low_stock_threshold)` — the low-stock view filters on it, so the filter is index-covered rather than scanned.

## G. Seed data & known issues

**31. What are the seeded row counts?**
users 5 · categories 7 · coupons 5 · products 15 · product_images 15 · inventory 15 · addresses 8 · carts 4 · cart_items 8 · orders 5 · order_items 10 · payments 5 · shipments 5 · reviews 8 · wishlists 8 (executed capture).

**32. Anything in the seed that surprises the examiner?**
Two live traps to handle gracefully: (a) **Order 1's subtotal is 3,198.00** but its items sum to 5,997.00 — proven live with a subquery; a seeded-data inconsistency to own up-front (the procedure path computes consistent totals: demo order = 128,899.00 + 23,201.82 tax); (b) **days_since_last_order=0** — the seed INSERT omits `orders.created_at`, so it defaults to script execution time. Neither undermines the schema; both are teachable.

**33. Which seeded coupons exist, and does validation reflect their actual windows?**
WELCOME10 (10%, cap ₹500), FLAT500 (min ₹1000), FREESHIP (₹50 shipping equivalent), ELECTRO20, BOOKLOVER; executed: WELCOME10 valid for user 2 @ ₹5,000 → 1; FLAT500 below minimum → 0; 'INVALID' → 0. The mock frontend's coupon codes (WELCOME20/FLAT300/BIGSALE50) are a mock-data-only mismatch — flagged in the audit.

## H. Application layer

**34. What is the frontend demo, exactly?**
React 19 + Vite 8 + Tailwind v4 + react-router-dom 7 + Recharts 3 SPA (`shopsphere/`), customer storefront + `/admin` dashboard, driven ONLY by `src/data/mockData.js` (contexts provide Auth/Cart/Wishlist). Verified: `npm run lint` 0 errors / 21 warnings (unused vars/imports — see audit), `npm run build` passes (~845 kB / 232 kB gzip, 302 ms).

**35. Why isn't the frontend connected to the database yet?**
The DB layer and the SPA were built and verified independently as ADBMS scope; the backend (Express REST + mysql2 pool) is the documented next phase, with phases listed in the README. Honesty about the seam is itself a viva defense — never claim the app writes to MySQL unless there is code to show.

**36. Known frontend issues worth knowing before questions.**
Hardcoded `user_id === 2` (Orders.jsx:24, Profile.jsx:30-31); no route guards on `/admin`; Checkout.jsx:46-53 doesn't create orders; cart lines unclamped against `available_quantity`; coupon codes differ from the SQL seed. `PROJECT_AUDIT.md` has file:line references.

## I. Wrap-up

**37. What's your top redesign if given more time?**
Three: (a) dedicated `user_coupons` redemptions table instead of counter fields (`usage_count` vs `user_limit`) to make per-user limits race-proof; (b) `product_images UNIQUE (product_id, is_primary)`; (c) sp_checkout reads `p_payment_method` instead of the hardcoded `cod`.

**38. What would you tell the next applicant to reproduce your work fastest?**
Read PROJECT_REPORT.md (design + verification), run README §Quick start, then DATABASE_DEMO_GUIDE.md top-to-bottom: every SQL block is copy-pasteable against a fresh load.

---

*Every claim labeled "executed/captured" reflects a run on an isolated MySQL 9.7.1 instance created for verification; reruns against the same script will match unless the file says 🔀 (auto id / random order number suffix / timestamps).*
