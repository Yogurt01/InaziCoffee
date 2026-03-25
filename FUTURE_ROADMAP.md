# Inazi Coffee: Strategic Directions (FUTURE_ROADMAP.md)

This document outlines the planned feature expansions and future iterations for the Inazi Coffee platform.

## Priority 1: Fix RBAC and RLS Login Logic
- **Objective**: Fix the Role-Based Access Control and Row Level Security logic for the login flow.
- **Details**: Currently, there is an active bug where the `barista@inazi.com` account cannot fetch its role from `public.profiles` ("No staff profile found"). Supabase Auth works, but the table bridge needs RLS adjustments.

## Priority 2: Data Enhancement
- **Objective**: Populate the `inventory` and `products` tables with more robust, Data Science-ready datasets.
- **Details**: Generate realistic transactional limits, advanced product relationships, and stock thresholds to facilitate high-level charting and data analytics tests.

## Priority 3: Complete Proxies and Dashboards
- **Objective**: Finalize the Barista Proxy Ordering and Admin Analytics Dashboard.
- **Details**: Wire the frontend proxy ordering modal to the existing Supabase instance, and construct the specific analytical queries required for the Admin Dashboard (Revenue, Peak Hour, Top Products).
