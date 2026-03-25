# 🛠 TECHNICAL_SPEC.md: Deep-Dive Features for Inazi Coffee

This document details the logic, UI/UX sequences, and database extensions required for the next phase of development.

## 1. THE "INAZI REVEAL" (Brand Intro)
**Goal**: Create a high-impact, non-generic welcome sequence.
- **Visual Sequence**:
  - **Phase 1 (The Flash)**: A full-screen overlay in `#E07A5F` (Burnt Orange) pops in (0ms). 
  - **Phase 2 (Kinetic Type)**: The word "INAZI" in **Space Grotesk (Extra Bold)**, 15vw size, white with 4px black stroke, slides from right to left across the screen center.
  - **Phase 3 (The Grid Split)**: The orange overlay splits into 4 rectangular blocks that "fall" or "slide" away to reveal the Menu Grid.
- **Logic**: Use `sessionStorage` to ensure the intro only plays once per session (preventing UX fatigue).

## 2. DATABASE & SECURITY (RBAC)
We are moving from an anonymous model to a **Role-Based Access Control (RBAC)**.

### Schema Updates:
```sql
-- 1. Profiles Table (Linked to Auth.Users)
CREATE TABLE profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name text,
  role text DEFAULT 'barista' CHECK (role IN ('admin', 'barista')),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- 2. Inventory Table
CREATE TABLE inventory (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_name text NOT NULL,
  quantity int DEFAULT 0,
  unit text, -- 'kg', 'liters', 'pcs'
  min_stock_level int DEFAULT 5
);

-- 3. Bookings (Tables & Events)
CREATE TABLE bookings (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_name text,
  phone_number text,
  booking_type text CHECK (booking_type IN ('table', 'event')),
  scheduled_at timestamp with time zone,
  guest_count int,
  notes text,
  status text DEFAULT 'confirmed'
);
```

### RLS Policies:
- **Admin**: Full `ALL` access to all tables.
- **Barista**: `SELECT`, `UPDATE` on `orders`, `order_items`. `INSERT` on `bookings`, `customers`. No access to `inventory` or `profiles` (except their own).

---

## 3. BARISTA CONSOLE (The "Command Center")
**Design Layout**: Two-column "Neo-Bento" grid.

### Features & Logic:
1. **Order Management**:
   - **Column A (Pending Payment)**: Cards with `#F5F7DC` background. "Confirm Payment" button triggers status change to `preparing`.
   - **Column B (In Progress)**: Cards with `#EAF4D3` background. "Mark Complete" button triggers status change to `completed`.
2. **Manual Entry (Proxy Ordering)**:
   - A floating Action Button (FAB) labeled **"+"**. 
   - Opens a Neo-brutalist Modal with a simplified menu grid for the Barista to tap and add items on behalf of a walk-in customer.
3. **Booking Proxy**:
   - Quick form to input Name, Phone, and Time for Table/Event reservations.

---

## 4. ADMIN DASHBOARD (Data Science Focused)
**Visual Style**: Flat charts, high contrast, zero blur.

### Key Metrics (The "Big Numbers"):
- **Daily Revenue**: `SUM(total_amount)` for current date.
- **Peak Hour**: Aggregated count of orders grouped by `extract(hour from created_at)`.
- **Top Product**: Most frequent `product_id` in `order_items`.

### Management Modules:
1. **Inventory**: A table with "Low Stock" highlights (Red background `#FF4D4D` if `quantity <= min_stock_level`).
2. **Staff Tracking**: View list of `profiles` and their associated order counts (performance metric).

---

## 5. UI COMPONENT ARCHITECTURE (React/Shadcn)
When building these, enforce the `3px solid black` border rule:
- `IntroOverlay.tsx`: Handles the GSAP/CSS animations for the brand reveal.
- `BentoCard.tsx`: The base container with `neo-shadow` and `border-3`.
- `StatusBadge.tsx`: Different colors for `pending` (Yellow), `preparing` (Green), `cancelled` (Red).

---