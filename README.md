# Inazi Coffee

> **⚠️ PROJECT STATUS: PAUSED**  
> *Active development has been suspended. Please refer to STATUS.md and FUTURE_ROADMAP.md before resuming.*

Inazi Coffee is a modern, neo-brutalist web application combining a sleek digital menu with a fully functional, real-time ordering and barista management system.

## 🚀 Features
- **Dynamic Menu**: 48 items in 10 categories, with search, filters, sizes, ice, sweetness, extras and notes.
- **Demo Mode**: Without Supabase, a full shop runs in the browser: orders reach the barista board, stock and reports. Force it with `?menu=demo`.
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
├── login.html       # Role picker (demo) and staff sign-in
├── admin.html       # Back office: reports, today, menu, stock, team, system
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
2. **Database (optional)**: the site runs as a self-contained demo until Supabase is set up. To go live, run these in the Supabase SQL editor, in this order:
   1. `supabase/seed-menu.sql`: the menu, option prices and starting stock. Hides products that are not on the new menu.
   2. `supabase/roles.sql`: roles, access rules and the functions checkout uses. It replaces every existing policy on the shop's tables.

   After editing `site/js/menu-data.js`, regenerate the first file with `node scripts/build-seed.mjs`.
3. **Start a static server** on the `site` folder:
   ```bash
   npx serve site
   ```
4. **Test the Flow**:
   - Open `http://localhost:3000/login.html` and pick a role. Order as a customer, then step behind the counter as the barista.

## 👥 Roles
| Role | Front page | Also opens |
|---|---|---|
| Customer | Menu | Cart, order tracker, points and past orders on this device (`card.html`) |
| Barista | Order board | Own shifts, pay so far and payday |
| Manager | Today's shift: who is on, what to order, sales so far | Roster, storeroom, menu and prices, sales, board |
| Owner | Overview: revenue, storeroom, payday and the team | Reports, storeroom, people and pay, roster, menu, board |
| Developer | System checks and row counts | Who can do what, drawings. No customer, sales or pay data |

Wages are hours on the roster times the hourly rate. Payday is `SHOP.payday` in `site/js/shop.js`, the 5th of the next month.

`site/js/roles.js` decides what each role sees. `supabase/roles.sql` enforces it in the database.

## 🚀 Deploy
The site is static files in `site/`, with no build step. `vercel.json` points Vercel at that folder. On Netlify or Cloudflare Pages, leave the build command empty and publish `site`.

## 📄 Documentation Mapping
For deeper technical dives, review the included handover documents:
- `STATUS.md`: Current technical state and delicate logical flows.
- `FUTURE_ROADMAP.md`: Strategic expansions (Auth, Analytics, Deployment).
- `.stitch/DESIGN.md`: Core brand and UI/UX guidelines.
- `.stitch/DATABASE.md`: Complete Postgres schema and configurations.
