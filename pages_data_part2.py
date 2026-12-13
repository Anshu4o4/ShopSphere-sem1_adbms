import os
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def build_page_4_intro(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]

    add_h1(doc, "1. Introduction")
    add_body(doc, "The rapid proliferation of digital commerce platforms has fundamentally transformed enterprise data engineering requirements. Modern e-commerce platforms do not merely store tabular records; they orchestrate high-frequency, business-critical state transitions across distributed supply chains, real-time inventory warehouses, financial payment gateways, and customer loyalty programs. When thousands of concurrent consumers attempt to inspect, reserve, and purchase rapidly depleting merchandise, traditional naive database models collapse under concurrency anomalies, producing negative inventory balances, orphaned order records, and catastrophic fiscal discrepancies.")

    add_body(doc, "ShopSphere represents a comprehensive, enterprise-grade e-commerce database management system designed and implemented to demonstrate state-of-the-art relational engineering principles. The core premise of ShopSphere is to anchor business rules, integrity constraints, and transactional consistency within the database engine itself rather than relying solely on fragile application-level validation. By leveraging advanced MySQL features—including virtual generated columns, stored procedures with atomic transaction blocks, deterministic stored functions, row-level locking mechanisms, and automated triggers—ShopSphere enforces unbreakable domain invariants at the storage tier.")

    add_h2(doc, "1.1 Project Objectives")
    add_body(doc, "The development of ShopSphere is guided by eight rigorous engineering objectives, structured to span conceptual modeling, physical database tuning, and distributed application presentation:")

    add_body(doc, "Design and implement a fully normalized (BCNF compliant), constraint-rich relational data model comprising 15 specialized tables capable of modeling users, authentication hierarchies, multi-tier product categories, inventory allocations, shopping carts, immutable financial orders, carrier logistics, coupons, and verified-purchase customer reviews.", bold_prefix="1. Relational Modeling & Enterprise Normalization: ")

    add_body(doc, "Eliminate inventory drift and race conditions by architecting an automated trigger-based stock reservation mechanism (`trg_cart_items_insert_reserve`, `trg_cart_items_update_reserve`, `trg_cart_items_delete_release`) that physically locks warehouse stock the exact millisecond an item enters a customer's cart, automatically releasing it upon removal or cart expiration.", bold_prefix="2. Trigger-Driven Dynamic Stock Reservation: ")

    add_body(doc, "Guarantee complete transactional atomicity, consistency, isolation, and durability (ACID) by implementing production stored procedures (`sp_checkout`, `sp_cancel_order`, `sp_process_payment`) utilizing explicit transaction boundaries (`START TRANSACTION`, `COMMIT`, `ROLLBACK`), `DECLARE ... HANDLER FOR SQLEXCEPTION`, and `SAVEPOINT` partial recovery.", bold_prefix="3. Atomic Workflow Encapsulation: ")

    add_body(doc, "Enforce bulletproof data integrity across all data vectors using declarative primary keys, 21 foreign keys with precisely tuned referential actions (`RESTRICT`, `CASCADE`, `SET NULL`), declarative `CHECK` constraints on financial amounts and rating domains, and virtual generated columns (`available_stock = quantity_on_hand - reserved_quantity`).", bold_prefix="4. Multi-Layered Data Integrity: ")

    add_body(doc, "Deliver high-value business intelligence through 5 optimized SQL views (`v_product_catalog`, `v_order_summary`, `v_low_stock`, `v_customer_lifetime_value`, `v_sales_by_category`) that aggregate complex multi-table joins, window metrics, and financial summaries without imposing execution overhead on operational write transactions.", bold_prefix="5. Advanced Analytical Views & Reporting: ")

    add_body(doc, "Demonstrate concurrency control, isolation levels (Read Committed vs. Repeatable Read), and pessimistic row-level locking (`SELECT ... FOR UPDATE`) to prevent dirty reads, non-repeatable reads, phantom reads, and lost updates during simultaneous customer checkouts.", bold_prefix="6. Concurrency Control & Isolation Verification: ")

    add_body(doc, "Construct a complete, modern single-page application (SPA) using React 19, Tailwind CSS v4, and Recharts that implements both a customer storefront and an administrative intelligence dashboard, demonstrating the domain model from the user interface tier.", bold_prefix="7. Modern Responsive Presentation Tier: ")

    add_body(doc, "Empirically verify every single schema construct, stored procedure, trigger, view, and transaction block on MySQL 9.7.1, establishing an audit trail of executed verification queries with zero syntax or runtime errors.", bold_prefix="8. Empirical Verification & Auditing: ")
    doc.add_page_break()


def build_page_5_desc(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "1.2 Project Description & Domain Architecture")
    add_body(doc, "ShopSphere models the end-to-end commercial operations of an omnichannel retail enterprise. The domain is divided into eight cohesive, decoupled functional subsystems, each engineered to fulfill specific business requirements while upholding strict relational boundaries:")

    add_body(doc, "Provides identity management, encrypted credential storage (bcrypt hashes), and role-based access control (RBAC) separating standard `customer` consumers from privileged `admin` staff. Accommodates multiple shipping and billing addresses per user, enforcing default address indicators.", bold_prefix="• User Authentication & Profile Subsystem: ")

    add_body(doc, "Features a recursive, self-referential taxonomy supporting infinite nested product categories (e.g., Electronics &rarr; Audio &rarr; Headphones). Products maintain distinct stock-keeping units (SKUs), descriptive metadata, retail prices, wholesale cost prices, and activation flags. Rich media galleries are supported via a separate `product_images` entity.", bold_prefix="• Hierarchical Product Catalog: ")

    add_body(doc, "Decouples physical warehouse inventory from product catalog metadata through a 1:1 relation. Implements a two-phase stock allocation model: `quantity_on_hand` tracks physical warehouse items, `reserved_quantity` tracks items currently placed in customer carts, and `available_stock` is computed instantaneously via a MySQL virtual generated column.", bold_prefix="• Real-Time Inventory & Reservation Engine: ")

    add_body(doc, "Manages active customer sessions. Cart line items physically reserve warehouse inventory through database triggers upon insertion. If a consumer attempts to add quantity exceeding unreserved stock, the trigger triggers a `SQLSTATE '45000'` signal, cleanly aborting the mutation.", bold_prefix="• Dynamic Shopping Cart & Reservation Linkage: ")

    add_body(doc, "Orchestrates the conversion of transient cart items into permanent legal orders via the `sp_checkout` stored procedure. Crucially, each order line item captures an immutable price, SKU, and product name snapshot, insulating historic financial records from future catalog alterations.", bold_prefix="• Atomic Checkout & Order Fulfillment: ")

    add_body(doc, "Implements a strict 1:0..1 relation with orders, preventing double-billing anomalies while logging payment methods, transaction references, and settlement timestamps. Courier dispatch, live tracking numbers, and delivery date estimates are tracked via a dedicated `shipments` relation.", bold_prefix="• Payment Settlement & Carrier Logistics: ")

    add_body(doc, "Enforces strict verified-purchase rules by tying reviews to unique `order_item_id` foreign keys, preventing fraudulent reviews. A comprehensive coupon management engine evaluates percentage and fixed discounts against date ranges, minimum spends, and usage thresholds.", bold_prefix="• Verified Reviews & Promotional Engine: ")

    add_h2(doc, "Enterprise Technology Stack")
    headers = ["Layer / Component", "Technology Selected", "Technical Role & Operational Justification"]
    data = [
        ["Relational Database Tier", "MySQL 8.0+ / 9.7.1", "ACID transactional storage, InnoDB engine, triggers, views, procedures"],
        ["Database Driver / Client", "mysql2 (Target Backend)", "High-performance connection pooling, prepared statements, binary protocol"],
        ["Frontend UI Framework", "React 19 (Vite 8)", "Component-driven presentation tier, virtual DOM diffing, modern hooks"],
        ["Client State Engine", "React Context API", "Decoupled state management for AuthContext, CartContext, WishlistContext"],
        ["CSS & Design System", "Tailwind CSS v4", "Utility-first responsive layout, modern tokens, zero-runtime overhead"],
        ["Data Visualization", "Recharts 3", "Interactive SVG telemetry charts for sales trends, category distribution"],
        ["Verification Environment", "macOS ARM64 / Homebrew", "Isolated testing environment executing automated SQL test suites"]
    ]
    add_table_data(doc, headers, data, [1.8, 1.8, 2.9])
    doc.add_page_break()


def build_page_6_arch_diagram(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h2(doc, "1.2.1 High-Level Component Interactions & Architecture")
    add_body(doc, "The ShopSphere system architecture follows an enterprise 3-tier decoupling pattern designed to ensure operational isolation, horizontal scalability, and clear separation of concerns. Figure 1.1 illustrates the structural layout of the implemented presentation tier, the planned REST service tier, and the fully verified relational database tier.")

    arch_img = "/Users/anshuyadav/Documents/adbms_project/screenshots/system_architecture.png"
    add_figure(doc, arch_img, "Figure 1.1: ShopSphere E-Commerce System Architecture (3-Tier Decoupled Model)", width_in=6.0)

    add_body(doc, "The system architecture embodies key enterprise engineering design decisions:")
    add_body(doc, "The customer storefront and administrative portal run as a high-performance React 19 Single Page Application. In the current verified project phase, the frontend operates against a browser-local simulated data store (`src/data/mockData.js`). This deliberate architectural choice allows frontend developers to iterate rapidly on UI components, navigation, and telemetry dashboards while maintaining complete parity with the database schema contracts.", bold_prefix="1. Presentation Tier Decoupling: ")

    add_body(doc, "The database layer (`shopsphere_final.sql`) is completely autonomous. Unlike naive applications where database tables are passive storage bins and all business logic lives in application code, ShopSphere embeds core invariants, stock reservations, order total computations, and financial state transitions directly inside the relational engine via triggers, stored procedures, and check constraints.", bold_prefix="2. Autonomous Storage Engine: ")

    add_body(doc, "The planned Node.js/Express API layer is designed to act as an unopinionated transactional bridge. By utilizing connection pooling (`mysql2`) and parameterized queries, the middleware forwards customer requests directly to the database procedures (`CALL sp_checkout(...)`), allowing the relational engine to arbitrate concurrency, locking, and rollback without middleware overhead.", bold_prefix="3. Seamless Middleware Integration Path: ")
    doc.add_page_break()


def build_page_7_entities_part1(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_table_data = helpers["add_table_data"]

    add_h1(doc, "2. Phase I Database Design")
    add_h2(doc, "2.1 Identification of Entities and Attributes (Part 1)")
    add_body(doc, "Database design commenced with an exhaustive domain analysis of enterprise e-commerce requirements, identifying entities, attributes, relationships, and constraints. Below is the formal Data Dictionary for the first five core entities governing users, categories, products, inventory, and media assets.")

    add_body(doc, "Entity 1: users — Models identity, authentication credentials, and system privileges.", bold_prefix="Table: ")
    headers = ["Attribute Name", "SQL Data Type", "Nullability", "Constraints / Key", "Default", "Description & Domain Purpose"]
    data = [
        ["user_id", "BIGINT UNSIGNED", "NOT NULL", "PRIMARY KEY, AUTO_INC", "None", "Surrogate primary key uniquely identifying consumer or administrator."],
        ["email", "VARCHAR(255)", "NOT NULL", "UNIQUE, INDEX", "None", "Unique electronic mail address utilized for authentication & notification."],
        ["password_hash", "VARCHAR(255)", "NOT NULL", "None", "None", "Cryptographic hash (bcrypt standard) securing user authentication."],
        ["first_name", "VARCHAR(100)", "NOT NULL", "None", "None", "Customer given name for profile personalization and shipping."],
        ["last_name", "VARCHAR(100)", "NOT NULL", "None", "None", "Customer family surname."],
        ["phone", "VARCHAR(20)", "NULL", "None", "NULL", "Contact telephone number for courier logistics and OTP validation."],
        ["role", "ENUM('customer','admin')", "NOT NULL", "None", "'customer'", "Role-based access control discriminator separating shoppers and staff."],
        ["is_active", "BOOLEAN", "NOT NULL", "None", "TRUE", "Account status flag enabling administrative suspension of fraudulent users."],
        ["created_at", "TIMESTAMP", "NOT NULL", "None", "CURRENT_TIMESTAMP", "Immutable account creation audit timestamp."],
        ["updated_at", "TIMESTAMP", "NOT NULL", "None", "CURRENT_TIMESTAMP", "Automatically updated record modification timestamp."]
    ]
    add_table_data(doc, headers, data, [1.2, 1.4, 0.8, 1.3, 0.8, 2.0])

    add_body(doc, "Entities 2, 3, 4, 5: categories, products, inventory, product_images — Product catalog & warehouse stock.", bold_prefix="Catalog Tables: ")
    cat_headers = ["Table Name", "Key Columns", "Foreign Keys", "Engineered Integrity Constraints", "Architectural Role"]
    cat_data = [
        ["categories", "category_id (PK), slug (UK)", "parent_category_id (FK &rarr; categories)", "ON DELETE RESTRICT, UNIQUE(slug)", "Recursive self-referential tree modeling infinite subcategory depth."],
        ["products", "product_id (PK), sku (UK)", "category_id (FK &rarr; categories)", "CHECK(price >= 0), CHECK(cost_price >= 0)", "Master product catalog storing pricing, SKU, and full-text searchable data."],
        ["inventory", "product_id (PK, FK &rarr; products)", "product_id (1:1 with products)", "available_stock (VIRTUAL GENERATED)", "Physical warehouse stock separated from product catalog to isolate row locks."],
        ["product_images", "image_id (PK)", "product_id (FK &rarr; products)", "ON DELETE CASCADE, sort_order INT", "Media asset registry supporting ordered galleries and primary image flags."]
    ]
    add_table_data(doc, cat_headers, cat_data, [1.1, 1.4, 1.3, 1.4, 1.3])
    doc.add_page_break()


def build_page_8_entities_part2(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "2.1 Identification of Entities and Attributes (Part 2)")
    add_body(doc, "Below is the Data Dictionary for Entities 6 through 10, encapsulating consumer address books, shopping cart containers, live cart items, orders, and immutable order line items.")

    add_body(doc, "Entity 9: orders — The central transactional fact entity recording legal financial contracts.", bold_prefix="Table: ")
    headers = ["Attribute Name", "SQL Data Type", "Nullability", "Constraints / Key", "Default", "Description & Domain Purpose"]
    data = [
        ["order_id", "BIGINT UNSIGNED", "NOT NULL", "PRIMARY KEY, AUTO_INC", "None", "Surrogate primary key identifying the commercial order transaction."],
        ["order_number", "VARCHAR(50)", "NOT NULL", "UNIQUE, INDEX", "None", "Human-readable alphanumeric identifier (e.g., 'ORD-20240815-482910')."],
        ["user_id", "BIGINT UNSIGNED", "NOT NULL", "FK &rarr; users(user_id)", "None", "Foreign key identifying customer purchasing; RESTRICT on deletion."],
        ["status", "ENUM('pending','paid','cancelled')", "NOT NULL", "INDEX", "'pending'", "Fulfillment lifecycle state machine indicator."],
        ["payment_status", "ENUM('pending','paid','failed','refunded')", "NOT NULL", "None", "'pending'", "Financial settlement tracking state."],
        ["subtotal", "DECIMAL(12,2)", "NOT NULL", "CHECK(subtotal >= 0)", "None", "Gross line items value prior to taxes, shipping, or discount."],
        ["tax_amount", "DECIMAL(12,2)", "NOT NULL", "CHECK(tax_amount >= 0)", "0.00", "Government sales tax (GST) levied on order."],
        ["shipping_amount", "DECIMAL(12,2)", "NOT NULL", "CHECK(shipping_amount >= 0)", "0.00", "Logistics delivery charge applied to shipment."],
        ["discount_amount", "DECIMAL(12,2)", "NOT NULL", "CHECK(discount_amount >= 0)", "0.00", "Promotional markdown evaluated from applied coupon."],
        ["total_amount", "DECIMAL(12,2)", "NOT NULL", "CHECK(total_amount >= 0)", "None", "Net payable balance: subtotal + tax + shipping - discount."],
        ["coupon_id", "BIGINT UNSIGNED", "NULL", "FK &rarr; coupons(coupon_id)", "NULL", "Optional promotional coupon reference; SET NULL on coupon deletion."],
        ["shipping_address_id", "BIGINT UNSIGNED", "NOT NULL", "FK &rarr; addresses", "None", "FK linking customer delivery address; ON DELETE RESTRICT."],
        ["billing_address_id", "BIGINT UNSIGNED", "NOT NULL", "FK &rarr; addresses", "None", "FK linking customer invoice address; ON DELETE RESTRICT."],
        ["created_at", "TIMESTAMP", "NOT NULL", "INDEX", "CURRENT_TIMESTAMP", "Order placement timestamp utilized in chronological analytics."]
    ]
    add_table_data(doc, headers, data, [1.3, 1.3, 0.7, 1.3, 0.7, 2.2])

    add_body(doc, "Entities 6, 7, 8, 10: addresses, carts, cart_items, order_items — Supporting transactional entities.", bold_prefix="Associated Tables: ")
    sub_headers = ["Table Name", "Key Columns", "Foreign Keys", "Engineered Integrity Constraints", "Architectural Role"]
    sub_data = [
        ["addresses", "address_id (PK)", "user_id (FK &rarr; users)", "ON DELETE CASCADE, is_default BOOL", "Customer address book; historical orders reference via RESTRICT."],
        ["carts", "cart_id (PK), user_id (UK)", "user_id (FK &rarr; users)", "UNIQUE(user_id) [1:0..1 user]", "Active customer shopping session container; auto-created per user."],
        ["cart_items", "(cart_id, product_id) PK", "cart_id (FK), product_id (FK)", "CHECK(quantity > 0), TRIGGERED", "Cart line items; triggers dynamically mutate inventory.reserved_quantity."],
        ["order_items", "order_item_id (PK)", "order_id (FK), product_id (FK)", "UNIQUE(order_id, product_id)", "Immutable snapshot capturing product name, SKU, and unit price at checkout."]
    ]
    add_table_data(doc, sub_headers, sub_data, [1.1, 1.4, 1.3, 1.4, 1.3])
    doc.add_page_break()


def build_page_9_entities_part3(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "2.1 Identification of Entities and Attributes (Part 3) & Design Rationale")
    add_body(doc, "The remaining five entities govern financial settlements, carrier logistics, customer reviews, wishlists, and promotional discount coupons.")

    headers = ["Table Name", "Primary Key", "Foreign Key Associations", "Integrity & Uniqueness Rules", "Business Function"]
    data = [
        ["payments", "payment_id", "order_id (FK &rarr; orders)", "UNIQUE(order_id), payment_method ENUM", "Records financial gateway callbacks, transaction references, and settlement timestamps."],
        ["shipments", "shipment_id", "order_id (FK &rarr; orders)", "UNIQUE(order_id), carrier VARCHAR", "Tracks logistics fulfillment, courier dispatch, tracking numbers, and delivery dates."],
        ["reviews", "review_id", "user_id, product_id, order_item_id", "UNIQUE(order_item_id), CHECK(1..5)", "Gated customer feedback; review submission strictly requires a verified order line item."],
        ["wishlists", "(user_id, product_id)", "user_id (FK), product_id (FK)", "Composite PK, ON DELETE CASCADE", "Tracks customer intent and saved merchandise without locking inventory stock."],
        ["coupons", "coupon_id", "None (Referenced by orders)", "UNIQUE(code), CHECK(discount_val > 0)", "Promotional discount rules enforcing expiration dates, min spends, and usage limits."]
    ]
    add_table_data(doc, headers, data, [1.0, 1.0, 1.4, 1.5, 1.6])

    add_h2(doc, "Architectural Design Rationales & Engineering Trade-offs")
    add_body(doc, "In traditional naive schemas, stock quantities are stored directly inside the `products` table. In high-traffic e-commerce systems, this creates severe row-locking contention: every time a customer adds an item to cart or checks out, the product catalog row is locked under `X` (exclusive) lock, blocking concurrent read queries and administrative updates. By decoupling `inventory` into a dedicated 1:1 relation with `products`, ShopSphere isolates inventory write locks to warehouse transactions while catalog browsing remains non-blocking.", bold_prefix="1. Separation of Products and Inventory: ")

    add_body(doc, "If an order simply stores a foreign key to `product_id` and relies on joins to display product names, SKUs, and prices, any future price increase or product rebranding would silently falsify historical order records and tax invoices. ShopSphere resolves this by capturing `product_name_snapshot`, `sku_snapshot`, and `unit_price` directly in `order_items`. This provides legal immutability and complete audit reproducibility.", bold_prefix="2. Immutable Historical Snapshots in Order Items: ")

    add_body(doc, "To prevent spam and competitor defamation, reviews must be strictly verified. ShopSphere enforces this at the relational schema level by mandating a foreign key to `order_item_id` with a `UNIQUE` constraint in `reviews`. A user cannot submit a review unless an actual order item exists, and each purchased item can be reviewed exactly once.", bold_prefix="3. Enforcing Verified Reviews via Relational Constraints: ")
    doc.add_page_break()


def build_page_10_er_diagram(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_figure = helpers["add_figure"]

    add_h2(doc, "2.2 ER Diagram (Enhanced Entity-Relationship Model)")
    add_body(doc, "Figure 2.1 presents the complete Enhanced Entity-Relationship (EER) diagram for ShopSphere, illustrating all 15 relational entities, primary key attributes, foreign key navigation paths, and cardinality constraints.")

    eer_img = "/Users/anshuyadav/Documents/adbms_project/screenshots/er_diagram.png"
    add_figure(doc, eer_img, "Figure 2.1: ShopSphere Enhanced Entity-Relationship (EER) Model (15 Entities, 21 Relationships)", width_in=6.1)

    add_body(doc, "The EER model demonstrates four structural entity classifications:")
    add_body(doc, "Representing permanent master data: `users` (consumer identities), `categories` (taxonomy), `products` (merchandise catalog), `inventory` (warehouse stock), and `coupons` (promotional master).", bold_prefix="• Core Master Entities: ")

    add_body(doc, "Representing commercial commitments: `orders` serves as the central transaction fact entity, supported by `order_items` detailing purchase line items.", bold_prefix="• Transaction Fact Entities: ")

    add_body(doc, "Representing transient state: `carts` and `cart_items` track active shopping sessions. Physical inventory reservation is dynamically coupled between `cart_items` and `inventory`.", bold_prefix="• Transient Session Entities: ")

    add_body(doc, "Representing post-order workflows: `payments` (settlement), `shipments` (logistics dispatch), and `reviews` (verified consumer ratings).", bold_prefix="• Fulfillment & Feedback Entities: ")
    doc.add_page_break()

print("Part 2 base functions loaded.")
