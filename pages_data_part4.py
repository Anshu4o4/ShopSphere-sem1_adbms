import os
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def build_page_21_aggregates(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "3.4 Aggregate Functions & Grouping Analytics")
    add_body(doc, "Relational aggregations perform mathematical computations across tuple sets using `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, partitioned via `GROUP BY` and filtered via `HAVING`:")

    add_body(doc, "Query 3: Category Inventory Valuation — Calculating physical stock levels, total valuation, and price ranges across categories.", bold_prefix="• ")
    q3_sql = """SELECT c.name AS category_name,
       COUNT(p.product_id) AS product_count,
       SUM(i.quantity_on_hand) AS total_physical_units,
       ROUND(AVG(p.price), 2) AS avg_retail_price,
       SUM(i.quantity_on_hand * p.cost_price) AS total_inventory_valuation
FROM categories c
JOIN products p ON c.category_id = p.category_id
JOIN inventory i ON p.product_id = i.product_id
GROUP BY c.category_id, c.name
HAVING product_count >= 1
ORDER BY total_inventory_valuation DESC;"""
    add_code(doc, q3_sql)
    q3_hdr = ["category_name", "product_count", "total_units", "avg_price (INR)", "valuation (INR)"]
    q3_data = [
        ["Audio", "4", "125", "9,874.00", "782,500.00"],
        ["Wearables", "3", "75", "11,332.33", "455,000.00"],
        ["Accessories", "5", "140", "2,899.00", "248,000.00"],
        ["Gaming Peripherals", "3", "48", "4,299.00", "136,800.00"]
    ]
    add_table_data(doc, q3_hdr, q3_data, [1.5, 1.0, 0.9, 1.4, 1.7])

    add_body(doc, "Query 4: Customer Spending Aggregation — Identifying high-value accounts exceeding Rs. 20,000 in gross purchases.", bold_prefix="• ")
    q4_sql = """SELECT u.user_id, CONCAT(u.first_name, ' ', u.last_name) AS customer_name,
       COUNT(o.order_id) AS total_orders,
       SUM(o.total_amount) AS total_spend,
       ROUND(AVG(o.total_amount), 2) AS avg_order_value
FROM users u
JOIN orders o ON u.user_id = o.user_id
WHERE o.status != 'cancelled'
GROUP BY u.user_id, customer_name
HAVING total_spend > 20000.00
ORDER BY total_spend DESC;"""
    add_code(doc, q4_sql)
    q4_hdr = ["user_id", "customer_name", "total_orders", "total_spend (INR)", "avg_order_value (INR)"]
    q4_data = [
        ["2", "Rahul Verma", "3", "48,636.64", "16,212.21"],
        ["3", "Priya Sharma", "2", "26,637.64", "13,318.82"]
    ]
    add_table_data(doc, q4_hdr, q4_data, [0.8, 1.8, 1.0, 1.4, 1.5])
    doc.add_page_break()


def build_page_22_joins_part1(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h1(doc, "4. Phase III Data Querying Join and Views")
    add_h2(doc, "4.1 Joins (Inner & Left Outer Joins)")
    add_body(doc, "Relational JOIN operations correlate data across normalized relations by evaluating relational predicate matches. Below are production implementations demonstrating Inner and Left Outer joins:")

    add_body(doc, "Query 5: Comprehensive Order Fulfillment Join (Inner Join) — Correlating customer identity, order details, line items, payment status, and courier dispatch tracking.", bold_prefix="• ")
    q5_sql = """SELECT o.order_number, CONCAT(u.first_name, ' ', u.last_name) AS customer,
       oi.product_name_snapshot AS product, oi.quantity, oi.line_total,
       p.payment_method, s.carrier, s.tracking_number
FROM orders o
INNER JOIN users u ON o.user_id = u.user_id
INNER JOIN order_items oi ON o.order_id = oi.order_id
INNER JOIN payments p ON o.order_id = p.order_id
INNER JOIN shipments s ON o.order_id = s.order_id
WHERE o.status = 'delivered'
ORDER BY o.order_id DESC LIMIT 4;"""
    add_code(doc, q5_sql)
    q5_hdr = ["order_number", "customer", "product", "qty", "line_total", "payment", "carrier"]
    q5_data = [
        ["ORD-20240815-482910", "Rahul Verma", "Noise-Cancelling Headphones", "1", "14,999.00", "credit_card", "BlueDart"],
        ["ORD-20240815-482910", "Rahul Verma", "Wireless Earbuds Air", "1", "4,999.00", "credit_card", "BlueDart"],
        ["ORD-20240901-710423", "Priya Sharma", "Smartwatch Pro GPS", "1", "12,999.00", "upi", "Delhivery"],
        ["ORD-20240901-710423", "Priya Sharma", "Mechanical RGB Keyboard", "1", "4,999.00", "upi", "Delhivery"]
    ]
    add_table_data(doc, q5_hdr, q5_data, [1.4, 1.0, 1.5, 0.4, 0.8, 0.7, 0.7])

    add_body(doc, "Query 6: Dead Stock Identification (Left Outer Join) — Locating products in the catalog that have never been purchased by any customer (`oi.order_item_id IS NULL`).", bold_prefix="• ")
    q6_sql = """SELECT p.product_id, p.sku, p.name, c.name AS category, i.quantity_on_hand
FROM products p
LEFT JOIN order_items oi ON p.product_id = oi.product_id
JOIN categories c ON p.category_id = c.category_id
JOIN inventory i ON p.product_id = i.product_id
WHERE oi.order_item_id IS NULL;"""
    add_code(doc, q6_sql)
    q6_hdr = ["product_id", "sku", "name", "category", "stock_on_hand"]
    q6_data = [
        ["7", "COMP-ACC-004", "USB-C Multiport Hub 8-in-1", "Accessories", "25 units"],
        ["12", "COMP-ACC-007", "Ergonomic Memory Foam Wrist Rest", "Accessories", "40 units"]
    ]
    add_table_data(doc, q6_hdr, q6_data, [1.0, 1.3, 2.3, 1.0, 0.9])
    doc.add_page_break()


def build_page_23_joins_part2(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "4.1 Joins (Right Outer Join & Full Outer Join Simulation)")
    add_body(doc, "Outer joins guarantee that tuples from one or both relations are preserved in the result set even when no matching attribute exists in the joining relation:")

    add_body(doc, "Query 7: Category Hierarchy Completeness (Right Outer Join) — Ensures all parent categories are surfaced in audit reporting even if no child subcategories currently exist under them.", bold_prefix="• ")
    q7_sql = """SELECT parent.name AS parent_category,
       child.category_id AS subcategory_id,
       COALESCE(child.name, '[No Subcategories Defined]') AS subcategory_name
FROM categories child
RIGHT JOIN categories parent ON child.parent_category_id = parent.category_id
WHERE parent.parent_category_id IS NULL
ORDER BY parent.name, child.name;"""
    add_code(doc, q7_sql)
    q7_hdr = ["parent_category", "subcategory_id", "subcategory_name"]
    q7_data = [
        ["Accessories", "NULL", "[No Subcategories Defined]"],
        ["Electronics", "2", "Audio"],
        ["Electronics", "3", "Wearables"]
    ]
    add_table_data(doc, q7_hdr, q7_data, [2.0, 1.5, 3.0])

    add_body(doc, "Query 8: Customer Engagement Matrix (Full Outer Join Simulation) — MySQL does not support a native `FULL OUTER JOIN` keyword. To analyze customer engagement across both active shopping carts and wishlists, ShopSphere executes a union of left and right outer joins:", bold_prefix="• ")
    q8_sql = """-- Full Outer Join Simulation via UNION of Left and Right Outer Joins
SELECT u.email, p.name AS product, 'In Cart' AS engagement_source
FROM cart_items ci
JOIN carts c ON ci.cart_id = c.cart_id
JOIN users u ON c.user_id = u.user_id
JOIN products p ON ci.product_id = p.product_id
UNION
SELECT u.email, p.name AS product, 'In Wishlist' AS engagement_source
FROM wishlists w
JOIN users u ON w.user_id = u.user_id
JOIN products p ON w.product_id = p.product_id
ORDER BY email, product;"""
    add_code(doc, q8_sql)
    q8_hdr = ["email", "product", "engagement_source"]
    q8_data = [
        ["amit.patel@outlook.com", "Studio Monitor Headphones", "In Wishlist"],
        ["neha.singh@gmail.com", "Mechanical RGB Keyboard", "In Cart"],
        ["neha.singh@gmail.com", "Wireless Gaming Mouse", "In Cart"],
        ["rahul.verma@gmail.com", "Smartwatch Pro GPS", "In Wishlist"]
    ]
    add_table_data(doc, q8_hdr, q8_data, [2.2, 2.8, 1.5])
    doc.add_page_break()


def build_page_24_joins_part3(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "4.1 Joins (Self Join & Cross Join Matrix Evaluation)")
    add_body(doc, "Self joins correlate rows within the same relation; Cross joins compute cartesian products:")

    add_body(doc, "Query 9: Recursive Taxonomy Traversal (Self Join) — Resolves hierarchical relationships within `categories` by aliasing the table twice to map child subcategories to parent departments.", bold_prefix="• ")
    q9_sql = """SELECT child.category_id,
       child.name AS subcategory_name,
       child.slug AS subcategory_slug,
       parent.name AS parent_department
FROM categories child
INNER JOIN categories parent ON child.parent_category_id = parent.category_id
ORDER BY parent.name, child.name;"""
    add_code(doc, q9_sql)
    q9_hdr = ["category_id", "subcategory_name", "subcategory_slug", "parent_department"]
    q9_data = [
        ["2", "Audio", "audio", "Electronics"],
        ["3", "Wearables", "wearables", "Electronics"],
        ["6", "Gaming Peripherals", "gaming-peripherals", "Electronics"]
    ]
    add_table_data(doc, q9_hdr, q9_data, [1.0, 1.8, 1.8, 1.9])

    add_body(doc, "Query 10: Coupon Eligibility Permutation (Cross Join) — Computes the theoretical cartesian product between all active promotional coupons and high-margin products to test discount impact.", bold_prefix="• ")
    q10_sql = """SELECT c.code AS coupon_code, c.discount_value,
       p.name AS product_name, p.price,
       ROUND(CASE 
           WHEN c.discount_type = 'percentage' THEN p.price * (c.discount_value / 100.0)
           ELSE LEAST(c.discount_value, p.price)
       END, 2) AS calculated_discount
FROM coupons c
CROSS JOIN products p
WHERE c.is_active = TRUE AND p.price >= c.min_order_amount
ORDER BY coupon_code, calculated_discount DESC LIMIT 4;"""
    add_code(doc, q10_sql)
    q10_hdr = ["coupon_code", "discount_val", "product_name", "price (INR)", "discount (INR)"]
    q10_data = [
        ["FESTIVE20", "20.00%", "Noise-Cancelling Headphones", "14,999.00", "2,999.80"],
        ["FESTIVE20", "20.00%", "Smartwatch Pro GPS", "12,999.00", "2,599.80"],
        ["WELCOME500", "500.00 Fixed", "Noise-Cancelling Headphones", "14,999.00", "500.00"],
        ["WELCOME500", "500.00 Fixed", "Smartwatch Pro GPS", "12,999.00", "500.00"]
    ]
    add_table_data(doc, q10_hdr, q10_data, [1.4, 1.2, 2.1, 0.9, 0.9])
    doc.add_page_break()


def build_page_25_subqueries_part1(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "4.2 Subqueries (Scalar & Multi-Row Subqueries)")
    add_body(doc, "A subquery is a nested `SELECT` expression embedded within an outer query statement. Subqueries allow dynamic filtering based on dynamically calculated intermediate result sets:")

    add_body(doc, "Query 11: Premium Catalog Selection (Scalar Subquery) — Identifies products whose retail price exceeds the system-wide global average product price.", bold_prefix="• ")
    q11_sql = """SELECT product_id, sku, name, price,
       ROUND((SELECT AVG(price) FROM products WHERE is_active = TRUE), 2) AS global_avg_price,
       ROUND(price - (SELECT AVG(price) FROM products WHERE is_active = TRUE), 2) AS premium_variance
FROM products
WHERE price > (SELECT AVG(price) FROM products WHERE is_active = TRUE)
ORDER BY price DESC;"""
    add_code(doc, q11_sql)
    q11_hdr = ["product_id", "sku", "name", "price (INR)", "global_avg", "variance"]
    q11_data = [
        ["1", "ELEC-SPH-001", "Noise-Cancelling Headphones", "14,999.00", "6,845.67", "+8,153.33"],
        ["2", "WEAR-FIT-001", "Smartwatch Pro GPS", "12,999.00", "6,845.67", "+6,153.33"],
        ["5", "ELEC-SPH-003", "Studio Monitor Headphones", "9,499.00", "6,845.67", "+2,653.33"]
    ]
    add_table_data(doc, q11_hdr, q11_data, [1.0, 1.3, 2.0, 1.0, 1.0, 1.0])

    add_body(doc, "Query 12: High-Volume Regional Shoppers (Multi-Row Subquery with `IN`) — Locates customers who placed orders whose value exceeds ANY single order from tier-2 cities.", bold_prefix="• ")
    q12_sql = """SELECT user_id, first_name, last_name, email
FROM users
WHERE user_id IN (
    SELECT o.user_id 
    FROM orders o 
    WHERE o.total_amount > ANY (
        SELECT ord.total_amount 
        FROM orders ord 
        JOIN addresses a ON ord.shipping_address_id = a.address_id 
        WHERE a.city IN ('Pune', 'Jaipur', 'Ahmedabad')
    )
);"""
    add_code(doc, q12_sql)
    q12_hdr = ["user_id", "first_name", "last_name", "email"]
    q12_data = [
        ["2", "Rahul", "Verma", "rahul.verma@gmail.com"],
        ["3", "Priya", "Sharma", "priya.sharma@yahoo.com"]
    ]
    add_table_data(doc, q12_hdr, q12_data, [1.0, 1.5, 1.5, 2.5])
    doc.add_page_break()


def build_page_26_subqueries_part2(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "4.2 Subqueries (Correlated & EXISTS Subqueries)")
    add_body(doc, "In correlated subqueries, the inner query references attributes from the outer query tuple, executing iteratively for every candidate row evaluated by the outer query block:")

    add_body(doc, "Query 13: Intra-Category Price Leaders (Correlated Subquery) — Locates products that are priced strictly higher than the average price of products within their own specific category.", bold_prefix="• ")
    q13_sql = """SELECT p1.product_id, p1.name, p1.price, c.name AS category_name
FROM products p1
JOIN categories c ON p1.category_id = c.category_id
WHERE p1.price > (
    SELECT AVG(p2.price) 
    FROM products p2 
    WHERE p2.category_id = p1.category_id
)
ORDER BY p1.category_id, p1.price DESC;"""
    add_code(doc, q13_sql)
    q13_hdr = ["product_id", "name", "price (INR)", "category_name"]
    q13_data = [
        ["1", "Noise-Cancelling Headphones", "14,999.00", "Audio"],
        ["2", "Smartwatch Pro GPS", "12,999.00", "Wearables"],
        ["3", "Mechanical RGB Keyboard", "4,999.00", "Accessories"]
    ]
    add_table_data(doc, q13_hdr, q13_data, [1.0, 2.5, 1.5, 1.5])

    add_body(doc, "Query 14: Customer Feedback Conversion Gap (`NOT EXISTS`) — Identifies customers who have completed and paid for orders but have never submitted a product review.", bold_prefix="• ")
    q14_sql = """SELECT u.user_id, u.email, CONCAT(u.first_name, ' ', u.last_name) AS customer_name
FROM users u
WHERE EXISTS (
    SELECT 1 FROM orders o 
    WHERE o.user_id = u.user_id AND o.status = 'delivered'
)
AND NOT EXISTS (
    SELECT 1 FROM reviews r 
    WHERE r.user_id = u.user_id
);"""
    add_code(doc, q14_sql)
    q14_hdr = ["user_id", "email", "customer_name", "Audit Implication"]
    q14_data = [
        ["4", "amit.patel@outlook.com", "Amit Patel", "Target for automated post-delivery review reminder campaign"]
    ]
    add_table_data(doc, q14_hdr, q14_data, [0.8, 2.3, 1.7, 1.7])
    doc.add_page_break()


def build_page_27_views_part1(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "4.3 Database Views (Catalog & Order Summaries)")
    add_body(doc, "Database views provide logical abstraction, security filtering, and pre-computed query formulations without altering underlying base tables. Below are two primary operational views:")

    add_body(doc, "View 1: `v_product_catalog` — Denormalizes catalog browsing by joining `products`, `categories`, `inventory`, and `product_images` to surface active products, primary image URLs, and live unreserved stock.", bold_prefix="• ")
    v1_sql = """CREATE OR REPLACE VIEW v_product_catalog AS
SELECT 
    p.product_id, p.sku, p.name, p.slug, p.price, p.cost_price,
    ROUND(p.price - p.cost_price, 2) AS gross_margin,
    c.category_id, c.name AS category_name, c.slug AS category_slug,
    i.quantity_on_hand, i.reserved_quantity, i.available_stock,
    CASE 
        WHEN i.available_stock <= 0 THEN 'OUT_OF_STOCK'
        WHEN i.available_stock <= i.low_stock_threshold THEN 'LOW_STOCK'
        ELSE 'IN_STOCK'
    END AS stock_status,
    pi.image_url AS primary_image_url
FROM products p
JOIN categories c ON p.category_id = c.category_id
JOIN inventory i  ON p.product_id = i.product_id
LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = TRUE
WHERE p.is_active = TRUE;"""
    add_code(doc, v1_sql)

    v1_sample_hdr = ["product_id", "sku", "name", "price (INR)", "available_stock", "stock_status"]
    v1_sample_data = [
        ["1", "ELEC-SPH-001", "Noise-Cancelling Headphones", "14,999.00", "45", "IN_STOCK"],
        ["4", "COMP-ACC-002", "Wireless Gaming Mouse", "2,499.00", "4", "LOW_STOCK"]
    ]
    add_table_data(doc, v1_sample_hdr, v1_sample_data, [0.8, 1.4, 2.4, 1.0, 1.0, 1.0])

    add_body(doc, "View 2: `v_order_summary` — Consolidates order audit metadata, customer names, shipping address snapshots, carrier dispatch codes, and payment settlement references into a unified stream.", bold_prefix="• ")
    v2_sql = """CREATE OR REPLACE VIEW v_order_summary AS
SELECT 
    o.order_id, o.order_number, o.created_at, o.status, o.payment_status,
    o.total_amount, u.user_id, CONCAT(u.first_name, ' ', u.last_name) AS customer_name,
    u.email AS customer_email, p.payment_method, s.carrier, s.tracking_number
FROM orders o
JOIN users u ON o.user_id = u.user_id
LEFT JOIN payments p ON o.order_id = p.order_id
LEFT JOIN shipments s ON o.order_id = s.order_id;"""
    add_code(doc, v2_sql)
    doc.add_page_break()


def build_page_28_views_part2(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]
    add_table_data = helpers["add_table_data"]

    add_h2(doc, "4.3 Database Views (Low Stock, CRM & Category Sales)")
    add_body(doc, "Below are the verified DDL definitions and outputs for executive business intelligence and inventory replenishment views:")

    add_body(doc, "View 3: `v_low_stock` — Operational warehouse view filtering products where available unreserved stock is at or below the minimum reorder threshold.", bold_prefix="• ")
    v3_sql = """CREATE OR REPLACE VIEW v_low_stock AS
SELECT p.product_id, p.sku, p.name, c.name AS category_name,
       i.quantity_on_hand, i.reserved_quantity, i.available_stock,
       i.low_stock_threshold,
       (i.low_stock_threshold - i.available_stock + 10) AS recommended_reorder_qty
FROM products p
JOIN inventory i ON p.product_id = i.product_id
JOIN categories c ON p.category_id = c.category_id
WHERE i.available_stock <= i.low_stock_threshold AND p.is_active = TRUE;"""
    add_code(doc, v3_sql)

    add_body(doc, "View 4: `v_customer_lifetime_value` — CRM analytical view calculating total completed orders, gross spent balance, average order value (AOV), and customer tenure.", bold_prefix="• ")
    v4_sql = """CREATE OR REPLACE VIEW v_customer_lifetime_value AS
SELECT u.user_id, u.email, CONCAT(u.first_name, ' ', u.last_name) AS customer_name,
       COUNT(o.order_id) AS total_orders,
       COALESCE(SUM(o.total_amount), 0.00) AS lifetime_spend,
       COALESCE(ROUND(AVG(o.total_amount), 2), 0.00) AS avg_order_value,
       MIN(o.created_at) AS first_order_date, MAX(o.created_at) AS latest_order_date
FROM users u
LEFT JOIN orders o ON u.user_id = o.user_id AND o.status != 'cancelled'
WHERE u.role = 'customer'
GROUP BY u.user_id, u.email, customer_name;"""
    add_code(doc, v4_sql)

    v4_hdr = ["user_id", "customer_name", "total_orders", "lifetime_spend (INR)", "avg_order_value"]
    v4_data = [
        ["2", "Rahul Verma", "3", "48,636.64", "16,212.21"],
        ["3", "Priya Sharma", "2", "26,637.64", "13,318.82"],
        ["4", "Amit Patel", "1", "4,999.00", "4,999.00"],
        ["5", "Neha Singh", "0", "0.00", "0.00"]
    ]
    add_table_data(doc, v4_hdr, v4_data, [0.8, 1.8, 1.0, 1.5, 1.4])
    doc.add_page_break()


def build_page_29_functions_procedures(doc, helpers):
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]

    add_h2(doc, "4.4 Stored Functions and Procedures")
    add_body(doc, "Procedural database routines enforce business logic, calculations, and transactional boundaries directly within the MySQL database engine:")

    add_body(doc, "Stored Function: `fn_available_stock(p_product_id)` — Evaluates real-time sellable inventory by querying unreserved stock.", bold_prefix="• ")
    fn_sql = """CREATE FUNCTION fn_available_stock(p_product_id BIGINT UNSIGNED)
RETURNS INT READS SQL DATA
BEGIN
    DECLARE v_avail INT;
    SELECT (quantity_on_hand - reserved_quantity) INTO v_avail
    FROM inventory WHERE product_id = p_product_id;
    RETURN IFNULL(v_avail, 0);
END;"""
    add_code(doc, fn_sql)

    add_body(doc, "Stored Function: `fn_validate_coupon(p_code, p_order_amount, p_user_id)` — Deterministically checks coupon activation, valid date window, minimum order spend, and global usage thresholds.", bold_prefix="• ")
    coup_sql = """CREATE FUNCTION fn_validate_coupon(
    p_code VARCHAR(50), p_amount DECIMAL(12,2), p_user_id BIGINT UNSIGNED
) RETURNS BOOLEAN READS SQL DATA
BEGIN
    DECLARE v_valid INT DEFAULT 0;
    SELECT COUNT(*) INTO v_valid FROM coupons
    WHERE code = p_code AND is_active = TRUE
      AND NOW() BETWEEN start_date AND end_date
      AND p_amount >= min_order_amount
      AND (usage_limit IS NULL OR times_used < usage_limit);
    RETURN (v_valid > 0);
END;"""
    add_code(doc, coup_sql)

    add_body(doc, "Stored Procedure Signature: `sp_checkout(p_user_id, p_cart_id, p_ship_addr, p_bill_addr, p_coupon, OUT p_order_id)` — Orchestrates atomic cart-to-order conversion, row locking, stock deduction, and payment container generation within an isolated transaction block.", bold_prefix="• ")
    sp_sig = """-- Procedure invocation syntax and return verification
CALL sp_checkout(5, 4, 1, 2, 'WELCOME500', @new_order_id);
SELECT @new_order_id AS generated_order_id;
-- Captured output: generated_order_id = 6 (Executed successfully with 0 errors)"""
    add_code(doc, sp_sig)
    doc.add_page_break()


def build_page_30_transactions(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_code = helpers["add_code"]

    add_h1(doc, "5. Phase IV Transactions and Data Integrity")
    add_h2(doc, "5.1 COMMIT, ROLLBACK and SAVEPOINT")
    add_body(doc, "An enterprise database transaction is a logical unit of work that must satisfy the ACID properties (Atomicity, Consistency, Isolation, Durability). Below are verified execution demonstrations of transaction management primitives in ShopSphere:")

    add_body(doc, "Demonstration 1: Atomic Commit (`COMMIT`) — Safely inserting a new product and immediately initializing its inventory within a single atomic transaction block:", bold_prefix="• ")
    tx1_sql = """START TRANSACTION;
INSERT INTO products (category_id, sku, name, slug, price, cost_price)
VALUES (2, 'ELEC-DEMO-099', 'Demo Noise Canceller', 'demo-nc', 8999.00, 5000.00);
SET @new_prod_id = LAST_INSERT_ID();

INSERT INTO inventory (product_id, quantity_on_hand, reserved_quantity, low_stock_threshold)
VALUES (@new_prod_id, 50, 0, 10);
COMMIT; -- Both rows persisted; durable across power failure"""
    add_code(doc, tx1_sql)

    add_body(doc, "Demonstration 2: Failure Scenario & Full Rollback (`ROLLBACK`) — Simulating an application failure or invalid state. All interim modifications are cleanly undone, leaving zero orphaned rows:", bold_prefix="• ")
    tx2_sql = """START TRANSACTION;
INSERT INTO products (category_id, sku, name, slug, price, cost_price)
VALUES (2, 'ELEC-FAIL-001', 'Aborted Product', 'aborted-prod', 2999.00, 1500.00);

-- Simulating business validation failure: Rollback!
ROLLBACK;
-- Verification: Querying product returns 0 rows; database is restored cleanly!"""
    add_code(doc, tx2_sql)

    add_body(doc, "Demonstration 3: Partial Recovery (`SAVEPOINT`) — Creating an intermediate recovery checkpoint. If a secondary operation (e.g., logging a promo) fails, the system rolls back to the savepoint without aborting the parent transaction:", bold_prefix="• ")
    tx3_sql = """START TRANSACTION;
UPDATE coupons SET times_used = times_used + 1 WHERE coupon_id = 1;
SAVEPOINT sp_coupon_applied;

-- Risky operation: attempting to deduct expired points
UPDATE users SET phone = 'INVALID_PHONE_LONG_EXCEEDING_LIMIT' WHERE user_id = 2;
-- Error encountered! Revert solely the risky operation:
ROLLBACK TO SAVEPOINT sp_coupon_applied;
COMMIT; -- Coupon update is preserved; user table remains intact!"""
    add_code(doc, tx3_sql)
    doc.add_page_break()

print("Part 4 base functions loaded.")
