# Inazi Coffee: Strategic Directions (FUTURE_ROADMAP.md)

This document outlines the planned feature expansions and future iterations for the Inazi Coffee platform.

## 1. Admin Dashboard
- **Objective**: Provide a comprehensive management interface for revenue tracking and Data Science analytics.
- **Features**:
  - Live revenue graphs and historical trends.
  - Analytics on peak hours and best-selling products.
  - Menu management (CRUD operations for `products` and `categories`).

## 2. Staff Authentication
- **Objective**: Move away from the anonymous/public access model for the Barista console.
- **Features**:
  - Integrate Supabase Auth (Email/Password or Magic Links) for staff.
  - Restrict `barista.html` access to logged-in users with the `barista` or `admin` role (via the `profiles` table).
  - Update RLS policies to enforce `DELETE`/`UPDATE` operations exclusively to authenticated staff tokens rather than `USING (true)`.

## 3. Edge Case Handling
- **Objective**: Improve the robustness of the customer ordering experience.
- **Features**:
  - **Order Cancellation**: Allow customers to cancel an order *before* the barista confirms it (i.e., while status is still `pending`).
  - **Session Recovery**: Persist active `order_id` in `localStorage` so customers don't lose the live status listening screen if they accidentally refresh `checkout.html` or close the tab during the payment wait.

## 4. Deployment
- **Objective**: Promote the app from local development to a production environment.
- **Features**:
  - Host the static frontend via Vercel, Netlify, or GitHub Pages.
  - Configure Supabase environment variables for the production URL.
  - Secure the Supabase production environment (disable unused features, lock down CORS origins to the deployed domain).
