# Inazi Coffee: Technical Project State (STATUS.md)

This document provides a comprehensive overview of the current technical state of the Inazi Coffee MVP.

## Completed Modules

### Front end
- Neo-brutalist redesign of every page: home, checkout, order tracker, staff sign-in, barista board, admin. See `.stitch/DESIGN.md`.
- **Data**: every page goes through `db.js`. It uses Supabase once `menu_options` is readable (after both SQL files have run) and the in-browser shop in `demo.js` otherwise.
- **Roles**: customer, barista, manager, owner, developer. `roles.js` for screens, `supabase/roles.sql` for access.
- **Cart**: `cart.js` keeps lines in `localStorage` with options as `{ name, value, price }`. `place_order` works prices out again on the server.

### Backend (Supabase)
- **Table Relationships**:
  - `categories` (1) -> (N) `products`
  - `products` (1) -> (N) `product_options`
  - `customers` (1) -> (N) `orders`
  - `orders` (1) -> (N) `order_items`
  - `products` (1) -> (N) `order_items`
- **Validation**: The `customers` table enforces phone number formatting with the Regex `^0[0-9]{9}$` using a `CHECK` constraint and a corresponding RLS `INSERT` policy tailored for the `anon` role.
- **RLS Policies**: see `supabase/roles.sql`. Visitors can read the menu, place an order through `place_order` and follow it through `order_status`. Everything else needs a staff role.
- **Loyalty Trigger**: A PL/pgSQL trigger `add_loyalty_point` automatically increments customer loyalty points (1 point per 10,000 VND equivalent) when an order's status transitions to `preparing`.

### Real-time Logic
- **WebSocket Sync**: Checkout Flow subscribes to the `orders` table (filtered by its `order.id`) using `supabase.channel()`. After ordering, the customer goes straight to `success.html`, which checks the status every 4 seconds: `pending`, `preparing`, `done`.
- **Barista Notification**: Barista dashboard subscribes to `INSERT` events on the `orders` table. New orders play a short "Ding" audio to notify the staff instantly.

### Staff sign-in
- The "No staff profile found" error came up because staff could not read `profiles`. `roles.sql` adds the missing read rule. Not yet confirmed against the live project.

### Current Credentials
The following test accounts have been created and provisioned in Supabase:
- `admin@inazi.com`
- `barista@inazi.com`

## Developer Notes
When utilizing the `stitch-loop` patterns or tools in the `/skills` folder:
- **frontend-design**: Always enforce the Neo-brutalism constraints (3px solid black borders, specific hex colors from `theme.css`, sharp `box-shadow` without blur, and 0px border-radiuses). Keep changes in `main.css`; Tailwind is gone.
- **brand-guidelines**: Maintain the "Energy, Minimalism, and Boldness" vibe. Avoid generic AI aesthetic patterns.

---

## Advice for the Next Agent

Hello future AI! If you are picking up this project, here is exactly what you need to know:

1. **Where to Start**:
   - Skim `.stitch/DATABASE.md` and `.stitch/DESIGN.md` for foundational concepts.
   - Read `site/js/checkout.js` and `site/js/barista.js` to understand the core WebSocket handshake.
   
2. **Delicate Logic**:
   - **Realtime Checkout Flow**: `success.js` maps the exact strings `pending`, `preparing`, `done` and `cancelled` to the tracker. Change them together with `barista.js`.
   - **Loyalty Calculation**: The PostgreSQL trigger relies on `total_amount` to determine points. Don't decouple `total_amount` from the `orders` table without refactoring the trigger `add_loyalty_point`.
   - **RLS Constraints**: We've strictly locked down the `customers` table `phone_number` to `^0[0-9]{9}$`. The frontend uses `.trim()` to prevent accidental spacing rejections. Be very careful if expanding the phone number format to international codes (e.g., `+84`).
