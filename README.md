# Inazi Coffee

> **⚠️ PROJECT STATUS: PAUSED**  
> *Active development has been suspended. Please refer to STATUS.md and FUTURE_ROADMAP.md before resuming.*

Inazi Coffee is a modern, neo-brutalist web application combining a sleek digital menu with a fully functional, real-time ordering and barista management system.

## 🚀 Features
- **Dynamic Menu**: 48 items in 10 categories, with search, filters, sizes, ice, sweetness, extras and notes.
- **Demo Mode**: If Supabase can't be reached, the bundled menu loads and checkout runs as a demo. Force it with `?menu=demo`.
- **Cart Management**: Persistent local shopping cart architecture.
- **Real-time Checkout**: Customers place orders and wait seamlessly until the barista confirms their payment via WebSockets.
- **Barista Console**: Live dashboard alerting staff to incoming orders with an audio "ding" and displaying immediate order details.
- **Loyalty System**: Built-in loyalty points rewarded automatically based on transaction totals via database triggers.
- **Neo-brutalism UX**: Solid black borders, hard shadows and flat drink colours. Every menu item is drawn in SVG from a small recipe, so the cup changes as you customise it.

## 🛠️ Tech Stack
- **Frontend Core**: Vanilla HTML / CSS / JS (ES6 Modules) - *No Build Tools!*
- **Styling**: Hand-written CSS (`theme.css` tokens, `main.css` components). No framework.
- **Backend & Database**: Supabase (PostgreSQL).
- **Realtime**: Supabase Realtime (WebSockets).

## 📁 Main Directory Structure
```text
/site/
├── index.html       # Landing page & Menu
├── login.html       # Staff Authentication
├── admin.html       # Admin Analytics & Management Dashboard
├── barista.html     # Real-time Order Management Console
├── css/             # Stylesheets (theme.css, main.css)
└── js/              # art.js (drawings), menu-data.js (menu), store.js (loading), cart, checkout, staff pages
```

## 🗄️ Database Schema Summary
The architecture consists of interconnected tables enforcing strict integrity:
- `categories` & `products`: The digital menu.
- `customers`: Tracks users via a strict 10-digit phone number regex (`^0[0-9]{9}$`) and accumulates loyalty points.
- `orders` & `order_items`: The transactional ledger tracking cart contents and total pricing.
- `profiles`: RBAC foundation for future staff authentication.

## 🏁 How to Run the Project

1. **Clone the Repository** (or navigate to the project directory).
2. **Database (optional)**: run `supabase/seed-menu.sql` once in the Supabase SQL editor to put the menu live. It hides products that are not on the new menu and lets orders store their options. After editing `site/js/menu-data.js`, regenerate it with `node scripts/build-seed.mjs`.
3. **Start a static server** on the `site` folder:
   ```bash
   npx serve site
   ```
4. **Test the Flow**:
   - **Customer View**: Open `http://localhost:3000/`. Browse the menu, add items, and proceed to checkout.
   - **Barista View**: Open `http://localhost:3000/barista.html` in a separate tab or device to monitor and confirm live incoming orders.

## 📄 Documentation Mapping
For deeper technical dives, review the included handover documents:
- `STATUS.md`: Current technical state and delicate logical flows.
- `FUTURE_ROADMAP.md`: Strategic expansions (Auth, Analytics, Deployment).
- `.stitch/DESIGN.md`: Core brand and UI/UX guidelines.
- `.stitch/DATABASE.md`: Complete Postgres schema and configurations.
