# Inazi Coffee - Database Schema & Technical Logic

> **Engine**: PostgreSQL (Supabase)  
> **Primary Goal**: Manage item catalog, transactional orders, loyalty point accumulation, and role-based access control.

---

## 1. Entity Relationship Diagram (ERD) Overview
The system utilizes a **Relational Design** to ensure strict data integrity and referential transparency. This structure is optimized for future **Data Science** applications, such as customer behavior analysis and demand forecasting.



---

## 2. Core Tables (Catalog & Menu)

### `categories`
Stores product groupings (e.g., Coffee, Tea, Pastry).
- `id`: uuid (Primary Key, default: `uuid_generate_v4()`)
- `name`: text (not null)
- `slug`: text (unique) - Used for SEO-friendly URLs.
- `created_at`: timestamptz (default: `now()`)

### `products`
The master list of menu items.
- `id`: uuid (Primary Key, default: `uuid_generate_v4()`)
- `category_id`: uuid (Foreign Key -> `categories.id`)
- `name`: text (not null)
- `description`: text
- `price`: numeric (Base price before modifiers)
- `image_url`: text
- `is_best_seller`: boolean (default: false)
- `is_available`: boolean (default: true)
- `created_at`: timestamptz (default: `now()`)

### `product_options`
Defines item customizations such as Size (S, M, L) or Ice Level.
- `id`: uuid (Primary Key, default: `uuid_generate_v4()`)
- `product_id`: uuid (Foreign Key -> `products.id` on delete cascade)
- `name`: text (e.g., "Size", "Ice Level")
- `option_value`: text (e.g., "Large", "Less Ice")
- `price_modifier`: numeric (Price adjustment, e.g., +$0.50 for Size L)

---

## 3. Transaction & Loyalty System

### `customers`
Manages customer profiles and loyalty rewards via phone number tracking.
- `id`: uuid (Primary Key, default: `uuid_generate_v4()`)
- `phone_number`: text (unique, not null) - **The primary identifier for loyalty points.**
- `full_name`: text
- `loyalty_points`: int (default: 0)
- `created_at`: timestamptz (default: `now()`)

### `orders`
High-level transactional data for each customer visit.
- `id`: uuid (Primary Key, default: `uuid_generate_v4()`)
- `customer_id`: uuid (Foreign Key -> `customers.id`, nullable)
- `status`: text (default: 'pending') - Values: `['pending', 'preparing', 'done', 'cancelled']`
- `total_amount`: numeric (Final price including all options)
- `payment_method`: text (e.g., 'QR', 'Cash')
- `table_number`: text (Optional for in-store orders)
- `created_at`: timestamptz (default: `now()`)

### `order_items`
Line items for each order.
- `id`: uuid (Primary Key)
- `order_id`: uuid (Foreign Key -> `orders.id` on delete cascade)
- `product_id`: uuid (Foreign Key -> `products.id`)
- `quantity`: int (default: 1)
- `base_price`: numeric (Price at time of purchase)

### `order_item_options`
Specific modifiers chosen for each individual order item.
- `id`: uuid (Primary Key)
- `order_item_id`: uuid (Foreign Key -> `order_items.id` on delete cascade)
- `option_name`: text (e.g., "Size")
- `option_value`: text (e.g., "L")
- `price_modifier`: numeric

---

## 4. Authentication & Security (Role-Based Access)

### `profiles`
An extension of Supabase `auth.users` to manage application-level roles.
- `id`: uuid (Primary Key, references `auth.users`)
- `full_name`: text (optional user's real name)
- `role`: text (default: 'barista') - Values: `['admin', 'barista', 'customer']`
- `created_at`: timestamptz (default: `now()`)

**Row Level Security (RLS) Policies:**
1. **Public/Customer**: Read-only access to `categories`, `products`, `product_options`. Permission to `INSERT` new `orders`.
2. **Barista**: Access to `READ` and `UPDATE` the `orders` table for real-time production management.
3. **Admin**: Unrestricted access to all tables, including financial reports and staff management.

---

## 5. Automation & Realtime Logic

- **Loyalty Point Calculation (Trigger)**: When an order status updates to `done`, the system increments `loyalty_points` for the linked customer (e.g., 10,000 VND = 1 point).
- **Realtime Pipeline**: The `orders` table is enabled for **Supabase Realtime** to feed the Barista Dashboard instantly upon new orders.

---

## 6. Operational & Booking Data

### `inventory`
Manages supplies and ingredient stock thresholds.
- `id`: uuid (Primary Key, default: `uuid_generate_v4()`)
- `item_name`: text (not null)
- `quantity`: int (default: 0)
- `unit`: text (e.g., 'kg', 'liters', 'pcs')
- `min_stock_level`: int (default: 5)

### `bookings`
Handles table reservations and special events.
- `id`: uuid (Primary Key, default: `uuid_generate_v4()`)
- `customer_name`: text
- `phone_number`: text
- `booking_type`: text - Values: `['table', 'event']`
- `scheduled_at`: timestamptz
- `guest_count`: int
- `notes`: text
- `status`: text (default: 'confirmed')