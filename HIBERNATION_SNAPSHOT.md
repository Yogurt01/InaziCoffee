### 📦 INAZI COFFEE: PROJECT HIBERNATION CAPSULE (ENGLISH VERSION)

This document serves as the final technical state and "handover" guide for the Inazi Coffee project before hibernation.

#### 1. PROJECT OVERVIEW
* **Current Status:** **PAUSED** (As of March 2026).
* **Tech Stack:** Vanilla HTML/CSS/JS + Tailwind CSS (via CDN) + Supabase (Auth & Database).
* **Design Language:** **Neo-brutalism**. High-fidelity, handcrafted aesthetic.
* **Visual Identity:** 3px solid black borders, 8px sharp offset shadows (0px blur), Beige background (`#F5F7DC`), and Burnt Orange accents (`#E07A5F`).

---

#### 2. CURRENT TECHNICAL STATE (THE "BRAIN")
* **Database Schema:** Tables for `auth.users`, `public.profiles`, `orders`, `categories`, and `products` are active. A PL/pgSQL trigger for loyalty points (1 point per 10,000 VND) is implemented.
* **Major Blocker:** The **"No staff profile found"** error during login. 
    * *Diagnosis:* Supabase Auth succeeds, but the JavaScript fetch to the `public.profiles` table returns empty or fails. 
    * *Potential Cause:* Missing **RLS (Row Level Security)** policies on the `profiles` table or a mismatch in UUID mapping.
* **Test Credentials:**
    * **Admin:** `admin@inazi.com` (password kept outside the repo)
    * **Barista:** `barista@inazi.com` (password kept outside the repo)

---

#### 3. THE "BATON PASS" (INSTRUCTIONS FOR THE NEXT AGENT)
When resuming this project, the Agent **must** follow this sequence:
1.  **Reference `TECHNICAL_SPEC.md`:** Review the "Coffee Splash" intro logic and the intended Admin/Barista dashboard features.
2.  **Debug Auth First:** Resolve the RLS/SELECT permissions on the `profiles` table before building new UI.
3.  **Enforce "No AI Slop" Policy:** Strictly maintain `0px border-radius` and `0px shadow blur`. If the design looks "soft," it is incorrect.
4.  **MCP Synchronization:** Always use **Stitch MCP** tools to keep the local files and the Stitch repository metadata in sync.

---

#### 4. FUTURE ROADMAP
* **Admin Dashboard:** Implement Data Science-focused metrics (Revenue by hour, Peak-time heatmaps).
* **Barista Proxy:** Build the UI for staff to place orders on behalf of walk-in customers.
* **Inventory Control:** Add low-stock alerts and supply management.
* **Coffee Splash Intro:** Finalize the GSAP animation (Coffee bean falling into a splashing cup).

---

### 🛡️ THE CORE LAW
> "Inazi Coffee is where Computer Science logic meets artisanal craftsmanship. Every line of code must be clean (Vanilla), and every pixel must be bold (Neo-brutalism). No rounded corners, no gradients, no excuses."
