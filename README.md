# Inazi Coffee

A coffee shop website you can order from, and the back office behind it. Customers build a drink and follow it to the counter. Baristas, managers, the owner and a developer each get their own workspace.

**[Open the live site](https://inazicoffee.vercel.app)** · **[Try it as any role](https://inazicoffee.vercel.app/login.html)**

![Home page: an iced phin coffee next to the words Brew. Chill. Repeat.](docs/images/home.jpg)

Inazi is a made-up shop. The menu, prices, staff and sales figures are invented, and no real payment is taken.

## Try it

You don't need an account.

1. Open the [role picker](https://inazicoffee.vercel.app/login.html) and choose **Customer**. Add a drink and check out with any 10-digit number that starts with 0.
2. On the order page, press **Step behind the counter**. You are now the barista: take the payment and make the drink.
3. Go back to the role picker and choose **Owner** to see the sale in the day's revenue.

Picking a role opens a demo shop that lives in your browser. Orders, stock, shifts and pay work together there, and nothing you change reaches the live shop. Anyone using the same browser profile sees the same demo, so use made-up details. To start over, open the demo as **Developer** and press **Reset demo data**.

Your browser stays in the demo until you open [the live menu](https://inazicoffee.vercel.app/?menu=live). A visitor who has never picked a role also sees the live menu. Orders placed there go to the shared database, so please don't use your real phone number.

## Roles

| Role | Starts on | Can also open |
|---|---|---|
| Customer | Menu | Cart, order tracker, points and past orders on this device |
| Barista | Order board | Own shifts, pay so far and payday |
| Manager | Today's shift: who is on, what to order, sales so far | Roster, storeroom, menu and prices, order board |
| Owner | Overview: revenue, storeroom, payday, team | Reports, people and pay, roster, menu, order board |
| Developer | System checks and row counts | Who can do what, drawings. No customer, sales or pay data |

![Owner overview: revenue for the month and a chart by day](docs/images/owner.jpg)

![Manager view: today's shifts on a timeline](docs/images/manager.jpg)

## What it does

- **Menu**: 48 items in 10 categories, with search, filters, sizes, ice, sweetness, extras and notes. Every item is drawn in SVG from a small recipe, so the cup changes as you customise it.
- **Ordering**: the cart survives a refresh, and the order page follows the drink from payment to pickup.
- **Order board**: new orders ring in, and baristas move them along.
- **Storeroom**: what is left, how many days it will last and what to reorder.
- **People and pay**: a roster, wages worked out as hours times the hourly rate, and a countdown to payday.
- **Reports**: revenue by day and where the money goes.
- **Points**: 1 point for every 10.000đ, added once the order is paid.

![The full menu with search, filters and categories](docs/images/menu.jpg)

## Built with

- HTML, CSS and JavaScript modules. There is no framework and no build step.
- [Supabase](https://supabase.com) for the database, staff sign-in and live order updates.
- [Vercel](https://vercel.com) for hosting.

## Run it on your computer

```bash
git clone https://github.com/Yogurt01/InaziCoffee.git
cd InaziCoffee
npx serve site
```

Open the address it prints and add `?menu=demo` to use the browser demo. Your browser remembers that choice, and `?menu=live` switches back. In live mode your copy talks to the same live database as the public site.

## Use your own Supabase project

1. In a new project, run [supabase/schema.sql](supabase/schema.sql) in the SQL editor. It creates the tables, the points trigger and live order updates.
2. Run [supabase/seed-menu.sql](supabase/seed-menu.sql). It adds the menu and option prices, adds starting stock if the storeroom is empty, and hides products that aren't on the new menu.
3. Run [supabase/roles.sql](supabase/roles.sql). It adds the roles, access rules and checkout functions. **It replaces every existing policy on the shop's tables**, so back them up first.
4. Put your project URL and anon key in `site/lib/supabase.js`.
5. Create staff accounts under Authentication and give each one a row in `profiles` with a role.

The anon key is meant to be public. The access rules in `roles.sql` protect the data: visitors can read the menu, place an order and follow that order, but can't read customers, sales or pay. The database works out prices again at checkout, so editing the cart doesn't change what an order costs.

If Supabase can't be reached when a page opens, the site falls back to the browser demo.

## Deploy

`vercel.json` points Vercel at `site/` with no build command. Import the repo and every push to `main` goes live. On another static host, publish the `site` folder.

## Find your way around

```text
site/                  The website
  index.html           Home and menu
  checkout.html        Cart and checkout
  success.html         Order tracker
  card.html            Points and past orders
  login.html           Role picker and staff sign-in
  barista.html         Order board
  admin.html           Manager, owner and developer pages
  css/                 theme.css (colours, type) and main.css (components)
  js/
    db.js              The one place pages talk to data: Supabase or the demo
    demo.js            The browser demo shop
    roles.js           What each role can open
    menu-data.js       The menu
    art.js             The drawings
supabase/              Tables, menu data and access rules
scripts/build-seed.mjs Rebuilds seed-menu.sql after you edit menu-data.js
.stitch/DESIGN.md      Design rules
```

After changing the menu, run `node scripts/build-seed.mjs`, then run the new `seed-menu.sql` in Supabase.

## License

[MIT](LICENSE)
