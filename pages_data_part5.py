import os
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def build_page_31_acid_wal(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "5.1.1 ACID Formalism, Redo/Undo Logs & DDL Implicit Commit")
    add_body(doc, "The ACID paradigm provides mathematical guarantees for multi-operation database state transitions under high concurrency and hardware faults:")

    headers = ["ACID Property", "Theoretical Invariant", "Engineered MySQL / InnoDB Implementation Mechanism"]
    data = [
        ["Atomicity", "All modifications persist, or all are rolled back.", "InnoDB Undo Log (`ib_undo` tablespaces) tracks reverse operations."],
        ["Consistency", "Transitions move database from one valid state to another.", "Schema declarative CHECKs, Foreign Keys, Triggers, and Invariants."],
        ["Isolation", "Concurrent transactions execute without cross-interference.", "Multi-Version Concurrency Control (MVCC) and Record / Gap Locks."],
        ["Durability", "Committed state survives crashes and power outages.", "Write-Ahead Logging (WAL) via InnoDB Redo Log (`ib_logfile0`)."]
    ]
    add_table_data(doc, headers, data, [1.1, 2.3, 3.1])

    add_body(doc, "A critical pitfall in MySQL transaction programming is the implicit commit behavior triggered by Data Definition Language (DDL) statements. Executing any DDL statement (`CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`, `CREATE INDEX`) causes MySQL to immediately and irrevocably issue an internal `COMMIT` on the active transaction block before executing the DDL. Developers who interleave DDL operations within transactional business logic unintentionally destroy rollback capabilities.", bold_prefix="Warning on DDL Implicit Commit: ")

    ddl_warn_sql = """-- Pitfall Demonstration: DDL Destroys Rollback Capabilities
START TRANSACTION;
UPDATE inventory SET quantity_on_hand = quantity_on_hand - 10 WHERE product_id = 1;

-- EXECUTING DDL CAUSES IMMEDIATE IMPLICIT COMMIT!
CREATE INDEX idx_temp ON orders(status); 

-- Attempting ROLLBACK will now fail to undo the inventory update!
ROLLBACK; -- NO-OP: The UPDATE was already committed by the CREATE INDEX!"""
    add_code(doc, ddl_warn_sql)

    add_body(doc, "In ShopSphere, all administrative DDL migrations are strictly segregated from transactional stored procedures to guarantee that runtime business operations retain pure rollback capability.", bold_prefix="Architectural Guardrail: ")
    doc.add_page_break()


def build_page_32_triggers(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]

    add_h2(doc, "5.2 Integrity Constraints & Real-Time Stock Reservation Triggers")
    add_body(doc, "While declarative CHECK and FOREIGN KEY constraints ensure static boundary integrity, procedural triggers enforce dynamic domain invariants. ShopSphere implements an automated trigger-based stock reservation engine:")

    add_body(doc, "Trigger 1: `trg_cart_items_insert_reserve` — Executes BEFORE INSERT on `cart_items`. Verifies available stock; increments `inventory.reserved_quantity`. If quantity exceeds unreserved stock, aborts with `SQLSTATE '45000'`:", bold_prefix="• ")
    trg1_sql = """DELIMITER $$
CREATE TRIGGER trg_cart_items_insert_reserve
BEFORE INSERT ON cart_items
FOR EACH ROW
BEGIN
    DECLARE v_available INT;
    
    -- Query available unreserved stock with exclusive lock
    SELECT (quantity_on_hand - reserved_quantity) INTO v_available
    FROM inventory WHERE product_id = NEW.product_id FOR UPDATE;
    
    IF v_available IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: Product inventory record does not exist';
    ELSEIF NEW.quantity > v_available THEN
        SIGNAL SQLSTATE '45000' 
            SET MESSAGE_TEXT = 'Insufficient stock: Requested quantity exceeds available unreserved stock';
    ELSE
        -- Atomically reserve physical stock
        UPDATE inventory 
        SET reserved_quantity = reserved_quantity + NEW.quantity
        WHERE product_id = NEW.product_id;
    END IF;
END$$
DELIMITER ;"""
    add_code(doc, trg1_sql)

    add_body(doc, "Trigger 2: `trg_cart_items_delete_release` — Executes AFTER DELETE on `cart_items`. Immediately releases reserved stock back into available inventory when an item is removed from the cart:", bold_prefix="• ")
    trg2_sql = """DELIMITER $$
CREATE TRIGGER trg_cart_items_delete_release
AFTER DELETE ON cart_items
FOR EACH ROW
BEGIN
    UPDATE inventory
    SET reserved_quantity = GREATEST(0, reserved_quantity - OLD.quantity)
    WHERE product_id = OLD.product_id;
END$$
DELIMITER ;"""
    add_code(doc, trg2_sql)
    doc.add_page_break()


def build_page_33_reservation_state_machine(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]
    add_code = helpers["add_code"]

    add_h2(doc, "5.2.1 Stock Reservation State Machine & Empirical Verification")
    add_body(doc, "Figure 5.1 illustrates the four-stage lifecycle of warehouse stock within ShopSphere, from initial customer cart placement through atomic checkout and settlement:")

    tx_img = "/Users/anshuyadav/Documents/adbms_project/screenshots/transaction_workflow.png"
    add_figure(doc, tx_img, "Figure 5.1: ShopSphere ACID Checkout & Stock Reservation State Machine", width_in=6.0)

    add_body(doc, "Below is the console test verifying that the trigger actively blocks overselling when an excessive cart quantity is submitted:", bold_prefix="Empirical Trigger Overselling Test: ")
    test_trg_sql = """-- Attempting to add 999 units of Product 1 (where available stock is 45)
INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (1, 1, 999);
-- Console Output Captured on MySQL 9.7.1:
-- ERROR 1644 (45000): Insufficient stock: Requested quantity exceeds available unreserved stock
-- VERIFIED: Mutation rejected; inventory.reserved_quantity remains unaltered!"""
    add_code(doc, test_trg_sql)

    add_body(doc, "This trigger architecture ensures that physical overselling is mathematically impossible at the database engine level, regardless of how many distributed client applications interact with the platform.", bold_prefix="Architectural Guarantee: ")
    doc.add_page_break()


def build_page_34_concurrency_locking(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "5.3 Concurrency Issues, Isolation Levels & Pessimistic Row Locking")
    add_body(doc, "When multiple transactions execute simultaneously, relational database systems must prevent concurrency anomalies. The ANSI/ISO SQL standard defines four isolation levels:")

    headers = ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read", "InnoDB Default Behavior"]
    data = [
        ["Read Uncommitted", "Vulnerable", "Vulnerable", "Vulnerable", "Permits reading uncommitted dirty pages."],
        ["Read Committed", "Prevented", "Vulnerable", "Vulnerable", "Consistent read views recreated per query statement."],
        ["Repeatable Read", "Prevented", "Prevented", "Prevented (MVCC + Next-Key)", "MySQL InnoDB default; locks snapshot at transaction start."],
        ["Serializable", "Prevented", "Prevented", "Prevented", "Implicitly converts all plain SELECTs to SELECT ... FOR SHARE."]
    ]
    add_table_data(doc, headers, data, [1.5, 1.1, 1.3, 1.3, 1.3])

    add_h2(doc, "Pessimistic Row-Level Locking (`SELECT ... FOR UPDATE`)")
    add_body(doc, "In flash-sale scenarios where hundreds of customers attempt to purchase the final inventory unit, plain `Repeatable Read` can lead to write skew if transactions read concurrently and attempt updates based on stale reads. ShopSphere resolves this by acquiring exclusive (`X`) pessimistic locks via `SELECT ... FOR UPDATE`:")

    lock_demo_sql = """-- Terminal A (Session 1): Customer attempting purchase
START TRANSACTION;
SELECT product_id, quantity_on_hand, reserved_quantity 
FROM inventory WHERE product_id = 4 FOR UPDATE;
-- Exclusive X lock granted on Product 4's index record!

-- Terminal B (Session 2): Concurrent customer attempting purchase
START TRANSACTION;
SELECT product_id, quantity_on_hand, reserved_quantity 
FROM inventory WHERE product_id = 4 FOR UPDATE;
-- BLOCKED! Terminal B enters lock-wait queue until Terminal A commits or rolls back!"""
    add_code(doc, lock_demo_sql)

    add_body(doc, "InnoDB's deadlock detector continuously monitors wait-for graphs. If a circular lock dependency is detected, InnoDB automatically elects the transaction with the fewest modified undo log records as the deadlock victim, aborting it with `ERROR 1213 (40001)` to permit the other to complete.", bold_prefix="Deadlock Resolution: ")
    doc.add_page_break()


def build_page_35_ui_storefront_part1(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h1(doc, "6. Phase V Application Implementation & User Interface")
    add_h2(doc, "6.1 Customer Storefront Interface Walkthrough (Part 1)")
    add_body(doc, "The ShopSphere presentation tier was developed as a modern, high-performance Single Page Application (SPA) using React 19, Tailwind CSS v4, and Lucide Icons. The application was compiled and executed live via Vite (`npm run preview`), capturing high-resolution interface views:")

    f1 = "/Users/anshuyadav/Documents/adbms_project/screenshots/01_customer_home.png"
    add_figure(doc, f1, "Figure 6.1: ShopSphere Customer Homepage (Hero Banner, Categories & Featured Products)", width_in=5.6)

    f2 = "/Users/anshuyadav/Documents/adbms_project/screenshots/02_customer_products.png"
    add_figure(doc, f2, "Figure 6.2: ShopSphere Product Catalog & Filtering (Price Sliders, Category Badges & Sorting)", width_in=5.6)
    doc.add_page_break()


def build_page_36_ui_storefront_part2(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h2(doc, "6.1 Customer Storefront Interface Walkthrough (Part 2)")
    add_body(doc, "Product exploration, real-time inventory inspection, and shopping cart stock reservations:")

    f3 = "/Users/anshuyadav/Documents/adbms_project/screenshots/03_customer_product_details.png"
    add_figure(doc, f3, "Figure 6.3: Product Detail View (High-Res Gallery, SKU, Stock Status & Verified Reviews)", width_in=5.6)

    f4 = "/Users/anshuyadav/Documents/adbms_project/screenshots/04_customer_cart.png"
    add_figure(doc, f4, "Figure 6.4: Interactive Shopping Cart (Dynamic Quantity Modifiers & Stock Reservation)", width_in=5.6)
    doc.add_page_break()


def build_page_37_ui_storefront_part3(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h2(doc, "6.1 Customer Storefront Interface Walkthrough (Part 3)")
    add_body(doc, "Multi-step checkout fulfillment, coupon redemption, and chronological order lifecycle tracking:")

    f5 = "/Users/anshuyadav/Documents/adbms_project/screenshots/05_customer_checkout.png"
    add_figure(doc, f5, "Figure 6.5: Checkout Portal (Address Selection, Coupon Validation & Order Summary)", width_in=5.6)

    f6 = "/Users/anshuyadav/Documents/adbms_project/screenshots/07_customer_order_details.png"
    add_figure(doc, f6, "Figure 6.6: Order Tracking & Audit View (Chronological Timeline, Carrier Tracking & Item Snapshots)", width_in=5.6)
    doc.add_page_break()


def build_page_38_ui_admin_part1(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h2(doc, "6.2 Admin Control Center & Analytics Dashboard (Part 1)")
    add_body(doc, "Privileged administrators access a dedicated `/admin` control suite featuring real-time business telemetry and CRUD interfaces:")

    f7 = "/Users/anshuyadav/Documents/adbms_project/screenshots/12_admin_dashboard.png"
    add_figure(doc, f7, "Figure 6.7: Admin Telemetry Dashboard (Revenue Trends, Order Volumes & Category Distribution)", width_in=5.6)

    f8 = "/Users/anshuyadav/Documents/adbms_project/screenshots/13_admin_products.png"
    add_figure(doc, f8, "Figure 6.8: Admin Product Catalog Management (SKU Lookup, Pricing Controls & Activation)", width_in=5.6)
    doc.add_page_break()


def build_page_39_ui_admin_part2(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h2(doc, "6.2 Admin Control Center & Analytics Dashboard (Part 2)")
    add_body(doc, "Operational management panels for real-time inventory replenishment and order pipeline state progression:")

    f9 = "/Users/anshuyadav/Documents/adbms_project/screenshots/15_admin_inventory.png"
    add_figure(doc, f9, "Figure 6.9: Admin Inventory Replenishment Panel (Stock-on-Hand, Reserved Stock & Alerts)", width_in=5.6)

    f10 = "/Users/anshuyadav/Documents/adbms_project/screenshots/16_admin_orders.png"
    add_figure(doc, f10, "Figure 6.10: Admin Order Fulfillment Pipeline (Lifecycle Status Transitions & Courier Dispatch)", width_in=5.6)
    doc.add_page_break()


def build_page_40_ui_admin_part3(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h2(doc, "6.2 Admin Control Center & Analytics Dashboard (Part 3)")
    add_body(doc, "Administrative payment gateway reconciliation logs and executive business intelligence reports:")

    f11 = "/Users/anshuyadav/Documents/adbms_project/screenshots/18_admin_payments.png"
    add_figure(doc, f11, "Figure 6.11: Admin Payment Audit Console (Gateway References, Payment Methods & Settlement)", width_in=5.6)

    f12 = "/Users/anshuyadav/Documents/adbms_project/screenshots/19_admin_reports.png"
    add_figure(doc, f12, "Figure 6.12: Admin Business Intelligence & Reports (Category Performance & Financial Audits)", width_in=5.6)
    doc.add_page_break()


def build_page_41_state_sync(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "6.3 State Synchronization & Target REST API Architecture")
    add_body(doc, "To integrate the React frontend with the MySQL relational database in production, ShopSphere specifies a RESTful API service tier mapping client actions to database procedures:")

    headers = ["Frontend View / User Action", "Target REST API Endpoint", "HTTP", "Underlying Database Execution"]
    data = [
        ["Catalog Browsing & Search", "/api/v1/products", "GET", "SELECT * FROM v_product_catalog WHERE ..."],
        ["Add Item to Shopping Cart", "/api/v1/cart/items", "POST", "INSERT INTO cart_items (...) [Triggers Reservation]"],
        ["Update Cart Line Quantity", "/api/v1/cart/items/:id", "PUT", "UPDATE cart_items SET quantity = ? [Triggers Reservation Delta]"],
        ["Remove Item from Cart", "/api/v1/cart/items/:id", "DELETE", "DELETE FROM cart_items WHERE ... [Triggers Stock Release]"],
        ["Customer Checkout Submission", "/api/v1/orders/checkout", "POST", "CALL sp_checkout(user_id, cart_id, ...) [Atomic TX]"],
        ["Customer Order Cancellation", "/api/v1/orders/:id/cancel", "POST", "CALL sp_cancel_order(order_id, user_id) [Stock Reversion]"],
        ["Payment Gateway Callback", "/api/v1/payments/callback", "POST", "CALL sp_process_payment(order_id, method, ref) [Settlement]"],
        ["Admin Order Status Progression", "/api/v1/admin/orders/:id/status", "PATCH", "UPDATE orders SET status = ? WHERE order_id = ?"],
        ["Warehouse Stock Replenishment", "/api/v1/admin/inventory/replenish", "POST", "UPDATE inventory SET quantity_on_hand += ? WHERE ..."]
    ]
    add_table_data(doc, headers, data, [1.6, 1.6, 0.6, 2.7])

    add_body(doc, "By routing all state modifications through parameterized API controllers into database stored procedures and triggers, ShopSphere guarantees that business rules and concurrency boundaries remain invariant, regardless of client platform (web, mobile iOS, or Android).", bold_prefix="Architectural Benefit: ")
    doc.add_page_break()


def build_page_42_conclusion(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]

    add_h1(doc, "7. Conclusion")
    add_body(doc, "The ShopSphere project successfully demonstrates the end-to-end design, implementation, physical optimization, and empirical verification of an enterprise relational database management system tailored for high-concurrency electronic commerce. By fulfilling all curricular requirements of Advanced Database Management Systems (26MCD1L211), the project bridges the divide between formal relational database theory and modern full-stack web software engineering.")

    add_h2(doc, "Key Deliverables & Verified Outcomes")
    add_body(doc, "Successfully designed and created 15 relations in BCNF, enforcing 21 foreign keys with precisely calibrated referential integrity actions (`RESTRICT`, `CASCADE`, `SET NULL`), declarative `CHECK` constraints, and virtual generated columns.", bold_prefix="• Full Relational Normalization: ")

    add_body(doc, "Solved the classical e-commerce inventory overselling problem by embedding real-time stock reservation triggers directly into the relational engine, coupling cart line items with warehouse stock allocations without relying on fragile application-level checks.", bold_prefix="• Trigger-Driven Stock Reservation Engine: ")

    add_body(doc, "Guaranteed full ACID guarantees across multi-table operations through stored procedures (`sp_checkout`, `sp_cancel_order`, `sp_process_payment`) incorporating explicit transaction boundaries and rollback handlers.", bold_prefix="• Production ACID Stored Logic: ")

    add_body(doc, "Architected 5 analytical SQL views delivering instant telemetry for customer lifetime value, low-stock reorder warnings, order summaries, and category performance rollups.", bold_prefix="• Business Intelligence Views: ")

    add_body(doc, "Constructed a comprehensive React 19 Single Page Application featuring complete customer shopping workflows and an administrative intelligence dashboard with Recharts visual charts.", bold_prefix="• Modern Reactive Presentation Tier: ")

    add_h2(doc, "Technical Limitations & Future Roadmap")
    add_body(doc, "1. Implementation of the Node.js/Express REST backend to transition the React SPA from browser-local mock data to live MySQL database pooling via `mysql2`.", bold_prefix="• Planned Next Phase: ")
    add_body(doc, "2. Integration of a distributed Redis cache for high-frequency product catalog reads and active shopping cart session storage, reducing load on the relational storage engine.", bold_prefix="• Caching Layer: ")
    add_body(doc, "3. Implementation of Apache Kafka event streaming to asynchronously decouple payment gateway confirmations from downstream warehouse fulfillment and courier dispatch microservices.", bold_prefix="• Event Streaming Architecture: ")
    doc.add_page_break()
