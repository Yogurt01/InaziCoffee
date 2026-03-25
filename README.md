# Inazi Coffee

> **⚠️ PROJECT STATUS: PAUSED**  
> *Active development has been suspended. Please refer to STATUS.md and FUTURE_ROADMAP.md before resuming.*

Inazi Coffee is a modern, neo-brutalist web application combining a sleek digital menu with a fully functional, real-time ordering and barista management system.

## 🚀 Features
- **Dynamic Menu**: Fully hydrated product catalog and categorized filtering.
- **Cart Management**: Persistent local shopping cart architecture.
- **Real-time Checkout**: Customers place orders and wait seamlessly until the barista confirms their payment via WebSockets.
- **Barista Console**: Live dashboard alerting staff to incoming orders with an audio "ding" and displaying immediate order details.
- **Loyalty System**: Built-in loyalty points rewarded automatically based on transaction totals via database triggers.
- **Neo-brutalism UX**: Striking visual aesthetics focused on solid black borders, drop shadows, and high contrast.

## 🛠️ Tech Stack
- **Frontend Core**: Vanilla HTML / CSS / JS (ES6 Modules) - *No Build Tools!*
- **Styling**: Tailwind CSS (via CDN) & Custom Neo-brutalism CSS (`theme.css` / `main.css`).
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
└── js/              # Client-side logic & Auth Guards
```

## 🗄️ Database Schema Summary
The architecture consists of interconnected tables enforcing strict integrity:
- `categories` & `products`: The digital menu.
- `customers`: Tracks users via a strict 10-digit phone number regex (`^0[0-9]{9}$`) and accumulates loyalty points.
- `orders` & `order_items`: The transactional ledger tracking cart contents and total pricing.
- `profiles`: RBAC foundation for future staff authentication.

## 🏁 How to Run the Project

1. **Clone the Repository** (or navigate to the project directory).
2. **Environment Setup**: Ensure your `.env` contains the required Supabase keys, or they are configured inside `site/public/lib/supabase.js`.
3. **Start the Local Server**:
   Serve the `site/public` directory. You can use any static server. For example:
   ```bash
   npx serve site/public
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
