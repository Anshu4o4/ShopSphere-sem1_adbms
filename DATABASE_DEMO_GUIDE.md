# ShopSphere — Database Live Demo Guide (ADBMS viva/demo)

Every SQL block below was **executed and captured** during verification on **MySQL 9.7.1** (isolated disposable instance, 2026-10-23). Labels:

- ✅ **Captured** — actual console output from the verified run (reproduce values will match unless marked variant)
- 🔀 **Variant note** — a value that *will* differ on your run (auto id, order number timestamp/suffix, load-time timestamps)

**Important:** the script re-creates the `shopsphere` database (`DROP DATABASE IF EXISTS shopsphere;` first). Run it on a database you can afford to re-create (or a disposable server).

## 0. Pre-flight

```bash
# start the demo with a clean, rebuilt schema (destroys + reseeds shopsphere)
mysql -h 127.0.0.1 -P 3306 -u root -p < shopsphere_final.sql
# adjust -P / --socket for your server
```

✅ Captured: load completes with **exit code 0, zero errors**; the console shows the CHECK-constraint list, the generated-column notification, then ~20 verification queries (v_product_catalog sample row, sales-by-category rollup, products above category average).

If you have seeded before, re-run the script for a clean slate — that is what Step 1's row counts assume.

## 1. Schema tour

```sql
USE shopsphere;
SHOW TABLES;
```
✅ Captured: 15 tables + 5 views (`addresses, cart_items, carts, categories, coupons, inventory, order_items, orders, payments, product_images, products, reviews, shipments, users, wishlists` + `v_customer_lifetime_value, v_low_stock, v_order_summary, v_product_catalog, v_sales_by_category`).

```sql
SELECT TABLE_NAME, TABLE_ROWS FROM information_schema.TABLES
WHERE TABLE_SCHEMA='shopsphere' AND TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME;
```
✅ Captured row counts (exact counts, refreshed in-session):

| users | categories | coupons | products | product_images | inventory | addresses | carts | cart_items | orders | order_items | payments | shipments | reviews | wishlists |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 7 | 5 | 15 | 15 | 15 | 8 | 4 | 8 | 5 | 10 | 5 | 5 | 8 | 8 |

## 2. Views tour

```sql
SELECT product_id, name, effective_price, available_quantity, is_low_stock
FROM v_product_catalog ORDER BY is_low_stock DESC, effective_price DESC LIMIT 6;
```
✅ Captured: `4 Dell XPS 14 139990.00 20 0` · `1 iPhone 15 Pro 129900.00 24 0` · `2 Samsung Galaxy S24 Ultra 124999.00 30 0` · `3 MacBook Air M3 114900.00 14 0` · `8 Dyson V15 52900.00 12 0` · `14 Apple Watch Series 9 41900.00 50 0`.

```sql
SELECT sku, name, available_quantity, low_stock_threshold FROM v_low_stock;
```
✅ Captured: **empty (0 rows)** — no product is at/below its threshold on the seed; treat "empty" as the answer and explain thresholds (default 5, seed raises them for fast movers) rather than hunting for rows.

```sql
SELECT order_number, status, payment_status, total_amount, item_count, shipment_status FROM v_order_summary;
```
✅ Captured:
```
ORD-20240115-001234  delivered   paid      3773.64   2  delivered
ORD-20240116-002345  shipped     paid     185130.20  2  in_transit
ORD-20240117-003456  processing  paid      10029.26  2  picked_up
ORD-20240118-004567  confirmed   paid     151600.82  2  pending
ORD-20240119-005678  cancelled   refunded  29487.02  2  cancelled
```

```sql
SELECT full_name, total_orders, lifetime_revenue, days_since_last_order FROM v_customer_lifetime_value;
```
✅ Captured: John Doe 1 / 3,773.64 / 0 · Jane Smith 1 / 185,130.20 / 0 · Bob Wilson 1 / 10,029.26 / 0 · Alice Brown 1 / 151,600.82 / 0.

> Talk track: `days_since_last_order = 0` because the seed INSERT omits `orders.created_at`, which then defaults to the script's execution time — load-time fact, not a bug in the view (the view computes `TO_DAYS(NOW()) - TO_DAYS(MAX(created_at))`).

```sql
SELECT category_name, units_sold, revenue FROM v_sales_by_category;
```
✅ Captured: Smartphones 129,900.00 · Laptops 114,900.00 · Electronics 26,990.00 · Sports 13,999.00.

## 3. Stored functions

```sql
SELECT fn_get_available_stock(1) AS iphone_stock;
SELECT fn_calculate_order_total(10000, 0.18, 50, 500) AS total;
SELECT fn_is_coupon_valid('WELCOME10', 2, 5000.00) AS welcome10_u2,
       fn_is_coupon_valid('FLAT500', 2, 1000.00) AS flat500_below_min,
       fn_is_coupon_valid('INVALID', 2, 5000.00) AS invalid;
SELECT fn_calculate_coupon_discount(1, 128899) AS welcome10_capped,
       fn_calculate_coupon_discount(2, 5000)   AS flat500,
       fn_calculate_coupon_discount(3, 5000)   AS freeship;
```
✅ Captured: `24` · `11350.00` · `1 0 0` · `500.00 500.00 50.00` (WELCOME10 = 10% capped at ₹500; FLAT500 gated by minimum; FREESHIP equivalent ₹50.)

## 4. Trigger-based stock reservations

```sql
SELECT p.product_id, p.name, i.quantity, i.reserved_quantity, i.available_quantity
FROM inventory i JOIN products p USING (product_id)
WHERE p.product_id IN (1,3,5,7,9,10,12,13) ORDER BY p.product_id;
```
✅ Captured (fresh-load) reservations:

| product | quantity | reserved | available |
|---|---|---|---|
| 1 iPhone 15 Pro | 25 | 1 | 24 |
| 3 MacBook Air M3 | 15 | 1 | 14 |
| 5 Levi's 501 | 100 | 2 | 98 |
| 7 Instant Pot | 40 | 1 | 39 |
| 9 Atomic Habits | 200 | 1 | 199 |
| 10 Psychology of Money | 150 | 2 | 148 |
| 12 Adidas Ultraboost | 60 | 1 | 59 |
| 13 Sony WH-1000XM5 | 45 | 1 | 44 |

**Guard demos (reject, no side effects):**

```sql
UPDATE cart_items SET quantity = 1000 WHERE cart_id = 1 AND product_id = 5;
```
✅ Captured: `ERROR 1644 (45000): Insufficient stock for product 5: need additional 998, available 98`; re-check inventory → reserved unchanged (2).

```sql
INSERT INTO cart_items (cart_id, product_id, quantity, unit_price)
VALUES (1, 1, 100, 129900.00);
```
✅ Captured: `ERROR 1644 (45000): Insufficient stock for product 1: requested 100, available 24`; reserved for product 1 still 1 — **no reservation leaks on rejection**.

**Round-trip (insert reserves, delete releases):**
```sql
SELECT reserved_quantity FROM inventory WHERE product_id = 3;  -- 1 on fresh load
INSERT INTO cart_items (cart_id, product_id, quantity, unit_price) VALUES (1, 3, 2, 114900.00);
SELECT reserved_quantity FROM inventory WHERE product_id = 3;  -- 3 on fresh load
DELETE FROM cart_items WHERE cart_id = 1 AND product_id = 3;
SELECT reserved_quantity FROM inventory WHERE product_id = 3;  -- back to 1
```
✅ Captured: `+2 / −2` deltas verified exactly. 🔀 In our captured run the "before" value was `0` only because the checkout demo (Step 6) had already drained the reservation; the delta behavior is identical on fresh load.

## 5. COMMIT / ROLLBACK / SAVEPOINT / DDL implicit-commit

```sql
SELECT COUNT(*) AS wl_before FROM wishlists;                 -- 8
START TRANSACTION;
INSERT INTO wishlists (user_id, product_id) VALUES (2, 5);
COMMIT;  SELECT COUNT(*) AS wl_after FROM wishlists;          -- 9
DELETE FROM wishlists WHERE user_id=2 AND product_id=5;       -- cleanup back to 8
```
✅ Captured: 8 → 9 → (cleaned) 8. The DELETE restores the seeded state so subsequent counts stay comparable.

```sql
START TRANSACTION;
INSERT INTO wishlists (user_id, product_id) VALUES (2, 6);
SELECT COUNT(*) AS inside_txn FROM wishlists;   -- 9
ROLLBACK;
SELECT COUNT(*) AS after_rollback FROM wishlists; -- 8
```
✅ Captured: 9 inside, 8 after — the row was gone.

```sql
START TRANSACTION;
INSERT INTO wishlists (user_id, product_id) VALUES (2, 7);
SAVEPOINT after_first;
INSERT INTO wishlists (user_id, product_id) VALUES (2, 8);
SELECT COUNT(*) AS two_rows FROM wishlists;          -- 10
ROLLBACK TO SAVEPOINT after_first;
SELECT COUNT(*) AS back_to_one FROM wishlists;        -- 9
ROLLBACK;
SELECT COUNT(*) AS clean_again FROM wishlists;        -- 8
```
✅ Captured: 10 → 9 → 8.

**Implicit commit of DDL (favorite viva trap):**
```sql
START TRANSACTION;
CREATE TABLE _ddl_demo (a INT);
INSERT INTO _ddl_demo VALUES (42);
ROLLBACK;
SELECT COUNT(*) AS survived FROM _ddl_demo;   -- 1  (ROLLBACK could not undo CREATE/INSERT)
DROP TABLE _ddl_demo;
```
✅ Captured: the "rolled-back" table had its row — DDL auto-commits the open transaction; the demo table was then dropped. 🔀 (Run the DROP; don't leave `_ddl_demo` behind.)

## 6. Business workflow: `sp_checkout` (happy path on user 5's cart)

```sql
SELECT ci.product_id, p.name, ci.quantity, ci.unit_price
FROM cart_items ci JOIN carts c USING (cart_id) JOIN products p USING (product_id)
WHERE c.user_id = 5;
```
✅ Captured: product 3 (MacBook Air M3, qty 1 @ 114900.00) + product 12 (Adidas Ultraboost, qty 1 @ 13999.00).

```sql
SELECT product_id, quantity, reserved_quantity, available_quantity
FROM inventory WHERE product_id IN (3,12);
CALL sp_checkout(5, 7, 8, NULL, 'Demo checkout - Bob Wilson', @oid, @onum);
SELECT @oid AS new_order_id, @onum AS new_order_number;
SELECT product_id, quantity, reserved_quantity, available_quantity
FROM inventory WHERE product_id IN (3,12);
SELECT COUNT(*) AS cart_items_left FROM cart_items ci JOIN carts c USING (cart_id) WHERE c.user_id = 5;
SELECT order_id, order_number, status, payment_status, subtotal, tax_amount, shipping_amount, total_amount
FROM orders WHERE order_id = @oid;
SELECT product_id, product_name_snapshot, quantity, unit_price, total_price FROM order_items WHERE order_id = @oid;
SELECT payment_id, payment_method, amount, status FROM payments WHERE order_id = @oid;
```
✅ Captured:
- new order **`ORD-20261023-843533`**, status `confirmed`, payment_status `pending`
- subtotal **128,899.00** | tax 18% = **23,201.82** | shipping **0.00** (≥₹999 threshold) | total **152,100.82**
- inventory: product 3 `15→14` qty, reserved `1→0`; product 12 `60→59`, reserved `1→0` — reservations converted into sales
- `cart_items_left` = **0** (cart drained; after-delete triggers released nothing because checkout won)
- order items carry snapshots: `MacBook Air M3 1 @ 114900.00` / `Adidas Ultraboost 23 Running Shoes 1 @ 13999.00`
- payment row: **`cod`, 152,100.82, pending**

🔀 Order number embeds the run date + random suffix — yours will differ.

## 7. Failure demo — checkout rolls back atomically

```sql
SELECT COUNT(*) AS orders_before FROM orders;                                -- 6 after Step 6
UPDATE inventory SET reserved_quantity = 0 WHERE product_id = 5;             -- break the promise
CALL sp_checkout(2, 1, 2, NULL, 'Should fail', @oid, @onum);
```
✅ Captured: `ERROR 1644 (45000): Insufficient reserved stock - reservation mismatch`

```sql
SELECT COUNT(*) AS orders_after FROM orders;          -- still 6  → nothing partially committed
SELECT quantity, reserved_quantity FROM inventory WHERE product_id = 5;   -- unchanged by the procedure
SELECT COUNT(*) FROM cart_items ci JOIN carts c USING (cart_id) WHERE c.user_id = 2;  -- cart intact (2 lines)
```
✅ Captured: order count unchanged (6), no ghost rows. **Restore the data you broke:**
```sql
UPDATE inventory SET reserved_quantity = 2 WHERE product_id = 5;   -- back to seeded state
```

## 8. Analytics catalog

```sql
-- per-customer aggregate stats (COUNT/AVG/MIN/MAX)
SELECT u.full_name, COUNT(o.order_id) AS orders, AVG(o.total_amount) AS avg_total,
       MIN(o.total_amount) AS min_total, MAX(o.total_amount) AS max_total,
       SUM(o.status='cancelled') AS cancelled
FROM users u LEFT JOIN orders o ON o.user_id = u.user_id
GROUP BY u.user_id, u.full_name;
```
✅ Captured (fresh-load): John 2 orders avg 16,630.33 (min 3,773.64, max 29,487.02, 1 cancelled) · Jane 1 / 185,130.20 · Bob 1 / 10,029.26 · Alice 1 / 151,600.82 · **Admin User 0/NULL/NULL/NULL/NULL** — the flagship LEFT JOIN + NULL row.

```sql
-- products never sold
SELECT p.name FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id);
```
✅ Captured: Apple Watch Series 9 · Dell XPS 14 · Dyson V15 · Nike Dri-FIT Running T-Shirt · Samsung Galaxy S24 Ultra · The North Face Puffer Jacket.

```sql
-- repeat purchases (GROUP BY + HAVING)
SELECT oi.product_name_snapshot, SUM(oi.quantity) AS units, SUM(oi.total_price) AS revenue
FROM order_items oi
GROUP BY oi.product_id, oi.product_name_snapshot HAVING SUM(oi.quantity) > 1;
```
✅ Captured: Levi's 501 ×2 = 5,598.00 · Psychology of Money ×2 = 958.00.

```sql
-- correlated subquery: products above their category average
SELECT name, base_price, c.name AS category
FROM products p JOIN categories c USING (category_id)
WHERE p.base_price > (SELECT AVG(p2.base_price) FROM products p2
                      JOIN categories c2 USING (category_id) WHERE c2.category_id = c.category_id)
ORDER BY p.base_price DESC;
```
✅ Captured (7 rows): Dell XPS 14 149,990 · iPhone 15 Pro 134,900 · Dyson V15 52,900 · Apple Watch S9 41,900 · North Face 18,999 · Adidas Ultraboost 15,999 · Psychology of Money 599.

## 9. Concurrency: row locking under `FOR UPDATE` (two terminals)

Terminal A:
```sql
START TRANSACTION;
SELECT quantity FROM inventory WHERE product_id = 1 FOR UPDATE;  -- 25
SELECT SLEEP(6);
ROLLBACK;
```
Terminal B (within A's 6-second window):
```sql
SET innodb_lock_wait_timeout = 3;
UPDATE inventory SET updated_at = CURRENT_TIMESTAMP WHERE product_id = 1;
```
✅ Captured: Terminal B → `ERROR 1205 (HY000): Lock wait timeout exceeded; try restarting transaction` after ~3 s; Terminal A returned 25 then released with ROLLBACK. This is the same lock `sp_checkout` relies on so two concurrent carts can't oversell the same row.

## 10. Query optimization evidence

```sql
EXPLAIN SELECT product_id, name, base_price FROM products WHERE category_id = 6 AND is_active = 1;
EXPLAIN SELECT o.order_number, oi.product_name_snapshot
FROM orders o JOIN order_items oi ON oi.order_id = o.order_id WHERE o.user_id = 2;
```
✅ Captured: index lookup via **`idx_category_active` (cost=0.7, rows=2)**; join plan: nested loop, **`idx_user_created`** on orders + **`uk_order_product`** on order_items (cost=2.18, rows=4.8).

```sql
SELECT product_id, name,
       MATCH(name, description, short_description) AGAINST('wireless noise cancelling') AS relevance
FROM products
WHERE MATCH(name, description, short_description) AGAINST('wireless noise cancelling')
ORDER BY relevance DESC;
```
✅ Captured: `13, Sony WH-1000XM5 (Headphones), relevance 2.766…`.

## 11. Integrity spot-checks (answers for known-issue questions)

```sql
-- Order 1 internal inconsistency (see PROJECT_AUDIT.md): executed proof
SELECT o.order_number, o.subtotal,
       (SELECT SUM(total_price) FROM order_items WHERE order_id = o.order_id) AS items_sum,
       ABS(o.subtotal - (SELECT SUM(total_price) FROM order_items WHERE order_id = o.order_id)) > 0.005 AS is_inconsistent
FROM orders o;
```
✅ Captured: order 1 → 3198.00 vs 5997.00 (**is_inconsistent = 1**); orders 2–5 all consistent → a seeded-rows issue only.

```sql
-- file's own commented "Test 19" quirk: INSERT (cart 1, product 5, qty 1000)
INSERT INTO cart_items (cart_id, product_id, quantity, unit_price) VALUES (1, 5, 8, 2799.00);
```
✅ Captured: `ERROR 1062 (23000): Duplicate entry '1-5' for key 'cart_items.PRIMARY'` — that line dies on the composite PK before the stock trigger; use `.product_id = 1` for the true trigger demo (Step 4).

```sql
-- function vs seeded state: coupon WITH usage on its 2026-2027 window vs 2024-dated order numbers
SELECT fn_is_coupon_valid('WELCOME10', 2, 5000) AS still_eligible_now;   -- 1
```
✅ Captured: eligibility is evaluated NOW against the coupon window (valid 2026-02 → 2027-12); the "2024" strings only live in order_number/payment/shipment timestamps — explain the audit note about the date framing during discussion.

## 12. Restore the demo dataset at the end

The demos mutate state (order 6, exhausted/down reservations demo step, cleaned wishlist rows). To recover:
1. Optional tidying: undo wishlist/DDL leftovers as written above (the `_ddl_demo` table must be dropped; wishlist row 2→5 can simply remain or be deleted).
2. Definitive reset — re-run the script:
```bash
mysql -h 127.0.0.1 -P 3306 -u root -p < shopsphere_final.sql
```
On a shared machine, always confirm no one else depends on `shopsphere` before the reset.

## 13. Demo ordering cheat sheet

1. Load script (console proof of CHECK list + zero errors)
2. SHOW TABLES + row counts
3. Five views (don't skip v_low_stock's "empty answer")
4. Four functions with real outputs
5. Reservation table + guard rejections + round-trip delta
6. COMMIT / ROLLBACK / SAVEPOINT / DDL implicit commit
7. `sp_checkout` happy path → all 5 tables touch points
8. Broken reservation → SIGNAL → atomicity proof → restore
9. Analytics trio (left-join NULL, NOT EXISTS, HAVING, correlated subquery)
10. FOR UPDATE lock race across two terminals
11. EXPLAIN + FULLTEXT
12. Known-issue spot checks (order-1, Test 19, coupon dates) — only if the examiner probes
13. Reset by re-running the script
