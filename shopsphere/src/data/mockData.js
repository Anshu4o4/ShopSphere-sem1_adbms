// ShopSphere Mock Data - Mirrors MySQL schema from shopsphere_final.sql
// Every table structure matches the future MySQL tables for seamless Phase-4 integration

// USERS (users table)
export const users = [
  { user_id: 1, email: "admin@shopsphere.com", password_hash: "$2b$12$hash", full_name: "Admin User", phone: "9876543210", role: "admin", is_active: true, email_verified: true, created_at: "2024-01-01T08:00:00Z", updated_at: "2024-01-01T08:00:00Z" },
  { user_id: 2, email: "rahul.sharma@gmail.com", password_hash: "$2b$12$hash", full_name: "Rahul Sharma", phone: "9876501234", role: "customer", is_active: true, email_verified: true, created_at: "2024-02-15T10:30:00Z", updated_at: "2024-02-15T10:30:00Z" },
  { user_id: 3, email: "priya.patel@gmail.com", password_hash: "$2b$12$hash", full_name: "Priya Patel", phone: "9876501235", role: "customer", is_active: true, email_verified: true, created_at: "2024-03-10T09:00:00Z", updated_at: "2024-03-10T09:00:00Z" },
  { user_id: 4, email: "arjun.mehta@gmail.com", password_hash: "$2b$12$hash", full_name: "Arjun Mehta", phone: "9876501236", role: "customer", is_active: true, email_verified: false, created_at: "2024-04-05T14:20:00Z", updated_at: "2024-04-05T14:20:00Z" },
  { user_id: 5, email: "sneha.reddy@gmail.com", password_hash: "$2b$12$hash", full_name: "Sneha Reddy", phone: "9876501237", role: "customer", is_active: true, email_verified: true, created_at: "2024-05-20T11:00:00Z", updated_at: "2024-05-20T11:00:00Z" },
  { user_id: 6, email: "vikram.singh@gmail.com", password_hash: "$2b$12$hash", full_name: "Vikram Singh", phone: "9876501238", role: "customer", is_active: false, email_verified: true, created_at: "2024-06-11T16:45:00Z", updated_at: "2024-06-11T16:45:00Z" },
  { user_id: 7, email: "ananya.gupta@gmail.com", password_hash: "$2b$12$hash", full_name: "Ananya Gupta", phone: "9876501239", role: "customer", is_active: true, email_verified: true, created_at: "2024-07-02T09:15:00Z", updated_at: "2024-07-02T09:15:00Z" },
];

export const currentUser = users[1]; // Rahul Sharma as logged-in mock user

// CATEGORIES (categories table)
export const categories = [
  { category_id: 1, name: "Electronics", slug: "electronics", description: "Latest gadgets and electronic devices", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&q=80", is_active: true, display_order: 1, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { category_id: 2, name: "Fashion", slug: "fashion", description: "Trending apparel and accessories", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&q=80", is_active: true, display_order: 2, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { category_id: 3, name: "Home & Living", slug: "home-living", description: "Decor, furniture and home essentials", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80", is_active: true, display_order: 3, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { category_id: 4, name: "Beauty", slug: "beauty", description: "Skincare, makeup and personal care", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80", is_active: true, display_order: 4, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { category_id: 5, name: "Sports", slug: "sports", description: "Sports gear and fitness equipment", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&q=80", is_active: true, display_order: 5, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { category_id: 6, name: "Books", slug: "books", description: "Books, stationery and learning", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80", is_active: true, display_order: 6, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { category_id: 7, name: "Toys", slug: "toys", description: "Toys and games for all ages", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80", is_active: true, display_order: 7, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { category_id: 8, name: "Groceries", slug: "groceries", description: "Daily essentials and groceries", parent_category_id: null, image_url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80", is_active: true, display_order: 8, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
];

// COUPONS (coupons table)
export const coupons = [
  { coupon_id: 1, code: "WELCOME20", description: "20% off on first order", discount_type: "percentage", discount_value: 20, min_order_amount: 999, max_discount_amount: 500, usage_limit: 1000, usage_count: 342, user_limit: 1, valid_from: "2024-01-01T00:00:00Z", valid_until: "2026-12-31T23:59:59Z", is_active: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { coupon_id: 2, code: "FLAT300", description: "Flat ₹300 off on orders above ₹1999", discount_type: "fixed", discount_value: 300, min_order_amount: 1999, max_discount_amount: null, usage_limit: 500, usage_count: 210, user_limit: 2, valid_from: "2024-01-01T00:00:00Z", valid_until: "2026-12-31T23:59:59Z", is_active: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { coupon_id: 3, code: "BIGSALE50", description: "50% off up to ₹1000", discount_type: "percentage", discount_value: 50, min_order_amount: 2999, max_discount_amount: 1000, usage_limit: 200, usage_count: 198, user_limit: 1, valid_from: "2024-01-01T00:00:00Z", valid_until: "2026-12-31T23:59:59Z", is_active: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { coupon_id: 4, code: "FREESHIP", description: "Free shipping on all orders", discount_type: "fixed", discount_value: 50, min_order_amount: 499, max_discount_amount: null, usage_limit: null, usage_count: 890, user_limit: 5, valid_from: "2024-01-01T00:00:00Z", valid_until: "2026-12-31T23:59:59Z", is_active: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
];

// PRODUCTS (products table)
export const products = [
  { product_id: 1, category_id: 1, sku: "ELEC-SPH-001", name: "Wireless Noise-Cancelling Headphones", slug: "wireless-noise-cancelling-headphones", description: "Industry-leading active noise cancellation with 30-hour battery life. Premium comfort, crystal-clear calls and adaptive sound control. Perfect for travel, work and immersive listening.", short_description: "30h battery • Active noise cancellation • Premium comfort", base_price: 24999, sale_price: 18999, cost_price: 14000, weight_grams: 254, dimensions: "18x15x8 cm", is_active: true, is_featured: true, meta_title: "Wireless ANC Headphones", meta_description: "Premium wireless headphones", created_at: "2024-06-10T10:00:00Z", updated_at: "2024-06-10T10:00:00Z", rating: 4.7, review_count: 3421 },
  { product_id: 2, category_id: 1, sku: "ELEC-SPH-002", name: "Smart Watch Series 9 - 45mm", slug: "smart-watch-series-9-45mm", description: "Advanced health sensors, always-on retina display, GPS and water resistance up to 50m. Track workouts, heart rate and sleep with precision.", short_description: "Health sensors • GPS • 18h battery • Water resistant", base_price: 45999, sale_price: 41999, cost_price: 32000, weight_grams: 42, dimensions: "45x38x10.7 mm", is_active: true, is_featured: true, meta_title: "Smart Watch Series 9", meta_description: "Advanced smartwatch", created_at: "2024-07-15T10:00:00Z", updated_at: "2024-07-15T10:00:00Z", rating: 4.8, review_count: 5289 },
  { product_id: 3, category_id: 1, sku: "ELEC-SPH-003", name: "Ultra-Thin Laptop 14\" - 16GB/512GB", slug: "ultra-thin-laptop-14-16gb-512gb", description: "Powerful ultra-thin laptop with 14-inch 2.8K OLED display, 12th Gen Intel Core i7, 16GB RAM and 512GB SSD. All-day battery and fast charging.", short_description: "14\" OLED • i7 12th Gen • 16GB/512GB • 12h battery", base_price: 89999, sale_price: 74999, cost_price: 60000, weight_grams: 1390, dimensions: "31x22x1.5 cm", is_active: true, is_featured: true, meta_title: "Ultra-Thin Laptop", meta_description: "Premium laptop", created_at: "2024-05-20T10:00:00Z", updated_at: "2024-05-20T10:00:00Z", rating: 4.6, review_count: 892 },
  { product_id: 4, category_id: 2, sku: "FASH-SPH-001", name: "Men's Classic Oxford Sneakers", slug: "mens-classic-oxford-sneakers", description: "Handcrafted full-grain leather sneakers with cushioned insole and durable rubber outsole. Timeless design meets everyday comfort.", short_description: "Full-grain leather • Cushioned insole • Timeless design", base_price: 5999, sale_price: 3999, cost_price: 2500, weight_grams: 780, dimensions: null, is_active: true, is_featured: true, meta_title: "Oxford Sneakers", meta_description: "Leather sneakers", created_at: "2024-04-12T10:00:00Z", updated_at: "2024-04-12T10:00:00Z", rating: 4.4, review_count: 1245 },
  { product_id: 5, category_id: 2, sku: "FASH-SPH-002", name: "Women's Summer Linen Dress", slug: "womens-summer-linen-dress", description: "Breathable pure linen midi dress with relaxed fit, side pockets and adjustable waist tie. Sustainably made and perfect for summer.", short_description: "Pure linen • Relaxed fit • Sustainable • Side pockets", base_price: 4999, sale_price: 3499, cost_price: 2000, weight_grams: 320, dimensions: null, is_active: true, is_featured: false, meta_title: "Linen Dress", meta_description: "Summer dress", created_at: "2024-08-01T10:00:00Z", updated_at: "2024-08-01T10:00:00Z", rating: 4.5, review_count: 876 },
  { product_id: 6, category_id: 3, sku: "HOME-SPH-001", name: "Ceramic Vase Set - Minimalist Trio", slug: "ceramic-vase-set-minimalist-trio", description: "Set of 3 matte ceramic vases in neutral tones. Hand-finished, perfect for dried flowers, pampas or as standalone decor.", short_description: "Set of 3 • Matte ceramic • Hand-finished • Neutral tones", base_price: 2999, sale_price: 1999, cost_price: 1100, weight_grams: 1200, dimensions: "Varies", is_active: true, is_featured: true, meta_title: "Ceramic Vase Set", meta_description: "Decor vases", created_at: "2024-03-18T10:00:00Z", updated_at: "2024-03-18T10:00:00Z", rating: 4.6, review_count: 432 },
  { product_id: 7, category_id: 1, sku: "ELEC-SPH-004", name: "4K Action Camera - Waterproof", slug: "4k-action-camera-waterproof", description: "Shoot stunning 4K/60fps video with HyperSmooth stabilization. Waterproof to 33ft, voice control and ultra-wide lens.", short_description: "4K/60fps • Waterproof 33ft • HyperSmooth • Voice control", base_price: 34999, sale_price: 27999, cost_price: 21000, weight_grams: 116, dimensions: "6.2x4.4x3.3 cm", is_active: true, is_featured: false, meta_title: "4K Action Camera", meta_description: "Action camera", created_at: "2024-02-10T10:00:00Z", updated_at: "2024-02-10T10:00:00Z", rating: 4.3, review_count: 654 },
  { product_id: 8, category_id: 4, sku: "BEAU-SPH-001", name: "Vitamin C Brightening Serum 30ml", slug: "vitamin-c-brightening-serum-30ml", description: "Potent 20% vitamin C serum with hyaluronic acid and vitamin E. Brightens, evens tone and reduces dark spots in 2 weeks.", short_description: "20% Vitamin C • Hyaluronic acid • Brightens in 2 weeks", base_price: 1499, sale_price: 999, cost_price: 500, weight_grams: 80, dimensions: null, is_active: true, is_featured: false, meta_title: "Vitamin C Serum", meta_description: "Skincare serum", created_at: "2024-08-10T10:00:00Z", updated_at: "2024-08-10T10:00:00Z", rating: 4.7, review_count: 2891 },
  { product_id: 9, category_id: 5, sku: "SPOR-SPH-001", name: "Adjustable Dumbbell Set 20kg", slug: "adjustable-dumbbell-set-20kg", description: "Space-saving adjustable dumbbells from 2.5kg to 20kg with quick-change dial. Non-slip grip and compact storage tray.", short_description: "2.5-20kg • Quick dial • Non-slip • Space saving", base_price: 12999, sale_price: 9999, cost_price: 7000, weight_grams: 20000, dimensions: "40x20x20 cm", is_active: true, is_featured: false, meta_title: "Adjustable Dumbbells", meta_description: "Fitness equipment", created_at: "2024-01-25T10:00:00Z", updated_at: "2024-01-25T10:00:00Z", rating: 4.5, review_count: 543 },
  { product_id: 10, category_id: 2, sku: "FASH-SPH-003", name: "Leather Tote Bag - Tan", slug: "leather-tote-bag-tan", description: "Premium full-grain leather tote with spacious compartments, laptop sleeve and adjustable strap. Ages beautifully.", short_description: "Full-grain leather • Laptop sleeve • Adjustable strap", base_price: 7999, sale_price: 5999, cost_price: 3800, weight_grams: 650, dimensions: "35x28x14 cm", is_active: true, is_featured: true, meta_title: "Leather Tote", meta_description: "Tote bag", created_at: "2024-03-05T10:00:00Z", updated_at: "2024-03-05T10:00:00Z", rating: 4.6, review_count: 789 },
  { product_id: 11, category_id: 1, sku: "ELEC-SPH-005", name: "Wireless Earbuds Pro - ANC", slug: "wireless-earbuds-pro-anc", description: "True wireless earbuds with adaptive ANC, spatial audio and 30-hour case battery. Sweat and water resistant.", short_description: "Adaptive ANC • Spatial audio • 30h battery • IPX4", base_price: 19999, sale_price: 14999, cost_price: 10000, weight_grams: 55, dimensions: "6x6x3 cm", is_active: true, is_featured: true, meta_title: "Wireless Earbuds Pro", meta_description: "Earbuds", created_at: "2024-07-20T10:00:00Z", updated_at: "2024-07-20T10:00:00Z", rating: 4.8, review_count: 4123 },
  { product_id: 12, category_id: 3, sku: "HOME-SPH-002", name: "Bamboo Bedside Lamp - Warm Light", slug: "bamboo-bedside-lamp-warm-light", description: "Handcrafted bamboo lamp with warm dimmable LED. Creates cozy ambient lighting for bedroom or living room.", short_description: "Handcrafted bamboo • Dimmable warm LED • Ambient light", base_price: 3499, sale_price: 2499, cost_price: 1500, weight_grams: 950, dimensions: "22x22x38 cm", is_active: true, is_featured: false, meta_title: "Bamboo Lamp", meta_description: "Bedside lamp", created_at: "2024-02-28T10:00:00Z", updated_at: "2024-02-28T10:00:00Z", rating: 4.4, review_count: 321 },
  { product_id: 13, category_id: 6, sku: "BOOK-SPH-001", name: "Atomic Habits - James Clear", slug: "atomic-habits-james-clear", description: "International bestseller on building good habits and breaking bad ones. Practical strategies for everyday improvement.", short_description: "Bestseller • Self-help • 320 pages • Paperback", base_price: 599, sale_price: 399, cost_price: 250, weight_grams: 280, dimensions: "20x13x2 cm", is_active: true, is_featured: false, meta_title: "Atomic Habits", meta_description: "Book", created_at: "2024-01-10T10:00:00Z", updated_at: "2024-01-10T10:00:00Z", rating: 4.9, review_count: 9876 },
  { product_id: 14, category_id: 5, sku: "SPOR-SPH-002", name: "Yoga Mat - Extra Thick 6mm", slug: "yoga-mat-extra-thick-6mm", description: "Eco-friendly TPE yoga mat with 6mm cushioning, double-sided non-slip texture and carrying strap.", short_description: "6mm thick • Eco TPE • Non-slip • Carrying strap", base_price: 2499, sale_price: 1799, cost_price: 900, weight_grams: 900, dimensions: "183x61x0.6 cm", is_active: true, is_featured: false, meta_title: "Yoga Mat", meta_description: "Yoga mat", created_at: "2024-04-20T10:00:00Z", updated_at: "2024-04-20T10:00:00Z", rating: 4.5, review_count: 654 },
  { product_id: 15, category_id: 4, sku: "BEAU-SPH-002", name: "Matte Lipstick Set - 5 Shades", slug: "matte-lipstick-set-5-shades", description: "Long-lasting matte lipsticks in 5 universally flattering shades. Enriched with vitamin E and jojoba oil.", short_description: "5 shades • Long-lasting matte • Vitamin E • Jojoba", base_price: 1999, sale_price: 1299, cost_price: 700, weight_grams: 150, dimensions: null, is_active: true, is_featured: false, meta_title: "Lipstick Set", meta_description: "Makeup set", created_at: "2024-05-15T10:00:00Z", updated_at: "2024-05-15T10:00:00Z", rating: 4.3, review_count: 1123 },
  { product_id: 16, category_id: 1, sku: "ELEC-SPH-006", name: "Portable Bluetooth Speaker", slug: "portable-bluetooth-speaker", description: "Compact speaker with 20W stereo sound, 15h battery and IP67 waterproof rating. Perfect for outdoors.", short_description: "20W stereo • 15h battery • IP67 • Compact", base_price: 7999, sale_price: 4999, cost_price: 3000, weight_grams: 540, dimensions: "17x7x7 cm", is_active: true, is_featured: false, meta_title: "Bluetooth Speaker", meta_description: "Speaker", created_at: "2024-06-01T10:00:00Z", updated_at: "2024-06-01T10:00:00Z", rating: 4.6, review_count: 2109 },
  { product_id: 17, category_id: 2, sku: "FASH-SPH-004", name: "Men's Slim Fit Denim Jacket", slug: "mens-slim-fit-denim-jacket", description: "Classic slim fit denim jacket in mid-wash with button closure and chest pockets. Versatile layering essential.", short_description: "Slim fit • Mid-wash • Button closure • Chest pockets", base_price: 4499, sale_price: 2999, cost_price: 1800, weight_grams: 620, dimensions: null, is_active: true, is_featured: false, meta_title: "Denim Jacket", meta_description: "Jacket", created_at: "2024-03-22T10:00:00Z", updated_at: "2024-03-22T10:00:00Z", rating: 4.2, review_count: 432 },
  { product_id: 18, category_id: 3, sku: "HOME-SPH-003", name: "Scented Candle Collection - 3 Pack", slug: "scented-candle-collection-3-pack", description: "Soy wax candles with lavender, vanilla and sandalwood. 45h burn time each, hand-poured in amber jars.", short_description: "Soy wax • 3 fragrances • 45h burn • Amber jars", base_price: 1999, sale_price: 1499, cost_price: 800, weight_grams: 750, dimensions: null, is_active: true, is_featured: false, meta_title: "Scented Candles", meta_description: "Candles", created_at: "2024-02-14T10:00:00Z", updated_at: "2024-02-14T10:00:00Z", rating: 4.7, review_count: 876 },
  { product_id: 19, category_id: 7, sku: "TOYS-SPH-001", name: "Wooden Building Blocks - 100 Pieces", slug: "wooden-building-blocks-100-pieces", description: "Natural beech wood blocks in various shapes and colors. Encourages creativity and motor skills for ages 3+.", short_description: "100 pieces • Beech wood • Ages 3+ • Creative play", base_price: 2499, sale_price: 1799, cost_price: 1100, weight_grams: 1200, dimensions: "30x20x10 cm", is_active: true, is_featured: false, meta_title: "Building Blocks", meta_description: "Toys", created_at: "2024-01-30T10:00:00Z", updated_at: "2024-01-30T10:00:00Z", rating: 4.8, review_count: 765 },
  { product_id: 20, category_id: 8, sku: "GROC-SPH-001", name: "Organic Green Tea - 50 Tea Bags", slug: "organic-green-tea-50-tea-bags", description: "Premium organic green tea with delicate flavor and rich antioxidants. Individually wrapped tea bags.", short_description: "Organic • 50 bags • Antioxidant rich • Delicate flavor", base_price: 599, sale_price: 449, cost_price: 250, weight_grams: 200, dimensions: null, is_active: true, is_featured: false, meta_title: "Green Tea", meta_description: "Groceries", created_at: "2024-05-01T10:00:00Z", updated_at: "2024-05-01T10:00:00Z", rating: 4.4, review_count: 1234 },
  { product_id: 21, category_id: 1, sku: "ELEC-SPH-007", name: "Gaming Mechanical Keyboard RGB", slug: "gaming-mechanical-keyboard-rgb", description: "Mechanical keyboard with blue switches, per-key RGB and anti-ghosting. Dedicated media controls.", short_description: "Blue switches • Per-key RGB • Anti-ghosting • Media keys", base_price: 8999, sale_price: 6499, cost_price: 4200, weight_grams: 1100, dimensions: "44x13x3.5 cm", is_active: true, is_featured: false, meta_title: "Mechanical Keyboard", meta_description: "Gaming keyboard", created_at: "2024-08-15T10:00:00Z", updated_at: "2024-08-15T10:00:00Z", rating: 4.5, review_count: 987 },
  { product_id: 22, category_id: 1, sku: "ELEC-SPH-008", name: "Drone with 4K Camera - Foldable", slug: "drone-4k-camera-foldable", description: "Foldable drone with 4K camera, 3-axis gimbal and 30-min flight time. Follow-me and obstacle avoidance.", short_description: "4K camera • 3-axis gimbal • 30min flight • Foldable", base_price: 59999, sale_price: 44999, cost_price: 35000, weight_grams: 249, dimensions: "Folded 14x8x6 cm", is_active: true, is_featured: true, meta_title: "4K Drone", meta_description: "Drone", created_at: "2024-07-01T10:00:00Z", updated_at: "2024-07-01T10:00:00Z", rating: 4.4, review_count: 321 },
  { product_id: 23, category_id: 2, sku: "FASH-SPH-005", name: "Women's Oversized Hoodie - Charcoal", slug: "womens-oversized-hoodie-charcoal", description: "Cozy oversized hoodie in soft brushed fleece. Kangaroo pocket and ribbed cuffs for ultimate comfort.", short_description: "Brushed fleece • Oversized • Kangaroo pocket • Ribbed cuffs", base_price: 2999, sale_price: 1999, cost_price: 1200, weight_grams: 450, dimensions: null, is_active: true, is_featured: false, meta_title: "Oversized Hoodie", meta_description: "Hoodie", created_at: "2024-09-01T10:00:00Z", updated_at: "2024-09-01T10:00:00Z", rating: 4.6, review_count: 543 },
  { product_id: 24, category_id: 6, sku: "BOOK-SPH-002", name: "Design Psychology - Don Norman", slug: "design-psychology-don-norman", description: "Classic book on human-centered design and usability. Essential for designers and product thinkers.", short_description: "Design classic • Human-centered • 368 pages • Paperback", base_price: 799, sale_price: 599, cost_price: 350, weight_grams: 350, dimensions: "20x13x2 cm", is_active: true, is_featured: false, meta_title: "Design Psychology", meta_description: "Book", created_at: "2024-02-20T10:00:00Z", updated_at: "2024-02-20T10:00:00Z", rating: 4.8, review_count: 2100 },
];

// PRODUCT_IMAGES (product_images table)
export const productImages = [
  { image_id: 1, product_id: 1, image_url: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80", alt_text: "Headphones front view", is_primary: true, display_order: 0, created_at: "2024-06-10T10:00:00Z" },
  { image_id: 2, product_id: 2, image_url: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80", alt_text: "Smart watch", is_primary: true, display_order: 0, created_at: "2024-07-15T10:00:00Z" },
  { image_id: 3, product_id: 3, image_url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80", alt_text: "Laptop", is_primary: true, display_order: 0, created_at: "2024-05-20T10:00:00Z" },
  { image_id: 4, product_id: 4, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80", alt_text: "Sneakers", is_primary: true, display_order: 0, created_at: "2024-04-12T10:00:00Z" },
  { image_id: 5, product_id: 5, image_url: "https://images.unsplash.com/photo-1515372039744-f1fd71e2f1a3?w=800&q=80", alt_text: "Linen dress", is_primary: true, display_order: 0, created_at: "2024-08-01T10:00:00Z" },
  { image_id: 6, product_id: 6, image_url: "https://images.unsplash.com/photo-1578500354195-e6e55b658d4b?w=800&q=80", alt_text: "Vase set", is_primary: true, display_order: 0, created_at: "2024-03-18T10:00:00Z" },
  { image_id: 7, product_id: 7, image_url: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80", alt_text: "Action camera", is_primary: true, display_order: 0, created_at: "2024-02-10T10:00:00Z" },
  { image_id: 8, product_id: 8, image_url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80", alt_text: "Serum", is_primary: true, display_order: 0, created_at: "2024-08-10T10:00:00Z" },
  { image_id: 9, product_id: 9, image_url: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=80", alt_text: "Dumbbells", is_primary: true, display_order: 0, created_at: "2024-01-25T10:00:00Z" },
  { image_id: 10, product_id: 10, image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80", alt_text: "Tote bag", is_primary: true, display_order: 0, created_at: "2024-03-05T10:00:00Z" },
  { image_id: 11, product_id: 11, image_url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80", alt_text: "Earbuds", is_primary: true, display_order: 0, created_at: "2024-07-20T10:00:00Z" },
  { image_id: 12, product_id: 12, image_url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80", alt_text: "Bamboo lamp", is_primary: true, display_order: 0, created_at: "2024-02-28T10:00:00Z" },
  { image_id: 13, product_id: 13, image_url: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80", alt_text: "Atomic Habits book", is_primary: true, display_order: 0, created_at: "2024-01-10T10:00:00Z" },
  { image_id: 14, product_id: 14, image_url: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=800&q=80", alt_text: "Yoga mat", is_primary: true, display_order: 0, created_at: "2024-04-20T10:00:00Z" },
  { image_id: 15, product_id: 15, image_url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80", alt_text: "Lipstick set", is_primary: true, display_order: 0, created_at: "2024-05-15T10:00:00Z" },
  { image_id: 16, product_id: 16, image_url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80", alt_text: "Bluetooth speaker", is_primary: true, display_order: 0, created_at: "2024-06-01T10:00:00Z" },
  { image_id: 17, product_id: 17, image_url: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=800&q=80", alt_text: "Denim jacket", is_primary: true, display_order: 0, created_at: "2024-03-22T10:00:00Z" },
  { image_id: 18, product_id: 18, image_url: "https://images.unsplash.com/photo-1602874801023-9f95ad4f3c67?w=800&q=80", alt_text: "Candles", is_primary: true, display_order: 0, created_at: "2024-02-14T10:00:00Z" },
  { image_id: 19, product_id: 19, image_url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80", alt_text: "Building blocks", is_primary: true, display_order: 0, created_at: "2024-01-30T10:00:00Z" },
  { image_id: 20, product_id: 20, image_url: "https://images.unsplash.com/photo-1564890369478-c89ca64c94ea?w=800&q=80", alt_text: "Green tea", is_primary: true, display_order: 0, created_at: "2024-05-01T10:00:00Z" },
  { image_id: 21, product_id: 21, image_url: "https://images.unsplash.com/photo-1589578228447-e1a4e481c6c8?w=800&q=80", alt_text: "Mechanical keyboard", is_primary: true, display_order: 0, created_at: "2024-08-15T10:00:00Z" },
  { image_id: 22, product_id: 22, image_url: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80", alt_text: "Drone", is_primary: true, display_order: 0, created_at: "2024-07-01T10:00:00Z" },
  { image_id: 23, product_id: 23, image_url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80", alt_text: "Hoodie", is_primary: true, display_order: 0, created_at: "2024-09-01T10:00:00Z" },
  { image_id: 24, product_id: 24, image_url: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80", alt_text: "Design book", is_primary: true, display_order: 0, created_at: "2024-02-20T10:00:00Z" },
];

// Helper maps for images
const productImageMap = productImages.reduce((acc, img) => {
  if (!acc[img.product_id]) acc[img.product_id] = [];
  acc[img.product_id].push(img.image_url);
  return acc;
}, {});
export const getProductImages = (productId) => productImageMap[productId] || ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"];
export const getPrimaryImage = (productId) => (productImageMap[productId] && productImageMap[productId][0]) || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80";

// INVENTORY (inventory table)
export const inventory = [
  { product_id: 1, quantity: 120, reserved_quantity: 8, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-01T00:00:00Z", created_at: "2024-06-10T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 112 },
  { product_id: 2, quantity: 45, reserved_quantity: 5, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-15T00:00:00Z", created_at: "2024-07-15T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 40 },
  { product_id: 3, quantity: 30, reserved_quantity: 2, low_stock_threshold: 5, track_inventory: true, last_restocked_at: "2024-07-01T00:00:00Z", created_at: "2024-05-20T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 28 },
  { product_id: 4, quantity: 200, reserved_quantity: 15, low_stock_threshold: 20, track_inventory: true, last_restocked_at: "2024-08-10T00:00:00Z", created_at: "2024-04-12T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 185 },
  { product_id: 5, quantity: 85, reserved_quantity: 6, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-12T00:00:00Z", created_at: "2024-08-01T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 79 },
  { product_id: 6, quantity: 60, reserved_quantity: 3, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-07-20T00:00:00Z", created_at: "2024-03-18T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 57 },
  { product_id: 7, quantity: 3, reserved_quantity: 1, low_stock_threshold: 5, track_inventory: true, last_restocked_at: "2024-06-15T00:00:00Z", created_at: "2024-02-10T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 2 },
  { product_id: 8, quantity: 150, reserved_quantity: 12, low_stock_threshold: 15, track_inventory: true, last_restocked_at: "2024-08-18T00:00:00Z", created_at: "2024-08-10T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 138 },
  { product_id: 9, quantity: 0, reserved_quantity: 0, low_stock_threshold: 5, track_inventory: true, last_restocked_at: "2024-05-01T00:00:00Z", created_at: "2024-01-25T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 0 },
  { product_id: 10, quantity: 40, reserved_quantity: 4, low_stock_threshold: 8, track_inventory: true, last_restocked_at: "2024-07-25T00:00:00Z", created_at: "2024-03-05T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 36 },
  { product_id: 11, quantity: 95, reserved_quantity: 7, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-05T00:00:00Z", created_at: "2024-07-20T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 88 },
  { product_id: 12, quantity: 70, reserved_quantity: 2, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-07-10T00:00:00Z", created_at: "2024-02-28T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 68 },
  { product_id: 13, quantity: 300, reserved_quantity: 20, low_stock_threshold: 20, track_inventory: true, last_restocked_at: "2024-08-14T00:00:00Z", created_at: "2024-01-10T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 280 },
  { product_id: 14, quantity: 110, reserved_quantity: 5, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-08T00:00:00Z", created_at: "2024-04-20T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 105 },
  { product_id: 15, quantity: 65, reserved_quantity: 3, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-02T00:00:00Z", created_at: "2024-05-15T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 62 },
  { product_id: 16, quantity: 55, reserved_quantity: 4, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-07-30T00:00:00Z", created_at: "2024-06-01T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 51 },
  { product_id: 17, quantity: 4, reserved_quantity: 1, low_stock_threshold: 5, track_inventory: true, last_restocked_at: "2024-06-20T00:00:00Z", created_at: "2024-03-22T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 3 },
  { product_id: 18, quantity: 90, reserved_quantity: 6, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-11T00:00:00Z", created_at: "2024-02-14T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 84 },
  { product_id: 19, quantity: 75, reserved_quantity: 3, low_stock_threshold: 10, track_inventory: true, last_restocked_at: "2024-08-09T00:00:00Z", created_at: "2024-01-30T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 72 },
  { product_id: 20, quantity: 250, reserved_quantity: 10, low_stock_threshold: 20, track_inventory: true, last_restocked_at: "2024-08-16T00:00:00Z", created_at: "2024-05-01T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 240 },
  { product_id: 21, quantity: 35, reserved_quantity: 2, low_stock_threshold: 8, track_inventory: true, last_restocked_at: "2024-08-13T00:00:00Z", created_at: "2024-08-15T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 33 },
  { product_id: 22, quantity: 12, reserved_quantity: 2, low_stock_threshold: 5, track_inventory: true, last_restocked_at: "2024-07-05T00:00:00Z", created_at: "2024-07-01T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 10 },
  { product_id: 23, quantity: 100, reserved_quantity: 8, low_stock_threshold: 15, track_inventory: true, last_restocked_at: "2024-09-01T00:00:00Z", created_at: "2024-09-01T00:00:00Z", updated_at: "2024-09-01T00:00:00Z", available_quantity: 92 },
  { product_id: 24, quantity: 180, reserved_quantity: 9, low_stock_threshold: 15, track_inventory: true, last_restocked_at: "2024-08-07T00:00:00Z", created_at: "2024-02-20T00:00:00Z", updated_at: "2024-08-20T00:00:00Z", available_quantity: 171 },
];

// Helper to enrich products with category, inventory and image
export const getEnrichedProducts = () => products.map(p => {
  const cat = categories.find(c => c.category_id === p.category_id);
  const inv = inventory.find(i => i.product_id === p.product_id);
  return {
    ...p,
    category_name: cat?.name || "Unknown",
    category_slug: cat?.slug || "",
    primary_image: getPrimaryImage(p.product_id),
    images: getProductImages(p.product_id),
    quantity: inv?.quantity || 0,
    available_quantity: inv?.available_quantity ?? 0,
    is_low_stock: inv ? inv.available_quantity <= inv.low_stock_threshold : false,
    effective_price: p.sale_price ?? p.base_price,
    discount_percent: p.sale_price ? Math.round(((p.base_price - p.sale_price)/p.base_price)*100) : 0,
  };
});

// ADDRESSES (addresses table)
export const addresses = [
  { address_id: 1, user_id: 2, type: "shipping", full_name: "Rahul Sharma", phone: "9876501234", address_line1: "A-302, Green Valley Apartments", address_line2: "MG Road, Near City Mall", city: "Bengaluru", state: "Karnataka", postal_code: "560001", country: "India", is_default: true, created_at: "2024-02-15T10:30:00Z", updated_at: "2024-02-15T10:30:00Z" },
  { address_id: 2, user_id: 2, type: "billing", full_name: "Rahul Sharma", phone: "9876501234", address_line1: "A-302, Green Valley Apartments", address_line2: "MG Road, Near City Mall", city: "Bengaluru", state: "Karnataka", postal_code: "560001", country: "India", is_default: true, created_at: "2024-02-15T10:30:00Z", updated_at: "2024-02-15T10:00:00Z" },
  { address_id: 3, user_id: 3, type: "shipping", full_name: "Priya Patel", phone: "9876501235", address_line1: "12, Shanti Niketan", address_line2: "SG Highway", city: "Ahmedabad", state: "Gujarat", postal_code: "380015", country: "India", is_default: true, created_at: "2024-03-10T09:00:00Z", updated_at: "2024-03-10T09:00:00Z" },
  { address_id: 4, user_id: 2, type: "shipping", full_name: "Rahul Sharma", phone: "9876501234", address_line1: "Office - WeWork Galaxy, 43 Residency Road", address_line2: "Shanthala Nagar", city: "Bengaluru", state: "Karnataka", postal_code: "560025", country: "India", is_default: false, created_at: "2024-05-01T09:00:00Z", updated_at: "2024-05-01T09:00:00Z" },
];

// CARTS (carts table)
export const carts = [
  { cart_id: 1, user_id: 2, session_token: null, created_at: "2024-08-20T10:00:00Z", updated_at: "2024-08-20T10:00:00Z", expires_at: null },
];

// CART_ITEMS (cart_items table) - initial mock cart for current user
export const initialCartItems = [
  { cart_id: 1, product_id: 1, quantity: 1, unit_price: 18999, added_at: "2024-08-20T10:00:00Z", updated_at: "2024-08-20T10:00:00Z" },
  { cart_id: 1, product_id: 8, quantity: 2, unit_price: 999, added_at: "2024-08-20T10:00:00Z", updated_at: "2024-08-20T10:00:00Z" },
  { cart_id: 1, product_id: 13, quantity: 1, unit_price: 399, added_at: "2024-08-20T10:00:00Z", updated_at: "2024-08-20T10:00:00Z" },
];

// ORDERS (orders table)
export const orders = [
  { order_id: 101, order_number: "ORD-20240815-482910", user_id: 2, status: "delivered", payment_status: "paid", subtotal: 22998, tax_amount: 4139.64, shipping_amount: 0, discount_amount: 500, total_amount: 26637.64, currency: "INR", shipping_address_id: 1, billing_address_id: 2, shipping_address_snapshot: addresses[0], billing_address_snapshot: addresses[1], notes: "Please leave at door", coupon_id: 1, cancelled_at: null, cancel_reason: null, created_at: "2024-08-15T14:30:00Z", updated_at: "2024-08-18T10:00:00Z" },
  { order_id: 102, order_number: "ORD-20240818-773201", user_id: 2, status: "shipped", payment_status: "paid", subtotal: 41999, tax_amount: 7559.82, shipping_amount: 0, discount_amount: 0, total_amount: 49558.82, currency: "INR", shipping_address_id: 1, billing_address_id: 2, shipping_address_snapshot: addresses[0], billing_address_snapshot: addresses[1], notes: null, coupon_id: null, cancelled_at: null, cancel_reason: null, created_at: "2024-08-18T09:15:00Z", updated_at: "2024-08-19T16:00:00Z" },
  { order_id: 103, order_number: "ORD-20240819-112233", user_id: 2, status: "confirmed", payment_status: "paid", subtotal: 74999, tax_amount: 13499.82, shipping_amount: 0, discount_amount: 1000, total_amount: 87498.82, currency: "INR", shipping_address_id: 4, billing_address_id: 2, shipping_address_snapshot: addresses[3], billing_address_snapshot: addresses[1], notes: "Gift wrap please", coupon_id: 3, cancelled_at: null, cancel_reason: null, created_at: "2024-08-19T11:00:00Z", updated_at: "2024-08-19T11:30:00Z" },
  { order_id: 104, order_number: "ORD-20240810-998877", user_id: 3, status: "delivered", payment_status: "paid", subtotal: 5998, tax_amount: 1079.64, shipping_amount: 50, discount_amount: 0, total_amount: 7127.64, currency: "INR", shipping_address_id: 3, billing_address_id: 3, shipping_address_snapshot: addresses[2], billing_address_snapshot: addresses[2], notes: null, coupon_id: null, cancelled_at: null, cancel_reason: null, created_at: "2024-08-10T10:00:00Z", updated_at: "2024-08-13T10:00:00Z" },
  { order_id: 105, order_number: "ORD-20240812-334455", user_id: 2, status: "cancelled", payment_status: "refunded", subtotal: 3999, tax_amount: 719.82, shipping_amount: 50, discount_amount: 0, total_amount: 4768.82, currency: "INR", shipping_address_id: 1, billing_address_id: 2, shipping_address_snapshot: addresses[0], billing_address_snapshot: addresses[1], notes: null, coupon_id: null, cancelled_at: "2024-08-12T18:00:00Z", cancel_reason: "Ordered by mistake", created_at: "2024-08-12T15:00:00Z", updated_at: "2024-08-12T18:00:00Z" },
  { order_id: 106, order_number: "ORD-20240820-556677", user_id: 5, status: "pending", payment_status: "pending", subtotal: 14999, tax_amount: 2699.82, shipping_amount: 0, discount_amount: 300, total_amount: 17398.82, currency: "INR", shipping_address_id: 1, billing_address_id: 2, shipping_address_snapshot: addresses[0], billing_address_snapshot: addresses[1], notes: null, coupon_id: 2, cancelled_at: null, cancel_reason: null, created_at: "2024-08-20T08:00:00Z", updated_at: "2024-08-20T08:00:00Z" },
  { order_id: 107, order_number: "ORD-20240817-889900", user_id: 4, status: "processing", payment_status: "paid", subtotal: 9999, tax_amount: 1799.82, shipping_amount: 0, discount_amount: 0, total_amount: 11798.82, currency: "INR", shipping_address_id: 1, billing_address_id: 2, shipping_address_snapshot: addresses[0], billing_address_snapshot: addresses[1], notes: null, coupon_id: null, cancelled_at: null, cancel_reason: null, created_at: "2024-08-17T13:00:00Z", updated_at: "2024-08-18T09:00:00Z" },
];

// ORDER_ITEMS (order_items table)
export const orderItems = [
  { order_item_id: 1001, order_id: 101, product_id: 1, quantity: 1, unit_price: 18999, total_price: 18999, product_name_snapshot: "Wireless Noise-Cancelling Headphones", product_sku_snapshot: "ELEC-SPH-001", created_at: "2024-08-15T14:30:00Z" },
  { order_item_id: 1002, order_id: 101, product_id: 8, quantity: 2, unit_price: 999, total_price: 1998, product_name_snapshot: "Vitamin C Brightening Serum 30ml", product_sku_snapshot: "BEAU-SPH-001", created_at: "2024-08-15T14:30:00Z" },
  { order_item_id: 1003, order_id: 101, product_id: 13, quantity: 1, unit_price: 399, total_price: 399, product_name_snapshot: "Atomic Habits - James Clear", product_sku_snapshot: "BOOK-SPH-001", created_at: "2024-08-15T14:30:00Z" },
  { order_item_id: 1004, order_id: 102, product_id: 2, quantity: 1, unit_price: 41999, total_price: 41999, product_name_snapshot: "Smart Watch Series 9 - 45mm", product_sku_snapshot: "ELEC-SPH-002", created_at: "2024-08-18T09:15:00Z" },
  { order_item_id: 1005, order_id: 103, product_id: 3, quantity: 1, unit_price: 74999, total_price: 74999, product_name_snapshot: "Ultra-Thin Laptop 14\" - 16GB/512GB", product_sku_snapshot: "ELEC-SPH-003", created_at: "2024-08-19T11:00:00Z" },
  { order_item_id: 1006, order_id: 104, product_id: 5, quantity: 1, unit_price: 3499, total_price: 3499, product_name_snapshot: "Women's Summer Linen Dress", product_sku_snapshot: "FASH-SPH-002", created_at: "2024-08-10T10:00:00Z" },
  { order_item_id: 1007, order_id: 104, product_id: 15, quantity: 1, unit_price: 1299, total_price: 1299, product_name_snapshot: "Matte Lipstick Set - 5 Shades", product_sku_snapshot: "BEAU-SPH-002", created_at: "2024-08-10T10:00:00Z" },
  { order_item_id: 1008, order_id: 105, product_id: 4, quantity: 1, unit_price: 3999, total_price: 3999, product_name_snapshot: "Men's Classic Oxford Sneakers", product_sku_snapshot: "FASH-SPH-001", created_at: "2024-08-12T15:00:00Z" },
  { order_item_id: 1009, order_id: 106, product_id: 11, quantity: 1, unit_price: 14999, total_price: 14999, product_name_snapshot: "Wireless Earbuds Pro - ANC", product_sku_snapshot: "ELEC-SPH-005", created_at: "2024-08-20T08:00:00Z" },
  { order_item_id: 1010, order_id: 107, product_id: 9, quantity: 1, unit_price: 9999, total_price: 9999, product_name_snapshot: "Adjustable Dumbbell Set 20kg", product_sku_snapshot: "SPOR-SPH-001", created_at: "2024-08-17T13:00:00Z" },
];

// PAYMENTS (payments table)
export const payments = [
  { payment_id: 201, order_id: 101, payment_method: "card", transaction_id: "TXN-ABC123456789", amount: 26637.64, status: "completed", gateway_response: { gateway: "razorpay", status: "captured" }, paid_at: "2024-08-15T14:32:00Z", refunded_at: null, refund_amount: 0, created_at: "2024-08-15T14:30:00Z", updated_at: "2024-08-15T14:32:00Z" },
  { payment_id: 202, order_id: 102, payment_method: "upi", transaction_id: "TXN-DEF987654321", amount: 49558.82, status: "completed", gateway_response: { gateway: "razorpay", status: "captured" }, paid_at: "2024-08-18T09:16:00Z", refunded_at: null, refund_amount: 0, created_at: "2024-08-18T09:15:00Z", updated_at: "2024-08-18T09:16:00Z" },
  { payment_id: 203, order_id: 103, payment_method: "card", transaction_id: "TXN-GHI456789123", amount: 87498.82, status: "completed", gateway_response: { gateway: "razorpay", status: "captured" }, paid_at: "2024-08-19T11:02:00Z", refunded_at: null, refund_amount: 0, created_at: "2024-08-19T11:00:00Z", updated_at: "2024-08-19T11:02:00Z" },
  { payment_id: 204, order_id: 104, payment_method: "cod", transaction_id: null, amount: 7127.64, status: "completed", gateway_response: null, paid_at: "2024-08-13T10:00:00Z", refunded_at: null, refund_amount: 0, created_at: "2024-08-10T10:00:00Z", updated_at: "2024-08-13T10:00:00Z" },
  { payment_id: 205, order_id: 105, payment_method: "card", transaction_id: "TXN-JKL321654987", amount: 4768.82, status: "refunded", gateway_response: { gateway: "razorpay", status: "refunded" }, paid_at: "2024-08-12T15:01:00Z", refunded_at: "2024-08-12T18:05:00Z", refund_amount: 4768.82, created_at: "2024-08-12T15:00:00Z", updated_at: "2024-08-12T18:05:00Z" },
  { payment_id: 206, order_id: 106, payment_method: "upi", transaction_id: "TXN-MNO654321987", amount: 17398.82, status: "pending", gateway_response: null, paid_at: null, refunded_at: null, refund_amount: 0, created_at: "2024-08-20T08:00:00Z", updated_at: "2024-08-20T08:00:00Z" },
  { payment_id: 207, order_id: 107, payment_method: "netbanking", transaction_id: "TXN-PQR987123456", amount: 11798.82, status: "completed", gateway_response: { gateway: "razorpay", status: "captured" }, paid_at: "2024-08-17T13:02:00Z", refunded_at: null, refund_amount: 0, created_at: "2024-08-17T13:00:00Z", updated_at: "2024-08-17T13:02:00Z" },
];

// SHIPMENTS (shipments table)
export const shipments = [
  { shipment_id: 301, order_id: 101, tracking_number: "SHIP-DEL-78291034", carrier: "Delhivery", status: "delivered", shipped_at: "2024-08-16T10:00:00Z", estimated_delivery: "2024-08-18", delivered_at: "2024-08-18T11:30:00Z", shipping_address_snapshot: addresses[0], notes: "Delivered to reception", created_at: "2024-08-16T10:00:00Z", updated_at: "2024-08-18T11:30:00Z" },
  { shipment_id: 302, order_id: 102, tracking_number: "SHIP-BLU-45901287", carrier: "BlueDart", status: "in_transit", shipped_at: "2024-08-19T14:00:00Z", estimated_delivery: "2024-08-22", delivered_at: null, shipping_address_snapshot: addresses[0], notes: null, created_at: "2024-08-19T14:00:00Z", updated_at: "2024-08-19T14:00:00Z" },
  { shipment_id: 303, order_id: 103, tracking_number: null, carrier: null, status: "pending", shipped_at: null, estimated_delivery: null, delivered_at: null, shipping_address_snapshot: addresses[3], notes: null, created_at: "2024-08-19T11:00:00Z", updated_at: "2024-08-19T11:00:00Z" },
  { shipment_id: 304, order_id: 104, tracking_number: "SHIP-EKA-11223344", carrier: "Ekart", status: "delivered", shipped_at: "2024-08-11T09:00:00Z", estimated_delivery: "2024-08-13", delivered_at: "2024-08-13T15:00:00Z", shipping_address_snapshot: addresses[2], notes: null, created_at: "2024-08-11T09:00:00Z", updated_at: "2024-08-13T15:00:00Z" },
];

// REVIEWS (reviews table)
export const reviews = [
  { review_id: 1, product_id: 1, user_id: 3, order_item_id: 1001, rating: 5, title: "Best headphones ever!", comment: "Sound quality is phenomenal and ANC works like magic on flights. Highly recommended.", is_verified_purchase: true, is_approved: true, helpful_count: 42, created_at: "2024-08-16T10:00:00Z", updated_at: "2024-08-16T10:00:00Z", user_name: "Priya Patel" },
  { review_id: 2, product_id: 1, user_id: 4, order_item_id: 1002, rating: 4, title: "Great but a bit heavy", comment: "Love the sound, but they get a bit uncomfortable after 3+ hours.", is_verified_purchase: true, is_approved: true, helpful_count: 12, created_at: "2024-08-17T10:00:00Z", updated_at: "2024-08-17T10:00:00Z", user_name: "Arjun Mehta" },
  { review_id: 3, product_id: 2, user_id: 2, order_item_id: 1004, rating: 5, title: "Life saver", comment: "Tracks everything perfectly. Battery lasts a full day even with heavy use.", is_verified_purchase: true, is_approved: true, helpful_count: 89, created_at: "2024-08-19T10:00:00Z", updated_at: "2024-08-19T10:00:00Z", user_name: "Rahul Sharma" },
  { review_id: 4, product_id: 8, user_id: 5, order_item_id: 1003, rating: 5, title: "Glowing skin in 2 weeks", comment: "This serum actually works! My dark spots faded and skin looks brighter.", is_verified_purchase: true, is_approved: true, helpful_count: 156, created_at: "2024-08-16T12:00:00Z", updated_at: "2024-08-16T12:00:00Z", user_name: "Sneha Reddy" },
  { review_id: 5, product_id: 8, user_id: 3, order_item_id: 1006, rating: 4, title: "Good but strong fragrance", comment: "Effective but the fragrance is a bit strong for sensitive skin.", is_verified_purchase: true, is_approved: true, helpful_count: 23, created_at: "2024-08-12T10:00:00Z", updated_at: "2024-08-12T10:00:00Z", user_name: "Priya Patel" },
  { review_id: 6, product_id: 13, user_id: 2, order_item_id: 1003, rating: 5, title: "Must read", comment: "Changed how I approach habits. Simple, actionable and well-written.", is_verified_purchase: true, is_approved: true, helpful_count: 342, created_at: "2024-08-16T14:00:00Z", updated_at: "2024-08-16T14:00:00Z", user_name: "Rahul Sharma" },
];

// WISHLISTS (wishlists table)
export const wishlists = [
  { user_id: 2, product_id: 2, created_at: "2024-08-18T10:00:00Z" },
  { user_id: 2, product_id: 3, created_at: "2024-08-18T10:00:00Z" },
  { user_id: 2, product_id: 11, created_at: "2024-08-19T10:00:00Z" },
  { user_id: 2, product_id: 6, created_at: "2024-08-19T10:00:00Z" },
  { user_id: 3, product_id: 1, created_at: "2024-08-17T10:00:00Z" },
];

// Admin analytics mock data
export const salesOverTime = [
  { date: "2024-02-01", revenue: 125000, orders: 42 },
  { date: "2024-03-01", revenue: 189000, orders: 61 },
  { date: "2024-04-01", revenue: 210000, orders: 72 },
  { date: "2024-05-01", revenue: 178000, orders: 58 },
  { date: "2024-06-01", revenue: 245000, orders: 84 },
  { date: "2024-07-01", revenue: 298000, orders: 97 },
  { date: "2024-08-01", revenue: 342000, orders: 112 },
];

export const ordersByStatus = [
  { name: "Pending", value: 12, color: "#f59e0b" },
  { name: "Confirmed", value: 18, color: "#3b82f6" },
  { name: "Processing", value: 8, color: "#8b5cf6" },
  { name: "Shipped", value: 22, color: "#06b6d4" },
  { name: "Delivered", value: 87, color: "#10b981" },
  { name: "Cancelled", value: 9, color: "#ef4444" },
];

export const salesByCategory = [
  { name: "Electronics", revenue: 1245000, fill: "#6366f1" },
  { name: "Fashion", revenue: 642000, fill: "#ec4899" },
  { name: "Home & Living", revenue: 423000, fill: "#f59e0b" },
  { name: "Beauty", revenue: 312000, fill: "#10b981" },
  { name: "Sports", revenue: 287000, fill: "#06b6d4" },
  { name: "Books", revenue: 145000, fill: "#8b5cf6" },
];

export const topSellingProducts = [
  { name: "Wireless ANC Headphones", units: 342, revenue: 6498658 },
  { name: "Atomic Habits", units: 890, revenue: 355110 },
  { name: "Smart Watch Series 9", units: 156, revenue: 6551844 },
  { name: "Vitamin C Serum", units: 423, revenue: 422577 },
  { name: "Earbuds Pro ANC", units: 298, revenue: 4469702 },
];

export const monthlySales = [
  { month: "Jan", sales: 145000 },
  { month: "Feb", sales: 168000 },
  { month: "Mar", sales: 189000 },
  { month: "Apr", sales: 210000 },
  { month: "May", sales: 178000 },
  { month: "Jun", sales: 245000 },
  { month: "Jul", sales: 298000 },
  { month: "Aug", sales: 342000 },
];

export const customerSpending = [
  { name: "Rahul Sharma", spent: 163695 },
  { name: "Priya Patel", spent: 87450 },
  { name: "Arjun Mehta", spent: 45200 },
  { name: "Sneha Reddy", spent: 67890 },
  { name: "Vikram Singh", spent: 23400 },
];

export const dashboardStats = {
  totalRevenue: 1387000,
  totalOrders: 156,
  totalCustomers: 1243,
  totalProducts: 24,
  lowStockProducts: 3,
  revenueGrowth: 12.5,
  ordersGrowth: 8.3,
  customersGrowth: 15.2,
  productsGrowth: 4.1,
};
