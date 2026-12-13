# ShopSphere — ADBMS Project

ShopSphere is an e-commerce project built for the Advanced Database Management Systems (ADBMS) course. It has two components:

1. **`shopsphere/`** — A React 19 (Vite) single-page storefront + admin dashboard. Today it runs **entirely on mock data in the browser** (`src/data/mockData.js`); no database connection is used by the frontend yet.
2. **`shopsphere_final.sql`** — A 1,555-line MySQL schema + seed + query-catalog script containing 15 tables, 5 views, 4 stored functions, 3 stored procedures, and 5 triggers. This is the database layer of the project and has been **executed successfully (0 errors) on MySQL 9.7.1** during verification.

Read the companion documents before the demo/viva:

| Document | What it contains |
|---|---|
| `PROJECT_REPORT.md` | Full academic report: design, ER model, normalization, verification results |
| `DATABASE_DEMO_GUIDE.md` | Step-by-step live demo script with verified, copy-pastable SQL |
| `ADBMS_VIVA.md` | 30+ viva/oral-exam Q&A anchored to this exact project |
| `PROJECT_AUDIT.md` | Technical audit: verified bugs/limitations in both frontend and SQL |
| `shopsphere/README.md` | Default Vite template README (not customized) |

---

## Documented implementation status

Be precise about what is real — this is what the viva will probe.

| Component | Status |
|---|---|
| MySQL schema script (DDL, seed, views, functions, procedures, triggers) | **Implemented & executed** — 0 errors on MySQL 9.7.1 |
| Transaction demos (COMMIT, ROLLBACK, SAVEPOINT, FOR UPDATE locking) | **Executed & verified** during audit |
| React frontend (customer storefront + admin dashboard) | **Implemented** — `npm run build` passes; runs on mock data |
| Frontend ↔ database integration (REST backend / API client) | **Not implemented** — planned phase |
| Node.js/Express backend (`backend/` folder) | **Not implemented** — planned phase |
| Dedicated `database/phase3/` and `database/phase4/` script folders | **Not created** — content lives inside `shopsphere_final.sql` |
| Automated test report (`TESTING_REPORT.md`) | **Not created** — verification results recorded in the report/docs |

## Prerequisites

- **Node.js** ≥ 18 (frontend) — `node -v`
- **npm** ≥ 9
- **MySQL** 8.0+ or 9.x running locally (default `127.0.0.1:3306`; change `-P` if your server uses another port)
- The `mysql` CLI client in your `PATH`

> On this development machine there are **two** local MySQL installations: an official installer copy under `/usr/local/mysql` and a Homebrew copy under `/opt/homebrew/opt/mysql` (which has been observed running on port `3307`). Pick whichever server you normally use; adjust the `-P`/`--socket` flags accordingly. The verification runs in the project docs used an isolated, disposable server — **do not** run demos against someone else's live database.

## Quick start

### 1. Load the database (destroys/recreates the `shopsphere` database)

`shopsphere_final.sql` starts with `DROP DATABASE IF EXISTS shopsphere;` — running it wipes and re-creates the database and re-seeds it. That is intended behavior for a class project, but never point it at a database you care about.

```bash
mysql -h 127.0.0.1 -P 3306 -u root -p < shopsphere_final.sql
```

Cursor evidence of a good load: the script prints the CHECK-constraint definitions, a generated-column notification, then live results of ~20 verification queries. If it ends silently after those tables print, it loaded cleanly (exit code 0).

### 2. Run the React app (frontend only, mock data)

```bash
cd shopsphere
npm install      # first time
npm run dev      # http://localhost:5173
```

Optional clean checks:

```bash
cd shopsphere
npm run lint     # oxlint: 0 errors, 21 warnings (unused vars/imports — see PROJECT_AUDIT.md)
npm run build    # passes: ~845 kB bundle (232 kB gzip)
```

### 3. Demo the database

Follow `DATABASE_DEMO_GUIDE.md` in order. It contains every query with the **actual captured output** from a verified run, plus what to restore if you mutate data during the demo.

## Mock vs. database — know the seam

The frontend's demo login (`user 2 / customer`, role `admin` for user 1, passwords `password123`) matches **`mockData.js` in the browser, not the SQL seed**:

- Mock users (`rahul.sharma@gmail.com`, …) do **not** exist in the SQL seed (`john.doe@example.com`, …).
- Mock coupon codes (`WELCOME20`, `FLAT300`, `BIGSALE50`) do **not** exist in the SQL seed (`WELCOME10`, `FLAT500`, `FREESHIP`, `ELECTRO20`, `BOOKLOVER`).
- The SQL seed's bcrypt hash was executed-verified **not** to match `password123`.

None of this blocks the demo — just never mix the two layers without saying so. Full list in `PROJECT_AUDIT.md`.

## Directory guide

```
adbms_project/
├── shopsphere/                  ← React frontend (mock-data demo)
│   ├── src/
│   │   ├── App.jsx              ← Router: storefront (customer) + /admin section
│   │   ├── main.jsx             ← Providers: AuthContext, CartContext, WishlistContext
│   │   ├── context/
│   │   │   ├── AuthContext.jsx  ← Mock login/session, role-based access
│   │   │   ├── CartContext.jsx  ← Session cart (in-memory; not persisted, not per-user)
│   │   │   └── WishlistContext.jsx
│   │   ├── data/mockData.js     ← ONLY current data source for the UI
│   │   ├── pages/customer/      ← Home, Products, ProductDetails, Cart, Wishlist,
│   │   │                      Checkout, Orders, Profile, Login
│   │   ├── pages/admin/         ← Dashboard, Orders, Products/Inventory, Customers,
│   │   │                      Coupons, Reports (no route guards yet — see audit)
│   │   └── components/          ← shared UI (Navbar, layout, etc.)
│   ├── dist/                    ← production build artifacts (verified pass)
│   └── package.json             ← React 19, Vite 8, Tailwind v4, react-router-dom 7,
│                                Recharts 3, oxlint
├── shopsphere_final.sql         ← FULL database layer (DDL + seed + views + procs +
│                                triggers + ~20 embedded verification queries)
├── PROJECT_AUDIT.md             ← audit findings (both verified bugs & watch-list)
├── README.md                    ← this file
├── PROJECT_REPORT.md            ← academic report w/ ER diagram & data dictionary
├── DATABASE_DEMO_GUIDE.md       ← live-demo script w/ captured outputs
└── ADBMS_VIVA.md                ← 30+ viva Q&A
```

## Known issues snapshot (details in PROJECT_AUDIT.md)

- **Data-integrity bug in the seed:** Order 1's `subtotal` is 3198.00 while its `order_items` sum to 5997.00. The application procedures minus this inconsistency were verified to produce internally consistent totals on all other seeded orders and on a new order created via `sp_checkout`.
- **`product_images`** lacks `UNIQUE(product_id, is_primary)`; duplicate primary images are possible.
- Data-dependent stored functions are declared `DETERMINISTIC`; harmless in this build, flagged for review.
- `sp_checkout` hardcodes payment method `cod`; per the audit, `sp_cancel_order` does not update the payments row of cancelled COD orders (they stay `pending`) — seed order 5, which is `refunded`, was inserted directly by the seed, not by the procedure.
- Frontend bugs (user 2 hardcoding, no route guards, checkout doesn't create orders, cart quantity unclamped, coupon-code mismatches) — itemized in the audit with file:line.
- Seed nuance: `orders.created_at` is omitted by the seed INSERTs, so orders get the script-execution timestamp; the "2024-01" dates exist only inside `order_number`/snapshots. This explains `days_since_last_order = 0` in `v_customer_lifetime_value` — cover it if asked.

## Next planned phases (not started)

1. `backend/` — Node.js + Express REST API against this MySQL schema (auth/products/cart/orders/payments/admin).
2. Frontend integration — replace `mockData.js` with an API client; wire contexts.
3. Route guards + persisted per-user cart on the frontend.
4. Corrected/migration SQL for the seed bugs above (as a separate file; the original script stays untouched).
5. `TESTING_REPORT.md` capturing regression checks end-to-end.
