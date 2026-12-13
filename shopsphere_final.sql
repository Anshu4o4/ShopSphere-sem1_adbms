-- ============================================================================
-- ShopSphere – Complete MySQL 8.0+ Database Implementation (Final Corrected)
-- ============================================================================
-- Database: shopsphere
-- Engine: InnoDB
-- Charset: utf8mb4
-- Collation: utf8mb4_unicode_ci
-- MySQL Version: 8.0+
-- Description: College ADBMS Project – E-commerce Database
--   Demonstrates: 15 tables, PK, FK, CHECK, UNIQUE, indexes, views,
--   functions, procedures, triggers, transactions, rollback, GROUP BY,
--   HAVING, subqueries, inventory & coupon management.
-- ============================================================================

-- ============================================================================
-- DATABASE
-- ============================================================================
DROP DATABASE IF EXISTS `shopsphere`;
CREATE DATABASE `shopsphere`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `shopsphere`;

-- ============================================================================
-- TABLES (in dependency order)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. users
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
    `user_id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `email`            VARCHAR(255)    NOT NULL,
    `password_hash`    VARCHAR(255)    NOT NULL,
    `full_name`        VARCHAR(150)    NOT NULL,
    `phone`            VARCHAR(20)     DEFAULT NULL,
    `role`             ENUM('customer','admin') NOT NULL DEFAULT 'customer',
    `is_active`        BOOLEAN         NOT NULL DEFAULT TRUE,
    `email_verified`   BOOLEAN         NOT NULL DEFAULT FALSE,
    `created_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`user_id`),
    UNIQUE KEY `uk_email` (`email`),
    UNIQUE KEY `uk_phone` (`phone`),
    KEY `idx_role_active` (`role`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. categories
-- ----------------------------------------------------------------------------
CREATE TABLE `categories` (
    `category_id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name`                VARCHAR(100)    NOT NULL,
    `slug`                VARCHAR(120)    NOT NULL,
    `description`         TEXT            DEFAULT NULL,
    `parent_category_id`  BIGINT UNSIGNED DEFAULT NULL,
    `image_url`           VARCHAR(500)    DEFAULT NULL,
    `is_active`           BOOLEAN         NOT NULL DEFAULT TRUE,
    `display_order`       INT UNSIGNED    NOT NULL DEFAULT 0,
    `created_at`          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`category_id`),
    UNIQUE KEY `uk_name` (`name`),
    UNIQUE KEY `uk_slug` (`slug`),
    KEY `idx_parent` (`parent_category_id`),
    CONSTRAINT `fk_cat_parent` FOREIGN KEY (`parent_category_id`)
        REFERENCES `categories` (`category_id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. coupons (MUST BE BEFORE orders)
-- ----------------------------------------------------------------------------
CREATE TABLE `coupons` (
    `coupon_id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`                 VARCHAR(50)     NOT NULL,
    `description`          VARCHAR(255)    DEFAULT NULL,
    `discount_type`        ENUM('percentage','fixed') NOT NULL,
    `discount_value`       DECIMAL(10,2)   NOT NULL,
    `min_order_amount`     DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    `max_discount_amount`  DECIMAL(10,2)   DEFAULT NULL,
    `usage_limit`          INT UNSIGNED    DEFAULT NULL,
    `usage_count`          INT UNSIGNED    NOT NULL DEFAULT 0,
    `user_limit`           INT UNSIGNED    NOT NULL DEFAULT 1,
    `valid_from`           TIMESTAMP       NOT NULL,
    `valid_until`          TIMESTAMP       NOT NULL,
    `is_active`            BOOLEAN         NOT NULL DEFAULT TRUE,
    `created_at`           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`coupon_id`),
    UNIQUE KEY `uk_code` (`code`),
    KEY `idx_valid` (`valid_from`, `valid_until`, `is_active`),
    CONSTRAINT `chk_discount_value` CHECK (`discount_value` > 0),
    CONSTRAINT `chk_min_order` CHECK (`min_order_amount` >= 0),
    CONSTRAINT `chk_valid_range` CHECK (`valid_until` >= `valid_from`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. products
-- ----------------------------------------------------------------------------
CREATE TABLE `products` (
    `product_id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `category_id`         BIGINT UNSIGNED NOT NULL,
    `sku`                 VARCHAR(64)     NOT NULL,
    `name`                VARCHAR(200)    NOT NULL,
    `slug`                VARCHAR(220)    NOT NULL,
    `description`         TEXT            DEFAULT NULL,
    `short_description`   VARCHAR(500)    DEFAULT NULL,
    `base_price`          DECIMAL(10,2)   NOT NULL,
    `sale_price`          DECIMAL(10,2)   DEFAULT NULL,
    `cost_price`          DECIMAL(10,2)   DEFAULT NULL,
    `weight_grams`        INT UNSIGNED    DEFAULT NULL,
    `dimensions`          VARCHAR(100)    DEFAULT NULL,
    `is_active`           BOOLEAN         NOT NULL DEFAULT TRUE,
    `is_featured`         BOOLEAN         NOT NULL DEFAULT FALSE,
    `meta_title`          VARCHAR(255)    DEFAULT NULL,
    `meta_description`    VARCHAR(500)    DEFAULT NULL,
    `created_at`          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`product_id`),
    UNIQUE KEY `uk_sku` (`sku`),
    UNIQUE KEY `uk_slug` (`slug`),
    KEY `idx_category_active` (`category_id`, `is_active`),
    KEY `idx_featured` (`is_featured`, `is_active`),
    KEY `idx_price` (`base_price`),
    KEY `idx_created` (`created_at`),
    FULLTEXT KEY `ft_search` (`name`, `description`, `short_description`),
    CONSTRAINT `fk_prod_category` FOREIGN KEY (`category_id`)
        REFERENCES `categories` (`category_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_base_price` CHECK (`base_price` >= 0),
    CONSTRAINT `chk_sale_price` CHECK (`sale_price` IS NULL OR `sale_price` >= 0),
    CONSTRAINT `chk_cost_price` CHECK (`cost_price` IS NULL OR `cost_price` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. product_images
-- ----------------------------------------------------------------------------
CREATE TABLE `product_images` (
    `image_id`      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id`    BIGINT UNSIGNED NOT NULL,
    `image_url`     VARCHAR(500)    NOT NULL,
    `alt_text`      VARCHAR(255)    DEFAULT NULL,
    `is_primary`    BOOLEAN         NOT NULL DEFAULT FALSE,
    `display_order` INT UNSIGNED    NOT NULL DEFAULT 0,
    `created_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`image_id`),
    KEY `idx_product_primary` (`product_id`, `is_primary`),
    CONSTRAINT `fk_img_product` FOREIGN KEY (`product_id`)
        REFERENCES `products` (`product_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. inventory
-- ----------------------------------------------------------------------------
CREATE TABLE `inventory` (
    `product_id`            BIGINT UNSIGNED NOT NULL,
    `quantity`              INT UNSIGNED    NOT NULL DEFAULT 0,
    `reserved_quantity`     INT UNSIGNED    NOT NULL DEFAULT 0,
    `low_stock_threshold`   INT UNSIGNED    NOT NULL DEFAULT 5,
    `track_inventory`       BOOLEAN         NOT NULL DEFAULT TRUE,
    `last_restocked_at`     TIMESTAMP       DEFAULT NULL,
    `created_at`            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `available_quantity`    INT             AS (`quantity` - `reserved_quantity`) VIRTUAL,
    PRIMARY KEY (`product_id`),
    KEY `idx_low_stock` (`available_quantity`, `low_stock_threshold`),
    CONSTRAINT `fk_inv_product` FOREIGN KEY (`product_id`)
        REFERENCES `products` (`product_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `chk_reserved_le_quantity` CHECK (`reserved_quantity` <= `quantity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. addresses
-- ----------------------------------------------------------------------------
CREATE TABLE `addresses` (
    `address_id`     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`        BIGINT UNSIGNED NOT NULL,
    `type`           ENUM('shipping','billing') NOT NULL DEFAULT 'shipping',
    `full_name`      VARCHAR(150)    NOT NULL,
    `phone`          VARCHAR(20)     NOT NULL,
    `address_line1`  VARCHAR(255)    NOT NULL,
    `address_line2`  VARCHAR(255)    DEFAULT NULL,
    `city`           VARCHAR(100)    NOT NULL,
    `state`          VARCHAR(100)    NOT NULL,
    `postal_code`    VARCHAR(20)     NOT NULL,
    `country`        VARCHAR(100)    NOT NULL DEFAULT 'India',
    `is_default`     BOOLEAN         NOT NULL DEFAULT FALSE,
    `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`address_id`),
    KEY `idx_user_default` (`user_id`, `is_default`, `type`),
    CONSTRAINT `fk_addr_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. carts
-- ----------------------------------------------------------------------------
CREATE TABLE `carts` (
    `cart_id`       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`       BIGINT UNSIGNED NOT NULL,
    `session_token` VARCHAR(128)    DEFAULT NULL,
    `created_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `expires_at`    TIMESTAMP       DEFAULT NULL,
    PRIMARY KEY (`cart_id`),
    UNIQUE KEY `uk_user` (`user_id`),
    UNIQUE KEY `uk_session` (`session_token`),
    CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. cart_items
-- ----------------------------------------------------------------------------
CREATE TABLE `cart_items` (
    `cart_id`     BIGINT UNSIGNED NOT NULL,
    `product_id`  BIGINT UNSIGNED NOT NULL,
    `quantity`    INT UNSIGNED    NOT NULL DEFAULT 1,
    `unit_price`  DECIMAL(10,2)   NOT NULL,
    `added_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`cart_id`, `product_id`),
    KEY `idx_product` (`product_id`),
    CONSTRAINT `fk_ci_cart` FOREIGN KEY (`cart_id`)
        REFERENCES `carts` (`cart_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_ci_product` FOREIGN KEY (`product_id`)
        REFERENCES `products` (`product_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_ci_qty` CHECK (`quantity` > 0),
    CONSTRAINT `chk_ci_price` CHECK (`unit_price` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. orders
-- ----------------------------------------------------------------------------
CREATE TABLE `orders` (
    `order_id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_number`            VARCHAR(32)     NOT NULL,
    `user_id`                 BIGINT UNSIGNED NOT NULL,
    `status`                  ENUM('pending','confirmed','processing','shipped','delivered','cancelled','returned','refunded')
                              NOT NULL DEFAULT 'pending',
    `payment_status`          ENUM('pending','paid','failed','refunded','partially_refunded')
                              NOT NULL DEFAULT 'pending',
    `subtotal`                DECIMAL(10,2)   NOT NULL,
    `tax_amount`              DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    `shipping_amount`         DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    `discount_amount`         DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    `total_amount`            DECIMAL(10,2)   NOT NULL,
    `currency`                CHAR(3)         NOT NULL DEFAULT 'INR',
    `shipping_address_id`     BIGINT UNSIGNED NOT NULL,
    `billing_address_id`      BIGINT UNSIGNED NOT NULL,
    `shipping_address_snapshot` JSON          NOT NULL,
    `billing_address_snapshot`  JSON          NOT NULL,
    `notes`                   TEXT            DEFAULT NULL,
    `coupon_id`               BIGINT UNSIGNED DEFAULT NULL,
    `cancelled_at`            TIMESTAMP       DEFAULT NULL,
    `cancel_reason`           VARCHAR(255)    DEFAULT NULL,
    `created_at`              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`order_id`),
    UNIQUE KEY `uk_order_number` (`order_number`),
    KEY `idx_user_created` (`user_id`, `created_at` DESC),
    KEY `idx_status_created` (`status`, `created_at`),
    KEY `idx_payment_status` (`payment_status`),
    KEY `idx_coupon` (`coupon_id`),
    CONSTRAINT `fk_order_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`user_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_order_ship_addr` FOREIGN KEY (`shipping_address_id`)
        REFERENCES `addresses` (`address_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_order_bill_addr` FOREIGN KEY (`billing_address_id`)
        REFERENCES `addresses` (`address_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_order_coupon` FOREIGN KEY (`coupon_id`)
        REFERENCES `coupons` (`coupon_id`)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `chk_subtotal` CHECK (`subtotal` >= 0),
    CONSTRAINT `chk_tax` CHECK (`tax_amount` >= 0),
    CONSTRAINT `chk_shipping` CHECK (`shipping_amount` >= 0),
    CONSTRAINT `chk_discount` CHECK (`discount_amount` >= 0),
    CONSTRAINT `chk_total` CHECK (`total_amount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. order_items
-- ----------------------------------------------------------------------------
CREATE TABLE `order_items` (
    `order_item_id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`              BIGINT UNSIGNED NOT NULL,
    `product_id`            BIGINT UNSIGNED NOT NULL,
    `quantity`              INT UNSIGNED    NOT NULL DEFAULT 1,
    `unit_price`            DECIMAL(10,2)   NOT NULL,
    `total_price`           DECIMAL(10,2)   NOT NULL,
    `product_name_snapshot` VARCHAR(200)    NOT NULL,
    `product_sku_snapshot`  VARCHAR(64)     NOT NULL,
    `created_at`            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`order_item_id`),
    UNIQUE KEY `uk_order_product` (`order_id`, `product_id`),
    KEY `idx_product` (`product_id`),
    CONSTRAINT `fk_oi_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders` (`order_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_oi_product` FOREIGN KEY (`product_id`)
        REFERENCES `products` (`product_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_oi_qty` CHECK (`quantity` > 0),
    CONSTRAINT `chk_oi_unit_price` CHECK (`unit_price` >= 0),
    CONSTRAINT `chk_oi_total_price` CHECK (`total_price` = `unit_price` * `quantity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. payments
-- ----------------------------------------------------------------------------
CREATE TABLE `payments` (
    `payment_id`      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`        BIGINT UNSIGNED NOT NULL,
    `payment_method`  ENUM('cod','card','upi','netbanking','wallet') NOT NULL,
    `transaction_id`  VARCHAR(128)    DEFAULT NULL,
    `amount`          DECIMAL(10,2)   NOT NULL,
    `status`          ENUM('pending','completed','failed','refunded','partially_refunded')
                      NOT NULL DEFAULT 'pending',
    `gateway_response` JSON           DEFAULT NULL,
    `paid_at`         TIMESTAMP       DEFAULT NULL,
    `refunded_at`     TIMESTAMP       DEFAULT NULL,
    `refund_amount`   DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    `created_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`payment_id`),
    UNIQUE KEY `uk_order` (`order_id`),
    UNIQUE KEY `uk_transaction` (`transaction_id`),
    KEY `idx_status_paid` (`status`, `paid_at`),
    CONSTRAINT `fk_pay_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders` (`order_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_pay_amount` CHECK (`amount` >= 0),
    CONSTRAINT `chk_refund_amount` CHECK (`refund_amount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 13. shipments
-- ----------------------------------------------------------------------------
CREATE TABLE `shipments` (
    `shipment_id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`                  BIGINT UNSIGNED NOT NULL,
    `tracking_number`           VARCHAR(100)    DEFAULT NULL,
    `carrier`                   VARCHAR(100)    DEFAULT NULL,
    `status`                    ENUM('pending','picked_up','in_transit','out_for_delivery','delivered','failed','returned','cancelled')
                                NOT NULL DEFAULT 'pending',
    `shipped_at`                TIMESTAMP       DEFAULT NULL,
    `estimated_delivery`        DATE            DEFAULT NULL,
    `delivered_at`              TIMESTAMP       DEFAULT NULL,
    `shipping_address_snapshot` JSON            NOT NULL,
    `notes`                     TEXT            DEFAULT NULL,
    `created_at`                TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`                TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`shipment_id`),
    UNIQUE KEY `uk_order` (`order_id`),
    UNIQUE KEY `uk_tracking` (`tracking_number`),
    KEY `idx_status` (`status`),
    CONSTRAINT `fk_ship_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders` (`order_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 14. reviews
-- ----------------------------------------------------------------------------
CREATE TABLE `reviews` (
    `review_id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id`             BIGINT UNSIGNED NOT NULL,
    `user_id`                BIGINT UNSIGNED NOT NULL,
    `order_item_id`          BIGINT UNSIGNED NOT NULL,
    `rating`                 TINYINT UNSIGNED NOT NULL,
    `title`                  VARCHAR(200)    DEFAULT NULL,
    `comment`                TEXT            DEFAULT NULL,
    `is_verified_purchase`   BOOLEAN         NOT NULL DEFAULT TRUE,
    `is_approved`            BOOLEAN         NOT NULL DEFAULT FALSE,
    `helpful_count`          INT UNSIGNED    NOT NULL DEFAULT 0,
    `created_at`             TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`             TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`review_id`),
    UNIQUE KEY `uk_order_item` (`order_item_id`),
    KEY `idx_product_approved` (`product_id`, `is_approved`),
    KEY `idx_user` (`user_id`),
    CONSTRAINT `fk_rev_product` FOREIGN KEY (`product_id`)
        REFERENCES `products` (`product_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_rev_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_rev_order_item` FOREIGN KEY (`order_item_id`)
        REFERENCES `order_items` (`order_item_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `chk_rating` CHECK (`rating` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 15. wishlists
-- ----------------------------------------------------------------------------
CREATE TABLE `wishlists` (
    `user_id`     BIGINT UNSIGNED NOT NULL,
    `product_id`  BIGINT UNSIGNED NOT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`user_id`, `product_id`),
    KEY `idx_product` (`product_id`),
    CONSTRAINT `fk_wl_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_wl_product` FOREIGN KEY (`product_id`)
        REFERENCES `products` (`product_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TRIGGERS – Inventory Reservation (no invalid self-update triggers)
-- ============================================================================

DELIMITER $$

-- ----------------------------------------------------------------------------
-- BEFORE INSERT: Validate stock, SIGNAL if insufficient (no silent LEAST cap)
-- ----------------------------------------------------------------------------
CREATE TRIGGER `trg_cart_items_before_insert`
BEFORE INSERT ON `cart_items`
FOR EACH ROW
BEGIN
    DECLARE v_quantity INT UNSIGNED;
    DECLARE v_reserved INT UNSIGNED;
    DECLARE v_track BOOLEAN;
    DECLARE v_available INT;
    DECLARE v_msg TEXT;
    SELECT `quantity`, `reserved_quantity`, `track_inventory`
      INTO v_quantity, v_reserved, v_track
      FROM `inventory` WHERE `product_id` = NEW.`product_id`;
    IF v_track IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Inventory record not found for product';
    END IF;
    IF v_track = TRUE THEN
        SET v_available = v_quantity - v_reserved;
        IF NEW.`quantity` > v_available THEN
            SET v_msg = CONCAT('Insufficient stock for product ', NEW.`product_id`, ': requested ', NEW.`quantity`, ', available ', v_available);
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
        END IF;
    END IF;
END$$

-- ----------------------------------------------------------------------------
-- AFTER INSERT: Reserve inventory (increment reserved_quantity)
-- ----------------------------------------------------------------------------
CREATE TRIGGER `trg_cart_item_after_insert`
AFTER INSERT ON `cart_items`
FOR EACH ROW
BEGIN
    IF (SELECT `track_inventory` FROM `inventory` WHERE `product_id` = NEW.`product_id`) = TRUE THEN
        UPDATE `inventory`
           SET `reserved_quantity` = `reserved_quantity` + NEW.`quantity`,
               `updated_at` = CURRENT_TIMESTAMP
         WHERE `product_id` = NEW.`product_id`;
    END IF;
END$$

-- ----------------------------------------------------------------------------
-- BEFORE UPDATE: Validate delta stock, SIGNAL if insufficient
-- ----------------------------------------------------------------------------
CREATE TRIGGER `trg_cart_items_before_update`
BEFORE UPDATE ON `cart_items`
FOR EACH ROW
BEGIN
    DECLARE v_quantity INT UNSIGNED;
    DECLARE v_reserved INT UNSIGNED;
    DECLARE v_track BOOLEAN;
    DECLARE v_available INT;
    DECLARE v_delta INT;
    DECLARE v_msg TEXT;
    IF NEW.`quantity` != OLD.`quantity` OR NEW.`product_id` != OLD.`product_id` THEN
        IF NEW.`product_id` != OLD.`product_id` THEN
            SELECT `quantity`, `reserved_quantity`, `track_inventory`
              INTO v_quantity, v_reserved, v_track
              FROM `inventory` WHERE `product_id` = NEW.`product_id`;
            IF v_track IS NULL THEN
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Inventory record not found for product';
            END IF;
            IF v_track = TRUE THEN
                SET v_available = v_quantity - v_reserved;
                IF NEW.`quantity` > v_available THEN
                    SET v_msg = CONCAT('Insufficient stock for product ', NEW.`product_id`, ': requested ', NEW.`quantity`, ', available ', v_available);
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
                END IF;
            END IF;
        ELSE
            SET v_delta = NEW.`quantity` - OLD.`quantity`;
            IF v_delta > 0 THEN
                SELECT `quantity`, `reserved_quantity`, `track_inventory`
                  INTO v_quantity, v_reserved, v_track
                  FROM `inventory` WHERE `product_id` = NEW.`product_id`;
                IF v_track IS NULL THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Inventory record not found for product';
                END IF;
                IF v_track = TRUE THEN
                    SET v_available = v_quantity - v_reserved;
                    IF v_delta > v_available THEN
                        SET v_msg = CONCAT('Insufficient stock for product ', NEW.`product_id`, ': need additional ', v_delta, ', available ', v_available);
                        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
                    END IF;
                END IF;
            END IF;
        END IF;
    END IF;
END$$

-- ----------------------------------------------------------------------------
-- AFTER UPDATE: Adjust reserved_quantity by delta or move between products
-- ----------------------------------------------------------------------------
CREATE TRIGGER `trg_cart_item_after_update`
AFTER UPDATE ON `cart_items`
FOR EACH ROW
BEGIN
    DECLARE v_track_new BOOLEAN;
    DECLARE v_track_old BOOLEAN;
    IF NEW.`product_id` != OLD.`product_id` THEN
        SELECT `track_inventory` INTO v_track_old FROM `inventory` WHERE `product_id` = OLD.`product_id`;
        IF v_track_old = TRUE THEN
            UPDATE `inventory`
               SET `reserved_quantity` = GREATEST(`reserved_quantity` - OLD.`quantity`, 0),
                   `updated_at` = CURRENT_TIMESTAMP
             WHERE `product_id` = OLD.`product_id`;
        END IF;
        SELECT `track_inventory` INTO v_track_new FROM `inventory` WHERE `product_id` = NEW.`product_id`;
        IF v_track_new = TRUE THEN
            UPDATE `inventory`
               SET `reserved_quantity` = `reserved_quantity` + NEW.`quantity`,
                   `updated_at` = CURRENT_TIMESTAMP
             WHERE `product_id` = NEW.`product_id`;
        END IF;
    ELSEIF NEW.`quantity` != OLD.`quantity` THEN
        SELECT `track_inventory` INTO v_track_new FROM `inventory` WHERE `product_id` = NEW.`product_id`;
        IF v_track_new = TRUE THEN
            UPDATE `inventory`
               SET `reserved_quantity` = `reserved_quantity` + (NEW.`quantity` - OLD.`quantity`),
                   `updated_at` = CURRENT_TIMESTAMP
             WHERE `product_id` = NEW.`product_id`;
        END IF;
    END IF;
END$$

-- ----------------------------------------------------------------------------
-- AFTER DELETE: Release reservation, but skip if checkout is converting to sale
-- (checkout sets @shop_checkout_active=1 to avoid double-count)
-- ----------------------------------------------------------------------------
CREATE TRIGGER `trg_cart_item_after_delete`
AFTER DELETE ON `cart_items`
FOR EACH ROW
BEGIN
    IF @shop_checkout_active IS NOT NULL AND @shop_checkout_active = 1 THEN
        -- Checkout already did: quantity -= qty, reserved -= qty. Skip release.
        DO 0;
    ELSE
        IF (SELECT `track_inventory` FROM `inventory` WHERE `product_id` = OLD.`product_id`) = TRUE THEN
            UPDATE `inventory`
               SET `reserved_quantity` = GREATEST(`reserved_quantity` - OLD.`quantity`, 0),
                   `updated_at` = CURRENT_TIMESTAMP
             WHERE `product_id` = OLD.`product_id`;
        END IF;
    END IF;
END$$

DELIMITER ;

-- ============================================================================
-- STORED FUNCTIONS
-- ============================================================================

DELIMITER $$

-- ----------------------------------------------------------------------------
-- Function: Get available stock for a product
-- ----------------------------------------------------------------------------
CREATE FUNCTION `fn_get_available_stock`(p_product_id BIGINT UNSIGNED)
RETURNS INT UNSIGNED
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_available INT UNSIGNED DEFAULT 0;
    SELECT COALESCE(`available_quantity`, 0)
      INTO v_available
      FROM `inventory`
     WHERE `product_id` = p_product_id;
    RETURN v_available;
END$$

-- ----------------------------------------------------------------------------
-- Function: Calculate order total
-- ----------------------------------------------------------------------------
CREATE FUNCTION `fn_calculate_order_total`(
    p_subtotal DECIMAL(10,2),
    p_tax_rate DECIMAL(5,4),
    p_shipping DECIMAL(10,2),
    p_discount DECIMAL(10,2)
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN ROUND(p_subtotal + (p_subtotal * p_tax_rate) + p_shipping - p_discount, 2);
END$$

-- ----------------------------------------------------------------------------
-- Function: Validate coupon (active, date range, min order, usage limits)
-- ----------------------------------------------------------------------------
CREATE FUNCTION `fn_is_coupon_valid`(
    p_code VARCHAR(50),
    p_user_id BIGINT UNSIGNED,
    p_order_amount DECIMAL(10,2)
)
RETURNS BOOLEAN
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_valid BOOLEAN DEFAULT FALSE;
    DECLARE v_coupon_id BIGINT UNSIGNED;
    DECLARE v_min_order DECIMAL(10,2);
    DECLARE v_usage_limit INT UNSIGNED;
    DECLARE v_usage_count INT UNSIGNED;
    DECLARE v_user_limit INT UNSIGNED;
    DECLARE v_user_usage INT UNSIGNED;

    SELECT `coupon_id`, `min_order_amount`, `usage_limit`, `usage_count`, `user_limit`
      INTO v_coupon_id, v_min_order, v_usage_limit, v_usage_count, v_user_limit
      FROM `coupons`
     WHERE `code` = p_code
       AND `is_active` = TRUE
       AND `valid_from` <= NOW()
       AND `valid_until` >= NOW();

    IF v_coupon_id IS NOT NULL THEN
        IF p_order_amount >= v_min_order THEN
            IF v_usage_limit IS NULL OR v_usage_count < v_usage_limit THEN
                SELECT COUNT(*) INTO v_user_usage
                  FROM `orders`
                 WHERE `coupon_id` = v_coupon_id AND `user_id` = p_user_id;
                IF v_user_usage < v_user_limit THEN
                    SET v_valid = TRUE;
                END IF;
            END IF;
        END IF;
    END IF;

    RETURN v_valid;
END$$

-- ----------------------------------------------------------------------------
-- Function: Calculate coupon discount amount
-- ----------------------------------------------------------------------------
CREATE FUNCTION `fn_calculate_coupon_discount`(
    p_coupon_id BIGINT UNSIGNED,
    p_subtotal DECIMAL(10,2)
)
RETURNS DECIMAL(10,2)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_discount DECIMAL(10,2) DEFAULT 0;
    DECLARE v_type ENUM('percentage','fixed');
    DECLARE v_value DECIMAL(10,2);
    DECLARE v_max DECIMAL(10,2);

    SELECT `discount_type`, `discount_value`, `max_discount_amount`
      INTO v_type, v_value, v_max
      FROM `coupons` WHERE `coupon_id` = p_coupon_id;

    IF v_type = 'percentage' THEN
        SET v_discount = ROUND(p_subtotal * v_value / 100, 2);
    ELSE
        SET v_discount = v_value;
    END IF;

    IF v_max IS NOT NULL THEN
        SET v_discount = LEAST(v_discount, v_max);
    END IF;

    RETURN v_discount;
END$$

DELIMITER ;

-- ============================================================================
-- STORED PROCEDURES
-- ============================================================================

DELIMITER $$

-- ----------------------------------------------------------------------------
-- Procedure: Checkout (correct inventory handling, no double-reserve, EXIT HANDLER)
-- ----------------------------------------------------------------------------
CREATE PROCEDURE `sp_checkout`(
    IN p_user_id BIGINT UNSIGNED,
    IN p_shipping_address_id BIGINT UNSIGNED,
    IN p_billing_address_id BIGINT UNSIGNED,
    IN p_coupon_id BIGINT UNSIGNED,
    IN p_notes TEXT,
    OUT p_order_id BIGINT UNSIGNED,
    OUT p_order_number VARCHAR(32)
)
BEGIN
    DECLARE v_cart_id BIGINT UNSIGNED;
    DECLARE v_subtotal DECIMAL(10,2) DEFAULT 0;
    DECLARE v_tax_amount DECIMAL(10,2) DEFAULT 0;
    DECLARE v_shipping_amount DECIMAL(10,2) DEFAULT 0;
    DECLARE v_discount_amount DECIMAL(10,2) DEFAULT 0;
    DECLARE v_total_amount DECIMAL(10,2) DEFAULT 0;
    DECLARE v_tax_rate DECIMAL(5,4) DEFAULT 0.18;
    DECLARE v_shipping_rate DECIMAL(10,2) DEFAULT 50.00;
    DECLARE v_free_shipping_threshold DECIMAL(10,2) DEFAULT 999.00;
    DECLARE v_done INT DEFAULT FALSE;
    DECLARE v_product_id BIGINT UNSIGNED;
    DECLARE v_quantity INT UNSIGNED;
    DECLARE v_unit_price DECIMAL(10,2);
    DECLARE v_product_name VARCHAR(200);
    DECLARE v_product_sku VARCHAR(64);
    DECLARE v_inv_quantity INT UNSIGNED;
    DECLARE v_inv_reserved INT UNSIGNED;
    DECLARE v_track BOOLEAN;
    DECLARE v_shipping_snap JSON;
    DECLARE v_billing_snap JSON;
    DECLARE v_coupon_code VARCHAR(50);

    DECLARE cur CURSOR FOR
        SELECT ci.`product_id`, ci.`quantity`, ci.`unit_price`, p.`name`, p.`sku`
          FROM `cart_items` ci
          INNER JOIN `products` p ON p.`product_id` = ci.`product_id`
         WHERE ci.`cart_id` = v_cart_id;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- 1. Lock the user's cart
    SELECT `cart_id` INTO v_cart_id FROM `carts` WHERE `user_id` = p_user_id FOR UPDATE;
    IF v_cart_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cart not found';
    END IF;

    -- 2. Validate cart has items
    IF (SELECT COUNT(*) FROM `cart_items` WHERE `cart_id` = v_cart_id) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cart is empty';
    END IF;

    -- 3. Validate shipping address belongs to user
    IF NOT EXISTS (SELECT 1 FROM `addresses` WHERE `address_id` = p_shipping_address_id AND `user_id` = p_user_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid shipping address';
    END IF;

    -- 4. Validate billing address belongs to user
    IF NOT EXISTS (SELECT 1 FROM `addresses` WHERE `address_id` = p_billing_address_id AND `user_id` = p_user_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid billing address';
    END IF;

    -- 5. Get address snapshots
    SELECT JSON_OBJECT(
        'full_name', `full_name`, 'phone', `phone`,
        'address_line1', `address_line1`, 'address_line2', `address_line2`,
        'city', `city`, 'state', `state`, 'postal_code', `postal_code`, 'country', `country`
    ) INTO v_shipping_snap FROM `addresses` WHERE `address_id` = p_shipping_address_id;

    SELECT JSON_OBJECT(
        'full_name', `full_name`, 'phone', `phone`,
        'address_line1', `address_line1`, 'address_line2', `address_line2`,
        'city', `city`, 'state', `state`, 'postal_code', `postal_code`, 'country', `country`
    ) INTO v_billing_snap FROM `addresses` WHERE `address_id` = p_billing_address_id;

    -- 6. Validate inventory (using reservation-aware check) and calculate subtotal
    OPEN cur;
    validate_loop: LOOP
        FETCH cur INTO v_product_id, v_quantity, v_unit_price, v_product_name, v_product_sku;
        IF v_done THEN LEAVE validate_loop; END IF;

        SELECT `quantity`, `reserved_quantity`, `track_inventory`
          INTO v_inv_quantity, v_inv_reserved, v_track
          FROM `inventory` WHERE `product_id` = v_product_id FOR UPDATE;

        IF v_track = TRUE THEN
            -- Cart already reserved stock; verify reservation exists and is sufficient
            IF v_inv_reserved < v_quantity THEN
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient reserved stock - reservation mismatch';
            END IF;
            -- Prevent overselling: physical quantity must cover cart quantity
            IF v_inv_quantity < v_quantity THEN
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock for product';
            END IF;
        END IF;

        SET v_subtotal = v_subtotal + (v_unit_price * v_quantity);
    END LOOP;
    CLOSE cur;

    -- 7. Calculate shipping
    IF v_subtotal >= v_free_shipping_threshold THEN
        SET v_shipping_amount = 0;
    ELSE
        SET v_shipping_amount = v_shipping_rate;
    END IF;

    -- 8. Calculate tax
    SET v_tax_amount = ROUND(v_subtotal * v_tax_rate, 2);

    -- 9. Validate and apply coupon if provided
    IF p_coupon_id IS NOT NULL THEN
        SELECT `code` INTO v_coupon_code FROM `coupons` WHERE `coupon_id` = p_coupon_id;
        IF v_coupon_code IS NULL THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Coupon not found';
        END IF;
        IF fn_is_coupon_valid(v_coupon_code, p_user_id, v_subtotal) THEN
            SET v_discount_amount = fn_calculate_coupon_discount(p_coupon_id, v_subtotal);
            UPDATE `coupons` SET `usage_count` = `usage_count` + 1 WHERE `coupon_id` = p_coupon_id;
        ELSE
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Coupon is not valid for this order';
        END IF;
    END IF;

    -- 10. Calculate total
    SET v_total_amount = fn_calculate_order_total(v_subtotal, v_tax_rate, v_shipping_amount, v_discount_amount);

    -- 11. Generate order number
    SET p_order_number = CONCAT('ORD-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', LPAD(FLOOR(RAND() * 1000000), 6, '0'));

    -- 12. Create order
    INSERT INTO `orders` (
        `order_number`, `user_id`, `status`, `payment_status`,
        `subtotal`, `tax_amount`, `shipping_amount`, `discount_amount`, `total_amount`,
        `shipping_address_id`, `billing_address_id`,
        `shipping_address_snapshot`, `billing_address_snapshot`,
        `notes`, `coupon_id`
    ) VALUES (
        p_order_number, p_user_id, 'confirmed', 'pending',
        v_subtotal, v_tax_amount, v_shipping_amount, v_discount_amount, v_total_amount,
        p_shipping_address_id, p_billing_address_id,
        v_shipping_snap, v_billing_snap,
        p_notes, p_coupon_id
    );

    SET p_order_id = LAST_INSERT_ID();

    -- 13. Create order_items and convert reservation to sale
    --    quantity = quantity - cart_qty, reserved = reserved - cart_qty (no double-count)
    SET v_done = FALSE;
    OPEN cur;
    convert_loop: LOOP
        FETCH cur INTO v_product_id, v_quantity, v_unit_price, v_product_name, v_product_sku;
        IF v_done THEN LEAVE convert_loop; END IF;

        INSERT INTO `order_items` (
            `order_id`, `product_id`, `quantity`, `unit_price`, `total_price`,
            `product_name_snapshot`, `product_sku_snapshot`
        ) VALUES (
            p_order_id, v_product_id, v_quantity, v_unit_price,
            v_unit_price * v_quantity, v_product_name, v_product_sku
        );

        UPDATE `inventory`
           SET `quantity` = `quantity` - v_quantity,
               `reserved_quantity` = `reserved_quantity` - v_quantity,
               `updated_at` = CURRENT_TIMESTAMP
         WHERE `product_id` = v_product_id;
    END LOOP;
    CLOSE cur;

    -- 14. Create payment record (pending)
    INSERT INTO `payments` (`order_id`, `payment_method`, `amount`, `status`)
    VALUES (p_order_id, 'cod', v_total_amount, 'pending');

    -- 15. Clear cart without double-counting reservation (flag prevents trigger release)
    SET @shop_checkout_active = 1;
    DELETE FROM `cart_items` WHERE `cart_id` = v_cart_id;
    SET @shop_checkout_active = NULL;

    COMMIT;
END$$

-- ----------------------------------------------------------------------------
-- Procedure: Cancel order (release inventory, refund payment)
-- ----------------------------------------------------------------------------
CREATE PROCEDURE `sp_cancel_order`(
    IN p_order_id BIGINT UNSIGNED,
    IN p_user_id BIGINT UNSIGNED,
    IN p_reason VARCHAR(255)
)
BEGIN
    DECLARE v_status VARCHAR(32);
    DECLARE v_payment_status VARCHAR(32);
    DECLARE v_done INT DEFAULT FALSE;
    DECLARE v_product_id BIGINT UNSIGNED;
    DECLARE v_quantity INT UNSIGNED;

    DECLARE cur CURSOR FOR
        SELECT `product_id`, `quantity` FROM `order_items` WHERE `order_id` = p_order_id;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT `status`, `payment_status` INTO v_status, v_payment_status
      FROM `orders` WHERE `order_id` = p_order_id AND `user_id` = p_user_id FOR UPDATE;

    IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order not found';
    END IF;

    IF v_status NOT IN ('pending', 'confirmed') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order cannot be cancelled at this stage';
    END IF;

    OPEN cur;
    cancel_loop: LOOP
        FETCH cur INTO v_product_id, v_quantity;
        IF v_done THEN LEAVE cancel_loop; END IF;
        UPDATE `inventory`
           SET `quantity` = `quantity` + v_quantity,
               `updated_at` = CURRENT_TIMESTAMP
         WHERE `product_id` = v_product_id;
    END LOOP;
    CLOSE cur;

    UPDATE `orders`
       SET `status` = 'cancelled',
           `cancelled_at` = CURRENT_TIMESTAMP,
           `cancel_reason` = p_reason,
           `updated_at` = CURRENT_TIMESTAMP
     WHERE `order_id` = p_order_id;

    IF v_payment_status = 'paid' THEN
        UPDATE `payments`
           SET `status` = 'refunded',
               `refunded_at` = CURRENT_TIMESTAMP,
               `refund_amount` = `amount`,
               `updated_at` = CURRENT_TIMESTAMP
         WHERE `order_id` = p_order_id;
        UPDATE `orders` SET `payment_status` = 'refunded' WHERE `order_id` = p_order_id;
    END IF;

    COMMIT;
END$$

-- ----------------------------------------------------------------------------
-- Procedure: Process payment (simulate gateway callback)
-- ----------------------------------------------------------------------------
CREATE PROCEDURE `sp_process_payment`(
    IN p_order_id BIGINT UNSIGNED,
    IN p_payment_method ENUM('cod','card','upi','netbanking','wallet'),
    IN p_transaction_id VARCHAR(128),
    IN p_status ENUM('completed','failed'),
    IN p_gateway_response JSON
)
BEGIN
    DECLARE v_order_total DECIMAL(10,2);
    DECLARE v_payment_exists INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT `total_amount` INTO v_order_total FROM `orders` WHERE `order_id` = p_order_id FOR UPDATE;

    IF v_order_total IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order not found';
    END IF;

    SELECT COUNT(*) INTO v_payment_exists FROM `payments` WHERE `order_id` = p_order_id;

    IF v_payment_exists = 0 THEN
        INSERT INTO `payments` (`order_id`, `payment_method`, `transaction_id`, `amount`, `status`, `gateway_response`, `paid_at`)
        VALUES (p_order_id, p_payment_method, p_transaction_id, v_order_total, p_status, p_gateway_response,
            CASE WHEN p_status = 'completed' THEN CURRENT_TIMESTAMP ELSE NULL END);
    ELSE
        UPDATE `payments`
           SET `status` = p_status,
               `gateway_response` = p_gateway_response,
               `paid_at` = CASE WHEN p_status = 'completed' THEN CURRENT_TIMESTAMP ELSE NULL END,
               `updated_at` = CURRENT_TIMESTAMP
         WHERE `order_id` = p_order_id;
    END IF;

    IF p_status = 'completed' THEN
        UPDATE `orders` SET `payment_status` = 'paid', `status` = 'processing', `updated_at` = CURRENT_TIMESTAMP WHERE `order_id` = p_order_id;
    ELSE
        UPDATE `orders` SET `payment_status` = 'failed', `updated_at` = CURRENT_TIMESTAMP WHERE `order_id` = p_order_id;
    END IF;

    COMMIT;
END$$

DELIMITER ;

-- ============================================================================
-- VIEWS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- View: Product catalog with category, primary image, inventory
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_product_catalog` AS
SELECT
    p.`product_id`,
    p.`sku`,
    p.`name`,
    p.`slug`,
    p.`short_description`,
    p.`base_price`,
    p.`sale_price`,
    COALESCE(p.`sale_price`, p.`base_price`) AS `effective_price`,
    p.`is_active`,
    p.`is_featured`,
    c.`category_id`,
    c.`name` AS `category_name`,
    c.`slug` AS `category_slug`,
    pi.`image_url` AS `primary_image`,
    i.`quantity`,
    i.`reserved_quantity`,
    i.`available_quantity`,
    i.`low_stock_threshold`,
    CASE WHEN i.`available_quantity` <= i.`low_stock_threshold` THEN TRUE ELSE FALSE END AS `is_low_stock`
FROM `products` p
INNER JOIN `categories` c ON p.`category_id` = c.`category_id`
LEFT JOIN `product_images` pi ON pi.`product_id` = p.`product_id` AND pi.`is_primary` = TRUE
LEFT JOIN `inventory` i ON i.`product_id` = p.`product_id`
WHERE p.`is_active` = TRUE AND c.`is_active` = TRUE;

-- ----------------------------------------------------------------------------
-- View: Order summary for customer order history
-- FIXED: GROUP BY now fully compliant with ONLY_FULL_GROUP_BY
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_order_summary` AS
SELECT
    o.`order_id`,
    o.`order_number`,
    o.`user_id`,
    o.`status`,
    o.`payment_status`,
    o.`total_amount`,
    o.`currency`,   
    o.`created_at`,
    COUNT(oi.`order_item_id`) AS `item_count`,
    COALESCE(SUM(oi.`quantity`), 0) AS `total_quantity`,
    s.`tracking_number`,
    s.`status` AS `shipment_status`,
    s.`estimated_delivery`
FROM `orders` o
LEFT JOIN `order_items` oi ON oi.`order_id` = o.`order_id`
LEFT JOIN `shipments` s ON s.`order_id` = o.`order_id`
GROUP BY o.`order_id`, o.`order_number`, o.`user_id`, o.`status`, o.`payment_status`, o.`total_amount`, o.`currency`, o.`created_at`, s.`tracking_number`, s.`status`, s.`estimated_delivery`;

-- ----------------------------------------------------------------------------
-- View: Low stock alert
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_low_stock` AS
SELECT
    p.`product_id`,
    p.`sku`,
    p.`name`,
    i.`quantity`,
    i.`reserved_quantity`,
    i.`available_quantity`,
    i.`low_stock_threshold`,
    c.`name` AS `category_name`
FROM `inventory` i
INNER JOIN `products` p ON p.`product_id` = i.`product_id`
INNER JOIN `categories` c ON c.`category_id` = p.`category_id`
WHERE i.`track_inventory` = TRUE
  AND i.`available_quantity` <= i.`low_stock_threshold`
  AND p.`is_active` = TRUE
ORDER BY i.`available_quantity` ASC;

-- ----------------------------------------------------------------------------
-- View: Customer lifetime value (FIXED: COUNT(o.order_id) not COUNT(*))
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_customer_lifetime_value` AS
SELECT
    u.`user_id`,
    u.`email`,
    u.`full_name`,
    COUNT(o.`order_id`) AS `total_orders`,
    COALESCE(SUM(CASE WHEN o.`payment_status` = 'paid' THEN o.`total_amount` ELSE 0 END), 0) AS `lifetime_revenue`,
    MAX(o.`created_at`) AS `last_order_date`,
    DATEDIFF(NOW(), MAX(o.`created_at`)) AS `days_since_last_order`
FROM `users` u
LEFT JOIN `orders` o ON o.`user_id` = u.`user_id` AND o.`payment_status` = 'paid'
WHERE u.`role` = 'customer'
GROUP BY u.`user_id`, u.`email`, u.`full_name`;

-- ----------------------------------------------------------------------------
-- View: Sales by category
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_sales_by_category` AS
SELECT
    c.`category_id`,
    c.`name` AS `category_name`,
    COUNT(DISTINCT o.`order_id`) AS `order_count`,
    SUM(oi.`quantity`) AS `units_sold`,
    SUM(oi.`total_price`) AS `revenue`
FROM `categories` c
INNER JOIN `products` p ON p.`category_id` = c.`category_id`
INNER JOIN `order_items` oi ON oi.`product_id` = p.`product_id`
INNER JOIN `orders` o ON o.`order_id` = oi.`order_id`
WHERE o.`payment_status` = 'paid'
GROUP BY c.`category_id`, c.`name`
ORDER BY `revenue` DESC;

-- ============================================================================
-- SAMPLE DATA
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Users (5: 1 admin, 4 customers) – password hash = bcrypt('password123')
-- ----------------------------------------------------------------------------
INSERT INTO `users` (`email`, `password_hash`, `full_name`, `phone`, `role`, `is_active`, `email_verified`) VALUES
('admin@shopsphere.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', 'Admin User', '9876543210', 'admin', TRUE, TRUE),
('john.doe@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', 'John Doe', '9876543211', 'customer', TRUE, TRUE),
('jane.smith@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', 'Jane Smith', '9876543212', 'customer', TRUE, TRUE),
('bob.wilson@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', 'Bob Wilson', '9876543213', 'customer', TRUE, TRUE),
('alice.brown@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', 'Alice Brown', '9876543214', 'customer', TRUE, TRUE);

-- ----------------------------------------------------------------------------
-- Categories (7: 5 main + 2 sub)
-- ----------------------------------------------------------------------------
INSERT INTO `categories` (`name`, `slug`, `description`, `parent_category_id`, `image_url`, `display_order`) VALUES
('Electronics', 'electronics', 'Electronic devices and accessories', NULL, '/images/cat-electronics.jpg', 1),
('Clothing', 'clothing', 'Apparel and fashion items', NULL, '/images/cat-clothing.jpg', 2),
('Home & Kitchen', 'home-kitchen', 'Home decor and kitchen appliances', NULL, '/images/cat-home.jpg', 3),
('Books', 'books', 'Books and educational materials', NULL, '/images/cat-books.jpg', 4),
('Sports', 'sports', 'Sports equipment and fitness gear', NULL, '/images/cat-sports.jpg', 5),
('Smartphones', 'smartphones', 'Latest smartphones and accessories', 1, '/images/cat-phones.jpg', 1),
('Laptops', 'laptops', 'Laptops and notebook computers', 1, '/images/cat-laptops.jpg', 2);

-- ----------------------------------------------------------------------------
-- Coupons (5 coupons – FIXED DATES: 2026-2027 so WELCOME10 is valid on 2026-08-28)
-- fn_is_coupon_valid('WELCOME10', 2, 5000) must return TRUE
-- ----------------------------------------------------------------------------
INSERT INTO `coupons` (`code`, `description`, `discount_type`, `discount_value`, `min_order_amount`, `max_discount_amount`, `usage_limit`, `user_limit`, `valid_from`, `valid_until`, `is_active`) VALUES
('WELCOME10', '10% off for new users (max ₹500)', 'percentage', 10.00, 999.00, 500.00, 1000, 1, '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE),
('FLAT500', 'Flat ₹500 off on orders above ₹2999', 'fixed', 500.00, 2999.00, NULL, 500, 2, '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE),
('FREESHIP', 'Free shipping on all orders', 'fixed', 50.00, 0.00, 50.00, NULL, 10, '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE),
('ELECTRO20', '20% off electronics (max ₹2000)', 'percentage', 20.00, 4999.00, 2000.00, 200, 1, '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE),
('BOOKLOVER', '15% off books', 'percentage', 15.00, 299.00, 200.00, 300, 3, '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE);

-- ----------------------------------------------------------------------------
-- Products (15 products)
-- ----------------------------------------------------------------------------
INSERT INTO `products` (`category_id`, `sku`, `name`, `slug`, `description`, `short_description`, `base_price`, `sale_price`, `cost_price`, `weight_grams`, `dimensions`, `is_active`, `is_featured`, `meta_title`, `meta_description`) VALUES
(6, 'PHN-001', 'iPhone 15 Pro', 'iphone-15-pro', 'Latest Apple flagship with A17 Pro chip, 48MP camera, and titanium design.', 'Apple iPhone 15 Pro 128GB - Titanium Blue', 134900.00, 129900.00, 95000.00, 187, '146.6 x 70.6 x 8.25 mm', TRUE, TRUE, 'iPhone 15 Pro - Buy Online', 'Latest Apple iPhone 15 Pro with best offers'),
(6, 'PHN-002', 'Samsung Galaxy S24 Ultra', 'samsung-galaxy-s24-ultra', 'Samsung flagship with Snapdragon 8 Gen 3, 200MP camera, and S Pen.', 'Samsung Galaxy S24 Ultra 256GB - Titanium Gray', 129999.00, 124999.00, 88000.00, 232, '162.3 x 79.0 x 8.6 mm', TRUE, TRUE, 'Galaxy S24 Ultra - Best Price', 'Samsung Galaxy S24 Ultra with S Pen'),
(7, 'LAP-001', 'MacBook Air M3', 'macbook-air-m3', 'Apple MacBook Air with M3 chip, 13.6" Liquid Retina display, 18hr battery.', 'MacBook Air 13" M3 8GB/256GB - Midnight', 114900.00, NULL, 78000.00, 1240, '304.1 x 215 x 11.3 mm', TRUE, TRUE, 'MacBook Air M3 - Apple Official', 'Latest MacBook Air with M3 chip'),
(7, 'LAP-002', 'Dell XPS 14', 'dell-xps-14', 'Dell XPS 14 with Intel Core Ultra 7, 3.2K OLED touch display.', 'Dell XPS 14 9440 - Platinum Silver', 149990.00, 139990.00, 105000.00, 1680, '320 x 216 x 18.5 mm', TRUE, FALSE, 'Dell XPS 14 - Premium Laptop', 'Dell XPS 14 with Intel Core Ultra'),
(2, 'CLT-001', 'Levi\'s 501 Original Fit Jeans', 'levis-501-original-fit-jeans', 'Classic straight fit jeans with signature button fly.', 'Levi\'s 501 Original Fit - Dark Indigo', 3499.00, 2799.00, 1200.00, 450, 'Waist 32 x Length 32', TRUE, TRUE, 'Levi\'s 501 Jeans - Original Fit', 'Authentic Levi\'s 501 jeans at best price'),
(2, 'CLT-002', 'Nike Dri-FIT Running T-Shirt', 'nike-dri-fit-running-tshirt', 'Lightweight, breathable running shirt with sweat-wicking technology.', 'Nike Dri-FIT Men\'s Running T-Shirt - Black', 1995.00, 1599.00, 600.00, 120, 'Standard Fit', TRUE, FALSE, 'Nike Running T-Shirt - Dri-FIT', 'Nike Dri-FIT running t-shirt for men'),
(3, 'HKT-001', 'Instant Pot Duo 7-in-1', 'instant-pot-duo-7-in-1', '7-in-1 electric pressure cooker: pressure cook, slow cook, rice cooker, steamer, sauté, yogurt maker, warmer.', 'Instant Pot Duo 7-in-1 6 Quart - Stainless Steel', 8999.00, 7499.00, 4500.00, 5200, '33 x 30.5 x 31.8 cm', TRUE, TRUE, 'Instant Pot Duo - 7-in-1 Cooker', 'Instant Pot Duo 7-in-1 electric pressure cooker'),
(3, 'HKT-002', 'Dyson V15 Detect Vacuum', 'dyson-v15-detect-vacuum', 'Intelligent cordless vacuum with laser dust detection and LCD screen.', 'Dyson V15 Detect Absolute - Yellow/Nickel', 52900.00, NULL, 35000.00, 3100, '25.6 x 9.8 x 42.3 cm', TRUE, FALSE, 'Dyson V15 Detect - Cordless Vacuum', 'Dyson V15 Detect laser vacuum cleaner'),
(4, 'BOK-001', 'Atomic Habits by James Clear', 'atomic-habits-james-clear', 'International bestseller on building good habits and breaking bad ones.', 'Atomic Habits - Paperback Edition', 499.00, 399.00, 180.00, 300, '13.5 x 2.5 x 21.6 cm', TRUE, TRUE, 'Atomic Habits Book - James Clear', 'Buy Atomic Habits by James Clear online'),
(4, 'BOK-002', 'The Psychology of Money', 'psychology-of-money-morgan-housel', 'Timeless lessons on wealth, greed, and happiness.', 'The Psychology of Money - Hardcover', 599.00, 479.00, 220.00, 350, '14.6 x 2.8 x 22.2 cm', TRUE, FALSE, 'Psychology of Money - Morgan Housel', 'The Psychology of Money book online'),
(5, 'SPT-001', 'Yonex Astrox 77 Badminton Racket', 'yonex-astrox-77-badminton-racket', 'Head-heavy attacking racket for advanced players.', 'Yonex Astrox 77 - Dark Navy', 12990.00, 10990.00, 6500.00, 88, '675 mm length', TRUE, TRUE, 'Yonex Astrox 77 - Badminton Racket', 'Yonex Astrox 77 badminton racket online'),
(5, 'SPT-002', 'Adidas Ultraboost 23 Running Shoes', 'adidas-ultraboost-23-running-shoes', 'Responsive running shoes with Boost midsole and Primeknit upper.', 'Adidas Ultraboost 23 - Core Black', 15999.00, 13999.00, 7500.00, 310, 'UK 9 / US 10', TRUE, FALSE, 'Adidas Ultraboost 23 - Running Shoes', 'Adidas Ultraboost 23 running shoes'),
(1, 'ELC-001', 'Sony WH-1000XM5 Headphones', 'sony-wh-1000xm5-headphones', 'Industry-leading noise canceling wireless headphones with 30hr battery.', 'Sony WH-1000XM5 - Midnight Blue', 29990.00, 26990.00, 18000.00, 250, 'Folded: 21.5 x 16 x 7.5 cm', TRUE, TRUE, 'Sony WH-1000XM5 - Noise Canceling', 'Sony WH-1000XM5 wireless headphones'),
(1, 'ELC-002', 'Apple Watch Series 9', 'apple-watch-series-9', 'Latest Apple Watch with S9 chip, Double Tap gesture, brighter display.', 'Apple Watch Series 9 45mm GPS - Midnight Aluminum', 41900.00, NULL, 28000.00, 52, '45 x 38 x 10.7 mm', TRUE, FALSE, 'Apple Watch Series 9 - Official', 'Apple Watch Series 9 with S9 chip'),
(2, 'CLT-003', 'The North Face Puffer Jacket', 'north-face-puffer-jacket', 'Water-resistant down jacket with 700-fill recycled down.', 'The North Face Nuptse Jacket - TNF Black', 18999.00, 15999.00, 9500.00, 650, 'Regular Fit', TRUE, FALSE, 'North Face Puffer Jacket - Nuptse', 'The North Face Nuptse down jacket');

-- ----------------------------------------------------------------------------
-- Product Images (1 per product as primary)
-- ----------------------------------------------------------------------------
INSERT INTO `product_images` (`product_id`, `image_url`, `alt_text`, `is_primary`, `display_order`) VALUES
(1, '/images/products/iphone-15-pro-primary.jpg', 'iPhone 15 Pro Titanium Blue', TRUE, 1),
(2, '/images/products/galaxy-s24-ultra-primary.jpg', 'Galaxy S24 Ultra Titanium Gray', TRUE, 1),
(3, '/images/products/macbook-air-m3-primary.jpg', 'MacBook Air M3 Midnight', TRUE, 1),
(4, '/images/products/dell-xps14-primary.jpg', 'Dell XPS 14 Platinum Silver', TRUE, 1),
(5, '/images/products/levis-501-primary.jpg', 'Levi\'s 501 Dark Indigo', TRUE, 1),
(6, '/images/products/nike-dri-fit-primary.jpg', 'Nike Dri-FIT Black', TRUE, 1),
(7, '/images/products/instant-pot-primary.jpg', 'Instant Pot Duo Stainless Steel', TRUE, 1),
(8, '/images/products/dyson-v15-primary.jpg', 'Dyson V15 Detect Yellow/Nickel', TRUE, 1),
(9, '/images/products/atomic-habits-primary.jpg', 'Atomic Habits Paperback', TRUE, 1),
(10, '/images/products/psychology-money-primary.jpg', 'Psychology of Money Hardcover', TRUE, 1),
(11, '/images/products/yonex-astrox77-primary.jpg', 'Yonex Astrox 77 Dark Navy', TRUE, 1),
(12, '/images/products/adidas-ultraboost23-primary.jpg', 'Adidas Ultraboost 23 Core Black', TRUE, 1),
(13, '/images/products/sony-wh1000xm5-primary.jpg', 'Sony WH-1000XM5 Midnight Blue', TRUE, 1),
(14, '/images/products/apple-watch-s9-primary.jpg', 'Apple Watch Series 9 Midnight', TRUE, 1),
(15, '/images/products/north-face-nuptse-primary.jpg', 'North Face Nuptse TNF Black', TRUE, 1);

-- ----------------------------------------------------------------------------
-- Inventory (quantities reflect current stock before cart reservations)
-- ----------------------------------------------------------------------------
INSERT INTO `inventory` (`product_id`, `quantity`, `reserved_quantity`, `low_stock_threshold`, `track_inventory`, `last_restocked_at`) VALUES
(1, 25, 0, 3, TRUE, '2026-01-15 10:00:00'),
(2, 30, 0, 3, TRUE, '2026-01-15 10:00:00'),
(3, 15, 0, 2, TRUE, '2026-01-15 10:00:00'),
(4, 20, 0, 2, TRUE, '2026-01-15 10:00:00'),
(5, 100, 0, 10, TRUE, '2026-01-15 10:00:00'),
(6, 80, 0, 10, TRUE, '2026-01-15 10:00:00'),
(7, 40, 0, 5, TRUE, '2026-01-15 10:00:00'),
(8, 12, 0, 2, TRUE, '2026-01-15 10:00:00'),
(9, 200, 0, 20, TRUE, '2026-01-15 10:00:00'),
(10, 150, 0, 15, TRUE, '2026-01-15 10:00:00'),
(11, 35, 0, 5, TRUE, '2026-01-15 10:00:00'),
(12, 60, 0, 8, TRUE, '2026-01-15 10:00:00'),
(13, 45, 0, 5, TRUE, '2026-01-15 10:00:00'),
(14, 50, 0, 5, TRUE, '2026-01-15 10:00:00'),
(15, 25, 0, 3, TRUE, '2026-01-15 10:00:00');

-- ----------------------------------------------------------------------------
-- Addresses (2 per customer = 8 total)
-- ----------------------------------------------------------------------------
INSERT INTO `addresses` (`user_id`, `type`, `full_name`, `phone`, `address_line1`, `address_line2`, `city`, `state`, `postal_code`, `country`, `is_default`) VALUES
(2, 'shipping', 'John Doe', '9876543211', '123 MG Road', 'Apartment 4B', 'Bangalore', 'Karnataka', '560001', 'India', TRUE),
(2, 'billing', 'John Doe', '9876543211', '123 MG Road', 'Apartment 4B', 'Bangalore', 'Karnataka', '560001', 'India', TRUE),
(3, 'shipping', 'Jane Smith', '9876543212', '456 Park Street', 'Flat 12A', 'Mumbai', 'Maharashtra', '400001', 'India', TRUE),
(3, 'billing', 'Jane Smith', '9876543212', '789 Corporate Tower', 'Office 301', 'Mumbai', 'Maharashtra', '400021', 'India', FALSE),
(4, 'shipping', 'Bob Wilson', '9876543213', '789 Lake View', 'Villa 7', 'Hyderabad', 'Telangana', '500001', 'India', TRUE),
(4, 'billing', 'Bob Wilson', '9876543213', '789 Lake View', 'Villa 7', 'Hyderabad', 'Telangana', '500001', 'India', TRUE),
(5, 'shipping', 'Alice Brown', '9876543214', '321 Hill Top', 'Bungalow 3', 'Pune', 'Maharashtra', '411001', 'India', TRUE),
(5, 'billing', 'Alice Brown', '9876543214', '321 Hill Top', 'Bungalow 3', 'Pune', 'Maharashtra', '411001', 'India', TRUE);

-- ----------------------------------------------------------------------------
-- Carts (one per customer)
-- ----------------------------------------------------------------------------
INSERT INTO `carts` (`user_id`, `session_token`, `expires_at`) VALUES
(2, 'sess_john_abc123', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(3, 'sess_jane_def456', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(4, 'sess_bob_ghi789', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(5, 'sess_alice_jkl012', DATE_ADD(NOW(), INTERVAL 30 DAY));

-- ----------------------------------------------------------------------------
-- Cart Items (triggers will reserve inventory – all quantities within available stock)
-- ----------------------------------------------------------------------------
INSERT INTO `cart_items` (`cart_id`, `product_id`, `quantity`, `unit_price`) VALUES
(1, 5, 2, 2799.00),
(1, 9, 1, 399.00),
(2, 1, 1, 129900.00),
(2, 13, 1, 26990.00),
(3, 7, 1, 7499.00),
(3, 10, 2, 479.00),
(4, 3, 1, 114900.00),
(4, 12, 1, 13999.00);

-- ----------------------------------------------------------------------------
-- Orders (5 orders)
-- ----------------------------------------------------------------------------
INSERT INTO `orders` (
    `order_number`, `user_id`, `status`, `payment_status`,
    `subtotal`, `tax_amount`, `shipping_amount`, `discount_amount`, `total_amount`,
    `shipping_address_id`, `billing_address_id`,
    `shipping_address_snapshot`, `billing_address_snapshot`,
    `notes`, `coupon_id`
) VALUES
('ORD-20240115-001234', 2, 'delivered', 'paid',
 3198.00, 575.64, 0.00, 0.00, 3773.64,
 1, 2,
 JSON_OBJECT('full_name','John Doe','phone','9876543211','address_line1','123 MG Road','address_line2','Apartment 4B','city','Bangalore','state','Karnataka','postal_code','560001','country','India'),
 JSON_OBJECT('full_name','John Doe','phone','9876543211','address_line1','123 MG Road','address_line2','Apartment 4B','city','Bangalore','state','Karnataka','postal_code','560001','country','India'),
 'Please deliver before 6 PM', NULL),
('ORD-20240116-002345', 3, 'shipped', 'paid',
 156890.00, 28240.20, 0.00, 0.00, 185130.20,
 3, 4,
 JSON_OBJECT('full_name','Jane Smith','phone','9876543212','address_line1','456 Park Street','address_line2','Flat 12A','city','Mumbai','state','Maharashtra','postal_code','400001','country','India'),
 JSON_OBJECT('full_name','Jane Smith','phone','9876543212','address_line1','789 Corporate Tower','address_line2','Office 301','city','Mumbai','state','Maharashtra','postal_code','400021','country','India'),
 'Gift wrap requested', NULL),
('ORD-20240117-003456', 4, 'processing', 'paid',
 8457.00, 1522.26, 50.00, 0.00, 10029.26,
 5, 6,
 JSON_OBJECT('full_name','Bob Wilson','phone','9876543213','address_line1','789 Lake View','address_line2','Villa 7','city','Hyderabad','state','Telangana','postal_code','500001','country','India'),
 JSON_OBJECT('full_name','Bob Wilson','phone','9876543213','address_line1','789 Lake View','address_line2','Villa 7','city','Hyderabad','state','Telangana','postal_code','500001','country','India'),
 NULL, NULL),
('ORD-20240118-004567', 5, 'confirmed', 'paid',
 128899.00, 23201.82, 0.00, 500.00, 151600.82,
 7, 8,
 JSON_OBJECT('full_name','Alice Brown','phone','9876543214','address_line1','321 Hill Top','address_line2','Bungalow 3','city','Pune','state','Maharashtra','postal_code','411001','country','India'),
 JSON_OBJECT('full_name','Alice Brown','phone','9876543214','address_line1','321 Hill Top','address_line2','Bungalow 3','city','Pune','state','Maharashtra','postal_code','411001','country','India'),
 'Leave at reception', 1),
('ORD-20240119-005678', 2, 'cancelled', 'refunded',
 24989.00, 4498.02, 0.00, 0.00, 29487.02,
 1, 2,
 JSON_OBJECT('full_name','John Doe','phone','9876543211','address_line1','123 MG Road','address_line2','Apartment 4B','city','Bangalore','state','Karnataka','postal_code','560001','country','India'),
 JSON_OBJECT('full_name','John Doe','phone','9876543211','address_line1','123 MG Road','address_line2','Apartment 4B','city','Bangalore','state','Karnataka','postal_code','560001','country','India'),
 'Customer requested cancellation', NULL);

-- ----------------------------------------------------------------------------
-- Order Items
-- ----------------------------------------------------------------------------
INSERT INTO `order_items` (`order_id`, `product_id`, `quantity`, `unit_price`, `total_price`, `product_name_snapshot`, `product_sku_snapshot`) VALUES
(1, 5, 2, 2799.00, 5598.00, 'Levi\'s 501 Original Fit Jeans', 'CLT-001'),
(1, 9, 1, 399.00, 399.00, 'Atomic Habits by James Clear', 'BOK-001'),
(2, 1, 1, 129900.00, 129900.00, 'iPhone 15 Pro', 'PHN-001'),
(2, 13, 1, 26990.00, 26990.00, 'Sony WH-1000XM5 Headphones', 'ELC-001'),
(3, 7, 1, 7499.00, 7499.00, 'Instant Pot Duo 7-in-1', 'HKT-001'),
(3, 10, 2, 479.00, 958.00, 'The Psychology of Money', 'BOK-002'),
(4, 3, 1, 114900.00, 114900.00, 'MacBook Air M3', 'LAP-001'),
(4, 12, 1, 13999.00, 13999.00, 'Adidas Ultraboost 23 Running Shoes', 'SPT-002'),
(5, 12, 1, 13999.00, 13999.00, 'Adidas Ultraboost 23 Running Shoes', 'SPT-002'),
(5, 11, 1, 10990.00, 10990.00, 'Yonex Astrox 77 Badminton Racket', 'SPT-001');

-- ----------------------------------------------------------------------------
-- Payments
-- ----------------------------------------------------------------------------
INSERT INTO `payments` (`order_id`, `payment_method`, `transaction_id`, `amount`, `status`, `gateway_response`, `paid_at`, `refunded_at`, `refund_amount`) VALUES
(1, 'upi', 'UPI_20240115_001234', 3773.64, 'completed', '{"gateway":"razorpay","status":"captured"}', '2024-01-15 14:30:00', NULL, 0.00),
(2, 'card', 'CARD_20240116_002345', 185130.20, 'completed', '{"gateway":"stripe","status":"succeeded"}', '2024-01-16 10:15:00', NULL, 0.00),
(3, 'netbanking', 'NB_20240117_003456', 10029.26, 'completed', '{"gateway":"payu","status":"success"}', '2024-01-17 16:45:00', NULL, 0.00),
(4, 'wallet', 'WALLET_20240118_004567', 151600.82, 'completed', '{"gateway":"phonepe","status":"completed"}', '2024-01-18 11:20:00', NULL, 0.00),
(5, 'cod', 'COD_20240119_005678', 29487.02, 'refunded', '{"gateway":"manual","status":"refunded"}', '2024-01-19 09:00:00', '2024-01-20 10:30:00', 29487.02);

-- ----------------------------------------------------------------------------
-- Shipments
-- ----------------------------------------------------------------------------
INSERT INTO `shipments` (`order_id`, `tracking_number`, `carrier`, `status`, `shipped_at`, `estimated_delivery`, `delivered_at`, `shipping_address_snapshot`, `notes`) VALUES
(1, 'DELH123456789', 'Delhivery', 'delivered', '2024-01-15 16:00:00', '2024-01-17', '2024-01-17 11:30:00',
 JSON_OBJECT('full_name','John Doe','phone','9876543211','address_line1','123 MG Road','address_line2','Apartment 4B','city','Bangalore','state','Karnataka','postal_code','560001','country','India'),
 'Delivered to customer'),
(2, 'BLUE987654321', 'Blue Dart', 'in_transit', '2024-01-16 14:00:00', '2024-01-18', NULL,
 JSON_OBJECT('full_name','Jane Smith','phone','9876543212','address_line1','456 Park Street','address_line2','Flat 12A','city','Mumbai','state','Maharashtra','postal_code','400001','country','India'),
 'Out for delivery'),
(3, 'XPRS555666777', 'XpressBees', 'picked_up', '2024-01-17 18:00:00', '2024-01-19', NULL,
 JSON_OBJECT('full_name','Bob Wilson','phone','9876543213','address_line1','789 Lake View','address_line2','Villa 7','city','Hyderabad','state','Telangana','postal_code','500001','country','India'),
 'Package picked up'),
(4, NULL, NULL, 'pending', NULL, NULL, NULL,
 JSON_OBJECT('full_name','Alice Brown','phone','9876543214','address_line1','321 Hill Top','address_line2','Bungalow 3','city','Pune','state','Maharashtra','postal_code','411001','country','India'),
 'Awaiting pickup'),
(5, NULL, NULL, 'cancelled', NULL, NULL, NULL,
 JSON_OBJECT('full_name','John Doe','phone','9876543211','address_line1','123 MG Road','address_line2','Apartment 4B','city','Bangalore','state','Karnataka','postal_code','560001','country','India'),
 'Order cancelled before shipment');

-- ----------------------------------------------------------------------------
-- Reviews (linked to actual order_items via order_item_id)
-- order_item_id 1-10 correspond to order_items above
-- ----------------------------------------------------------------------------
INSERT INTO `reviews` (`product_id`, `user_id`, `order_item_id`, `rating`, `title`, `comment`, `is_verified_purchase`, `is_approved`, `helpful_count`) VALUES
(5, 2, 1, 5, 'Perfect fit!', 'The Levi\'s 501 fits exactly as expected. Great quality denim.', TRUE, TRUE, 12),
(9, 2, 2, 4, 'Life changing book', 'Atomic Habits really changed how I think about habits. Highly recommended.', TRUE, TRUE, 8),
(1, 3, 3, 5, 'Best phone ever', 'iPhone 15 Pro is incredible. Camera is amazing, battery lasts all day.', TRUE, TRUE, 25),
(13, 3, 4, 5, 'Amazing noise cancellation', 'Sony XM5 blocks everything. Comfortable for long flights.', TRUE, TRUE, 15),
(7, 4, 5, 4, 'Great pressure cooker', 'Instant Pot makes cooking so easy. 7 functions in one.', TRUE, TRUE, 6),
(10, 4, 6, 5, 'Must read for investors', 'Psychology of Money changed my perspective on wealth.', TRUE, TRUE, 10),
(3, 5, 7, 5, 'Incredible performance', 'M3 chip is blazing fast. Battery life is insane - 18+ hours real usage.', TRUE, TRUE, 18),
(12, 5, 8, 4, 'Super comfortable', 'Ultraboost 23 is the most comfortable running shoe I\'ve owned.', TRUE, TRUE, 7);

-- ----------------------------------------------------------------------------
-- Wishlist entries
-- ----------------------------------------------------------------------------
INSERT INTO `wishlists` (`user_id`, `product_id`) VALUES
(2, 1), (2, 3),
(3, 2), (3, 8),
(4, 4), (4, 11),
(5, 14), (5, 15);

-- ============================================================================
-- TEST QUERIES (safe to run after setup)
-- ============================================================================

-- Test 1: Verify all tables exist
SHOW TABLES;

-- Test 2: Verify row counts for all 15 tables
SELECT 'users' AS table_name, COUNT(*) AS count FROM users UNION ALL
SELECT 'categories', COUNT(*) FROM categories UNION ALL
SELECT 'coupons', COUNT(*) FROM coupons UNION ALL
SELECT 'products', COUNT(*) FROM products UNION ALL
SELECT 'product_images', COUNT(*) FROM product_images UNION ALL
SELECT 'inventory', COUNT(*) FROM inventory UNION ALL
SELECT 'addresses', COUNT(*) FROM addresses UNION ALL
SELECT 'carts', COUNT(*) FROM carts UNION ALL
SELECT 'cart_items', COUNT(*) FROM cart_items UNION ALL
SELECT 'orders', COUNT(*) FROM orders UNION ALL
SELECT 'order_items', COUNT(*) FROM order_items UNION ALL
SELECT 'payments', COUNT(*) FROM payments UNION ALL
SELECT 'shipments', COUNT(*) FROM shipments UNION ALL
SELECT 'reviews', COUNT(*) FROM reviews UNION ALL
SELECT 'wishlists', COUNT(*) FROM wishlists;

-- Test 3: Verify product catalog view
SELECT product_id, name, effective_price, available_quantity, is_low_stock
  FROM v_product_catalog
 ORDER BY is_low_stock DESC, effective_price DESC
 LIMIT 10;

-- Test 4: Verify order summary view
SELECT order_number, status, payment_status, total_amount, item_count, shipment_status
  FROM v_order_summary;

-- Test 5: Verify low stock view
SELECT * FROM v_low_stock;

-- Test 6: Verify customer lifetime value (FIXED COUNT)
SELECT * FROM v_customer_lifetime_value;

-- Test 7: Verify sales by category
SELECT * FROM v_sales_by_category;

-- Test 8: Test fn_get_available_stock
SELECT fn_get_available_stock(1) AS iphone_stock;

-- Test 9: Test fn_calculate_order_total
SELECT fn_calculate_order_total(10000.00, 0.18, 50.00, 500.00) AS total;

-- Test 10: Test fn_is_coupon_valid (must return TRUE for WELCOME10)
SELECT fn_is_coupon_valid('WELCOME10', 2, 5000.00) AS welcome10_valid;
SELECT fn_is_coupon_valid('FLAT500', 2, 5000.00) AS flat500_valid;
SELECT fn_is_coupon_valid('INVALID', 2, 5000.00) AS invalid_coupon;

-- Test 11: Verify triggers work - check inventory after cart items inserted (reserved should reflect cart)
SELECT p.name, i.quantity, i.reserved_quantity, i.available_quantity
  FROM inventory i
  JOIN products p ON p.product_id = i.product_id
 WHERE i.product_id IN (1, 3, 5, 7, 9, 10, 12, 13);

-- Test 12: Verify foreign key integrity
SELECT TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
 WHERE TABLE_SCHEMA = 'shopsphere' AND REFERENCED_TABLE_NAME IS NOT NULL
 ORDER BY TABLE_NAME, ORDINAL_POSITION;

-- Test 13: Verify CHECK constraints (MySQL 8 stores CHECK in CHECK_CONSTRAINTS)
SELECT CONSTRAINT_NAME, CHECK_CLAUSE
  FROM INFORMATION_SCHEMA.CHECK_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = 'shopsphere'
 ORDER BY CONSTRAINT_NAME;

-- Test 14: Verify virtual column available_quantity
SELECT COLUMN_NAME, COLUMN_TYPE, EXTRA, GENERATION_EXPRESSION
  FROM INFORMATION_SCHEMA.COLUMNS
 WHERE TABLE_SCHEMA = 'shopsphere' AND TABLE_NAME = 'inventory' AND COLUMN_NAME = 'available_quantity';

-- Test 15: Complex JOIN query (INNER + LEFT JOINs)
SELECT
    o.order_number,
    u.full_name AS customer,
    o.status,
    o.payment_status,
    o.total_amount,
    oi.product_name_snapshot,
    oi.quantity,
    oi.unit_price,
    oi.total_price,
    p.name AS current_product_name,
    c.name AS category,
    s.tracking_number,
    s.status AS shipment_status,
    r.rating,
    r.title AS review_title
FROM orders o
INNER JOIN users u ON u.user_id = o.user_id
INNER JOIN order_items oi ON oi.order_id = o.order_id
INNER JOIN products p ON p.product_id = oi.product_id
INNER JOIN categories c ON c.category_id = p.category_id
LEFT JOIN shipments s ON s.order_id = o.order_id
LEFT JOIN reviews r ON r.order_item_id = oi.order_item_id
WHERE o.order_id = 1;

-- Test 16: GROUP BY + HAVING example (categories with revenue > 10000)
SELECT c.name AS category_name, SUM(oi.total_price) AS revenue
  FROM categories c
  INNER JOIN products p ON p.category_id = c.category_id
  INNER JOIN order_items oi ON oi.product_id = p.product_id
  INNER JOIN orders o ON o.order_id = oi.order_id
 WHERE o.payment_status = 'paid'
 GROUP BY c.category_id, c.name
HAVING revenue > 10000
 ORDER BY revenue DESC;

-- Test 17: Subquery example (products priced above category average)
SELECT p.name, p.base_price, c.name AS category,
       (SELECT AVG(base_price) FROM products WHERE category_id = c.category_id) AS category_avg_price
  FROM products p
  INNER JOIN categories c ON c.category_id = p.category_id
 WHERE p.base_price > (SELECT AVG(base_price) FROM products WHERE category_id = c.category_id)
 ORDER BY p.base_price DESC;

-- Test 18: Transaction test – successful checkout simulation
-- Uncomment to run (will create a new order and clear cart for user 2):
-- CALL sp_checkout(2, 1, 2, NULL, 'Test order via sp_checkout', @oid, @onum);
-- SELECT @oid AS order_id, @onum AS order_number;
-- SELECT * FROM orders WHERE order_id = @oid;
-- SELECT * FROM order_items WHERE order_id = @oid;

-- Test 19: Inventory validation – INSERT trigger correctly rejects excessive quantity
-- Uncomment to verify SIGNAL is raised (expected error: Insufficient stock for product 5)
-- INSERT INTO cart_items (cart_id, product_id, quantity, unit_price) VALUES (1, 5, 1000, 2799.00);

-- Test 20: Inventory validation – UPDATE trigger correctly rejects excessive quantity
-- Uncomment to verify SIGNAL is raised
-- UPDATE cart_items SET quantity = 1000 WHERE cart_id = 1 AND product_id = 5;

-- ============================================================================
-- ROLLBACK DEMONSTRATION (commented out – does not run on script execution)
-- ============================================================================
/*
-- This test demonstrates atomic rollback: if checkout fails, no order is created
-- and inventory remains unchanged (no manual restore needed).

-- BEFORE state
-- SELECT 'BEFORE' AS stage, product_id, quantity, reserved_quantity, available_quantity FROM inventory WHERE product_id = 5;
-- SELECT COUNT(*) AS orders_before FROM orders;

-- START TRANSACTION;
-- -- Within this transaction, artificially create a reservation mismatch (will be rolled back)
-- -- Note: This UPDATE is part of the outer transaction and will be undone by ROLLBACK
-- UPDATE inventory SET reserved_quantity = 0 WHERE product_id = 5;
-- -- Now cart 1 contains 2 units of product 5, but inventory reserved_quantity is 0 (reservation broken).
-- -- Attempting checkout should fail with 'Insufficient reserved stock - reservation mismatch' and the procedure's EXIT HANDLER will ROLLBACK its inner transaction.
-- -- However, the outer UPDATE will also be rolled back by the outer ROLLBACK below, leaving inventory unchanged.
-- -- Simulate failure without calling sp_checkout (which has its own transaction):
-- INSERT INTO orders (order_number, user_id, status, payment_status, subtotal, tax_amount, shipping_amount, discount_amount, total_amount, shipping_address_id, billing_address_id, shipping_address_snapshot, billing_address_snapshot)
-- VALUES ('ORD-ROLLBACK-TEST', 2, 'pending', 'pending', 5598.00, 1007.64, 0, 0, 6605.64, 1, 2, JSON_OBJECT('test',1), JSON_OBJECT('test',1));
-- -- Force an error to trigger rollback (simulates insufficient stock detection)
-- SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Simulated insufficient stock - transaction will be rolled back';
-- COMMIT;

-- AFTER rollback verification (run after ROLLBACK):
-- SELECT 'AFTER_ROLLBACK' AS stage, product_id, quantity, reserved_quantity, available_quantity FROM inventory WHERE product_id = 5;
-- -- reserved_quantity should be back to 2 (original), not 0
-- SELECT COUNT(*) AS orders_after FROM orders WHERE order_number = 'ORD-ROLLBACK-TEST'; -- should be 0
-- SELECT COUNT(*) AS total_orders_after FROM orders; -- should equal orders_before
-- ROLLBACK; -- Ensures outer transaction is rolled back; inventory automatically restored, no manual UPDATE needed

-- ALTERNATIVE direct sp_checkout failure test (also commented):
-- -- Ensure cart 1 has valid items, then temporarily break reservation in outer transaction,
-- -- then call sp_checkout – it will FAIL and ROLLBACK internally (order not created, inventory unchanged within its transaction).
-- -- Because sp_checkout uses EXIT HANDLER with ROLLBACK; RESIGNAL, the caller sees the error and no partial order remains.
-- -- No manual inventory restore is needed beyond rolling back the outer transaction:
-- START TRANSACTION;
-- UPDATE inventory SET reserved_quantity = 0 WHERE product_id = 5; -- break reservation for cart qty 2
-- -- CALL sp_checkout(2, 1, 2, NULL, 'Should fail - insufficient stock', @oid_fail, @onum_fail); -- This will raise 'Insufficient reserved stock - reservation mismatch'
-- ROLLBACK; -- restores reserved_quantity to original, demonstrating automatic undo via ROLLBACK
*/

-- ============================================================================
-- END OF SCRIPT – All 15 tables, triggers, functions, procedures, views, and sample data loaded
-- ============================================================================

