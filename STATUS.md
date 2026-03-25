# Inazi Coffee: Technical Project State (STATUS.md)

This document provides a comprehensive overview of the current technical state of the Inazi Coffee MVP.

## Completed Modules

### UI/UX Progress
- **Status**: The Neo-brutalism UI is partially completed. Core pages like `index.html` (with the Coffee Splash reveal) and `login.html` are visually mapped out.
- **Aesthetic**: Neo-brutalism
- **Tokens**: 
  - Primary Background: `#F5F7DC` (Beige) / `#EAF4D3` (Light Green)
  - Borders/Text: `#000000` (Pure Black, 3px thick)
  - Accent (CTA): `#E07A5F` (Burnt Orange) for high contrast
  - Shadows: 4px to 8px sharp offset shadows (`neo-shadow`, `neo-shadow-lg`) without blur.
- **Typography**: Space Grotesk (Headings/Display) + Inter (Body).

### Frontend
- **Framework**: Vanilla HTML, CSS, JavaScript (ES6 Modules) + Tailwind CSS via CDN.
- **Dynamic Rendering**: `site/js/menu.js` (to be updated) fetches `categories` and `products` from Supabase to dynamically render the grid and filters on `index.html`.
- **State Management**: `site/js/cart.js` (to be updated) uses `localStorage` for the shopping cart to persist data across page navigations.

### Backend (Supabase)
- **Table Relationships**:
  - `categories` (1) -> (N) `products`
  - `products` (1) -> (N) `product_options`
  - `customers` (1) -> (N) `orders`
  - `orders` (1) -> (N) `order_items`
  - `products` (1) -> (N) `order_items`
- **Validation**: The `customers` table enforces phone number formatting with the Regex `^0[0-9]{9}$` using a `CHECK` constraint and a corresponding RLS `INSERT` policy tailored for the `anon` role.
- **RLS Policies**: 
  - Public `SELECT` on products, categories, product_options, orders, order_items, customers.
  - Anon `INSERT` on customers (enforcing regex) and orders, order_items.
  - Anon `UPDATE` on orders (for the barista MVP).
- **Loyalty Trigger**: A PL/pgSQL trigger `add_loyalty_point` automatically increments customer loyalty points (1 point per 10,000 VND equivalent) when an order's status transitions to `preparing`.

### Real-time Logic
- **WebSocket Sync**: Checkout Flow subscribes to the `orders` table (filtered by its `order.id`) using `supabase.channel()`. When the Barista confirms the payment, it triggers an `UPDATE` event, and the customer is redirected to `success.html`.
- **Barista Notification**: Barista dashboard subscribes to `INSERT` events on the `orders` table. New orders play a short "Ding" audio to notify the staff instantly.

### Backend Blockers (Active Bug)
- **Current Issue**: The "No staff profile found" error during login.
- **Details**: Supabase Auth itself is working correctly, but the link/query to the `public.profiles` table is failing when retrieving the user's role.

### Current Credentials
The following test accounts have been created and provisioned in Supabase:
- `admin@inazi.com`
- `barista@inazi.com`

## Developer Notes
When utilizing the `stitch-loop` patterns or tools in the `/skills` folder:
- **frontend-design**: Always enforce the Neo-brutalism constraints (3px solid black borders, specific hex colors from `theme.css`, sharp `box-shadow` without blur, and 0px border-radiuses). Keep modifications restricted to Tailwind utility classes or `main.css`.
- **brand-guidelines**: Maintain the "Energy, Minimalism, and Boldness" vibe. Avoid generic AI aesthetic patterns.

---

## Advice for the Next Agent

Hello future AI! If you are picking up this project, here is exactly what you need to know:

1. **Where to Start**:
   - Skim `.stitch/DATABASE.md` and `.stitch/DESIGN.md` for foundational concepts.
   - Read `site/public/js/checkout.js` and `site/public/js/barista.js` to understand the core WebSocket handshake.
   
2. **Delicate Logic**:
   - **Realtime Checkout Flow**: The pause-and-wait redirect in `checkout.js` relies on `supabase.channel()` and expects `payload.new.status === 'preparing'`. Modifying the order status lifecycle *must* consider this exact string matching or the customer will be stranded on the checkout page.
   - **Loyalty Calculation**: The PostgreSQL trigger relies on `total_amount` to determine points. Don't decouple `total_amount` from the `orders` table without refactoring the trigger `add_loyalty_point`.
   - **RLS Constraints**: We've strictly locked down the `customers` table `phone_number` to `^0[0-9]{9}$`. The frontend uses `.trim()` to prevent accidental spacing rejections. Be very careful if expanding the phone number format to international codes (e.g., `+84`).
