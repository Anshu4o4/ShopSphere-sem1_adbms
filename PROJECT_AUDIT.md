# ShopSphere — Project Audit

**Date:** 2026-10-23
**Scope:** Full inspection of `shopsphere/` frontend (React + Vite + Tailwind v4 + React Router 7 + Recharts) and `shopsphere_final.sql` (MySQL 8+). No code was modified. No destructive SQL was executed. Lint/build were run read-only.
**Verdict:** The project is a well-built, design-consistent **frontend-only Phase 1 prototype** with a complete, mostly-correct **MySQL schema script**. There is **no backend, no API integration, and no real database connection anywhere**. All data comes from `src/data/mockData.js` in memory.

---

## 1. Project Inventory

| Area | Exists? | Notes |
|---|---|---|
| Frontend (`shopsphere/`) | Yes | 32 JSX/JS source files, dist pre-built, node_modules installed |
| SQL schema (`shopsphere_final.sql`, 1,555 lines) | Yes | 15 tables, 5 views, 4 functions, 3 procedures, 5 triggers, seed data, 20 test queries |
| **Backend / server directory** | **No** | No Express/Node/PHP/API of any kind |
| Database connection / ORM | **No** | No mysql2/Sequelize/Prisma, no `.env` |
| API layer (fetch/axios) | **No** | `grep` for `fetch(`/`axios`/`XHR` in `src/`: **0 matches** |
| Tests | **No** | No test runner configured |
| Auth | Mock only | `AuthContext.jsx` — any email/password accepted |
| README | Template only | Default Vite README, no project docs |

**Stack versions (package.json):** react 19.2, react-router-dom 7.18, recharts 3.10, tailwindcss 4.3, vite 8.2, oxlint 1.79.

---

## 2. Verification Results (actually run)

| Check | Result |
|---|---|
| `npm run lint` (oxlint) | **0 errors, 21 warnings** (mostly unused vars/imports, two `set-state-in-effect`, one render-purity issue, four fast-refresh warnings) |
| `npm run build` | **Passes**, 302 ms — but bundle is **844.8 kB (232 kB gzip)** with a >500 kB chunk warning; no code splitting anywhere |
| SQL hash claim check | SQL comments claim seed hash = `bcrypt('password123')`. **Verified with bcryptjs in a sandbox: the hash does NOT verify against `password123`, `password`, or `admin`.** Seeded logins will fail once real auth is implemented |

---

## 3. Features: What Actually Works vs. What Is Mock

Legend: **W** = works genuinely (client-side), **M** = mock/static data, **I** = inert UI (button exists, does nothing).

### Customer
| Feature | Status | Reality |
|---|---|---|
| Home page (hero, categories, featured, banners, best/new) | **M** | All from `mockData.js`; images external (Unsplash/pravatar) |
| Product list + filters + sort + search + pagination | **W (client-side over mock data)** | URL params (`?search=`, `?category=`, `?sort=`) respected; pagination is local |
| Product details + gallery + reviews + related | **M** | Reviews are static and inconsistent with schema (see Bug #14) |
| Add to cart / update qty / remove / clear | **W (in-memory only)** | CartContext state; **not persisted, not per-user, resets on refresh** |
| Wishlist toggle | **W (in-memory only)** | Hardcoded seed for `user_id === 2`; not persisted |
| Coupon on cart page | **I** | Input + "UI-only in Phase 1" toast; the discount shown is hardcoded |
| Checkout (address select, payment method select, order placement) | **I** | `handlePlaceOrder` is a `setTimeout` → toast → clear cart. **No order is created anywhere**; the order is gone from the app |
| Order history / order details / timeline | **M** | 7 static orders; hardcoded `user_id === 2`; **no ownership check on any `/orders/:id`** |
| Login / Register | **M** | Any credentials authenticate; admin = email contains "admin"; `localStorage` persistence only |
| Profile (info, addresses, order history, wishlist, settings) | **M/I** | Hardcoded `user_id===2` data; edit/save is mock; delete disabled; toggles not persisted |

### Admin (all **M/I**)
| Page | Status | Reality |
|---|---|---|
| Dashboard (KPIs + Recharts) | **M** | All stats/charts from `dashboardStats`, `salesOverTime`, etc. |
| Products (add/edit/delete modal) | **I** | State-only CRUD in the page itself; **changes are lost on refresh**; no API |
| Categories (add/edit/delete) | **I** | Same pattern |
| Inventory (view + filters) | **M** | Stock update button says "UI-only"; row action unused (`updateStock` never wired) |
| Orders (status dropdown) | **I** | Changes local state only; "View" button is a toast |
| Customers | **M** | Read-only table over 7 mock users |
| Payments | **M** | Read-only table + KPI cards |
| Reports | **M** | Static chart data + hardcoded "insights" |

### Cross-cutting that works
- Routing for all 19 routes resolves correctly (verified by inspecting `App.jsx` + pages); 404 page exists.
- Toast system (ToastProvider) works, though its `animate-in slide-in-from-*` classes are Tailwind-**v3 plugin classes that don't exist in this Tailwind v4 setup** — the enter animation silently does nothing.
- Layouts (Navbar with search/counts/mobile menu, Footer, AdminLayout sidebar) are complete and consistent.

---

## 4. Bugs & Issues Found (with file:line)

**High**
1. **No route guards.** `/admin`, `/orders`, `/profile`, `/checkout` are reachable while logged out; `AdminLayout.jsx` never checks `isAdmin`. Anyone can browse admin pages (they'll show mock data, but any real API later will leak unless guards are added).
2. **No ownership checks on order data.** `Orders.jsx:24`, `Profile.jsx:30-31` hardcode `user_id === 2` instead of using the logged-in user; `OrderDetails.jsx:10` accepts any id. Correct user identity is simply ignored everywhere.
3. **Checkout does not create an order.** `Checkout.jsx:46-53` only toasts and clears the cart. Combined with item #5 billing note: after "Place Order", the Orders page shows the same static mock orders.
4. **Cart/wishlist not tied to the logged-in user.** `CartContext.jsx:7` always seeds `initialCartItems` (user 2's cart); `WishlistContext.jsx:8` hardcodes `user_id === 2`. Logout does not clear either. Every user sees the same cart/wishlist after refresh.
5. **Cart quantity ignores stock.** `CartContext.jsx:19-22` has no cap at `available_quantity`; the SQL trigger design would reject `quantity > available` for the real DB.
6. **Coupon logic contradicts the schema.** Cart auto-applies FLAT300 for subtotal > 1999 (`Cart.jsx:21`); Checkout accepts `WELCOME20/FLAT300/BIGSALE50` (`Checkout.jsx:38-44`) — **none of these codes exist in the SQL seed** (`WELCOME10, FLAT500, FREESHIP, ELECTRO20, BOOKLOVER`). Card payment fee text mentions ₹30 COD fee that is never charged (`Checkout.jsx:153`).

**Medium**
7. **Sample order 1 in SQL is inconsistent** — `shopsphere_final.sql:1273-1274` has subtotal **3,198.00** while its two order_items sum to **5,997.00** (lines 1308-1309). Not caught by any CHECK; will break reconciliation queries/demos.
8. **Mock reviews violate the schema's own constraints.** `mockData.js:214-219`: review 1 links product 1 to `order_item_id` 1002 which is product 8; review 4 links product 8 to item 1003 (product 13); review 6 reuses `order_item_id` 1003 → violates `uk_order_item` UNIQUE. These inserts would fail on the real DB.
9. **Mock user/catalog datasets don't match the SQL seeds** (mock: Rahul/Priya/Sneha, 24 products, 8 categories vs SQL: John/Jane/Bob/Alice, 15 products, 7 categories). "Seamless Phase-4 integration" (comment, `mockData.js:2`) will actually require a mock→DB mapping phase.
10. **`AdminLayout.jsx:88-92` hardcodes "Admin User / admin@shopsphere.com"** in the header regardless of who is logged in.
11. **Payment method hardcoded 'cod'** in `sp_checkout` (SQL line 883) — the chosen method isn't a parameter; `sp_process_payment` must be called to correct it.
12. **No `UNIQUE (product_id, is_primary)` on `product_images`** — multiple primary images allowed, and `v_product_catalog`'s `LEFT JOIN ... is_primary = TRUE` can then duplicate product rows.

**Low / hygiene**
13. `ProductCard.jsx:59` uses `Math.random()` during render for a fallback review count — impure render (lint purity warning), count churns on every re-render.
14. `Cart.jsx:84` uses raw `window.confirm`; `Orders.jsx:62` / `Wishlist.jsx:36` / `Profile.jsx:178` use `window.location.href` instead of `<navigate>` (full page reloads, SPA state loss).
15. `Profile` "Member Since 15 Feb 2024" and phone `9876501234` are hardcoded (`Profile.jsx:105,23`); Save doesn't update AuthContext.
16. `Products.jsx:27-31,63` — two sync `setState`-in-effect warnings; price min/max inputs aren't cross-clamped (min can exceed max).
17. Price filter ceiling hardcoded to ₹100,000 (`Products.jsx:20`) — will silently exclude pricier products with real data (SQL seed has ₹134,900 items).
18. `Orders.jsx:95` — "Payment via Card" hardcoded for all orders.
19. 21 lint warnings: unused vars/imports (`Wishlist.jsx:11`, `Reports.jsx:4`, `ProductDetails.jsx:3`, `Admin Orders.jsx:4`, `Checkout.jsx:5`, `App.jsx:1`, `Inventory.jsx:26`, `CategoryCard.jsx:4`, `AuthContext.jsx:12`) — quick cleanup.
20. Modal (`Modal.jsx`) has no Escape-key close or focus trap; Toast uses non-existent animation utilities (both cosmetic).
21. Bundle 845 kB single chunk; routes aren't lazy-loaded; no error boundary anywhere.

---

## 5. SQL Schema Audit (`shopsphere_final.sql`)

**Strengths (this file is genuinely strong for an ADBMS project):**
- 15 tables in correct dependency order, InnoDB, utf8mb4; every table has PK + appropriate `created_at/updated_at`.
- Rich constraints: 26+ CHECK clauses (e.g., `chk_oi_total_price total_price = unit_price*quantity`), UNIQUEs where they matter, explicit DELETE/UPDATE FK strategies.
- Indexes are sensible: composite `(user_id, created_at DESC)`, `(category_id, is_active)`, FULLTEXT on name/description/short_description.
- `inventory.available_quantity` virtual generated column (indexed) with `chk_reserved_le_quantity` guard.
- 5 cart-reservation triggers that validate stock, reserve on add/update, release on delete, with a session-flag mechanism (`@shop_checkout_active`) to avoid double-counting during checkout — correct and clever.
- `sp_checkout`: transactional with cursor, `FOR UPDATE` locking, address snapshots via JSON, coupon validation, EXIT handler + ROLLBACK + RESIGNAL. `sp_cancel_order` restores stock and refunds paid orders. `sp_process_payment` handles gateway callback simulation.
- 5 views including a strictly `ONLY_FULL_GROUP_BY`-compliant `v_order_summary` and a correct `COUNT(order_id)` in `v_customer_lifetime_value`.
- 20 safe verification queries; destructive/transaction demos are properly commented out. Nothing in the file runs destructive SQL when executed.

**Issues (ordered by importance):**
1. Order 1 subtotal inconsistency (Bug #7 above).
2. Seed bcrypt hash does not match its comment (verified; Bug in "SQL claims" sense — doesn't affect execution, but breaks the demo login story when real auth lands).
3. `sp_checkout` hardcodes payment method `cod` and re-validates via `fn_is_coupon_valid` but does not enforce `user_limit` per-user isolation beyond that function (function does check; OK) — the real gap is only #11.
4. Functions declared `DETERMINISTIC` while they `READS SQL DATA` (safe locally; matters only for statement-based binlog).
5. `product_images` missing unique constraint (see #12).
6. Cancelled COD order leaves `payments.status = 'pending'` (cosmetic in reports).
7. Coupon validity period seeds (2026-2027) vs order seed dates (2024-01) are fine but order seed numbers/subtotals were manually constructed — see #1.

---

## 6. What's Missing (to become a real full-stack app)

- **Backend service** (Node/Express recommended to match stack) with:
  - `GET /products`, `/products/:id`, `/categories`, `/auth/login|register|me|logout`, `/cart` CRUD, `/wishlist` CRUD, `/checkout` (calls `sp_checkout`), `/orders`, `/orders/:id`, admin: `/admin/stats|reports`, `/admin/products` CRUD, `/admin/orders`, `/admin/inventory`, `/admin/payments`
  - Auth middleware (JWT or session) + `isAdmin` guard; ownership checks using `req.user.user_id`
- **DB layer:** mysql2 pool reading env vars from `.env` (never hardcode credentials); map procedures/views: `v_product_catalog`, `v_order_summary`, `v_low_stock`, `v_customer_lifetime_value`, `v_sales_by_category` are ready to back the admin pages almost 1:1
- **Frontend API layer:** an `src/api/` module with fetch wrappers replacing direct `mockData` imports
- Route guards (`<ProtectedRoute>` / `<RequireAdmin>`), error boundary, route-level code splitting
- Fix SQL seed: order 1 subtotal, hash regeneration, `UNIQUE(product_id, is_primary)`

---

## 7. Risk Summary

| Risk | Impact |
|---|---|
| No persistence for cart/wishlist | Usability — data loss on refresh; blocks real checkout flow |
| Mock↔SQL data/code mismatch (users, products, coupon codes, reviews) | Every page breaks silently-of-purpose during integration; review rows violate constraints |
| No auth guards + fake auth (email password accepted) | Blocks demo of "real" security; admin panel open |
| SQL seed defects | Confusing demos/grading: inconsistent order math, failing seed logins |
| 845 kB bundle, no lazy routes | Slower first load; minor for a project, easy fix later |
| 21 lint warnings & impure render | Low; cheap cleanup |

---

## 8. Prioritized Implementation Plan

**P0 — correctness of what exists (no backend needed yet)**
1. Wire `user?.user_id` instead of hardcoded `2` in `Orders.jsx`, `Profile.jsx` (mock user map keyed by id).
2. Clamp cart quantity to `available_quantity` in `CartContext`.
3. Make `handlePlaceOrder` build a real order object from cart contents and append it to an in-memory/shared orders store (even mock), so the order appears in Orders and OrderDetails.
4. Align coupon codes/behavior in Cart/Checkout with `mockData.coupons` (single source), remove hardcoded discount at `Cart.jsx:21`.
5. Fix mock `reviews` rows to satisfy `uk_order_item` + product match; note SQL seed order-1 fix as a one-line SQL correction (requires your approval before editing the .sql).

**P1 — guards & cleanup**
6. `RequireAuth`/`RequireAdmin` wrapper routes; AdminLayout header shows logged-in user.
7. Persist cart + wishlist to `localStorage` per user; clear on logout.
8. Lint cleanup (21 warnings), remove `Math.random()` fallback, replace `window.location.href` with `navigate`.

**P2 — smallest real backend (Phase 2)**
9. Express + mysql2 pool + `.env`; implement `auth` + `GET /products` + cat CRUD first, backed by `v_product_catalog`.
10. Then `POST /checkout` → `CALL sp_checkout(...)`; orders pages read `v_order_summary`.

**P3 — polish**
11. Lazy routes + code splitting for Recharts/admin; error boundary; real payment stub behind `sp_process_payment`; image uploads.

---

## 9. Recommended Next Smallest Step

**Step 1 (P0.1): replace the hardcoded `user_id === 2` filters in `customer/Orders.jsx:24` and `customer/Profile.jsx:30-31` with the logged-in user from `AuthContext`** — a ~10-line change, zero design/layout impact, immediately makes profile/orders behave correctly for any mock user (including admin login), and it is the exact seam the future API will replace.

Awaiting your approval. I have made no changes to any project file other than creating this audit.
