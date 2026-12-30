-- Base tables for a NEW Supabase project. Run this first, then seed-menu.sql, then roles.sql.
-- A project that already has these tables keeps them as they are.
begin;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(), name text not null, slug text unique, created_at timestamptz default now());
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(), category_id uuid references public.categories,
  name text not null, description text, price numeric, image_url text,
  is_best_seller boolean default false, is_available boolean default true, created_at timestamptz default now());
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(), phone_number text unique not null check (phone_number ~ '^0[0-9]{9}$'),
  full_name text, loyalty_points int default 0, created_at timestamptz default now());
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(), customer_id uuid references public.customers,
  status text default 'pending' check (status in ('pending', 'preparing', 'done', 'cancelled')),
  total_amount numeric, payment_method text, table_number text, created_at timestamptz default now());
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid references public.orders on delete cascade,
  product_id uuid references public.products, quantity int default 1, base_price numeric);
create table if not exists public.order_item_options (
  id uuid primary key default gen_random_uuid(), order_item_id uuid references public.order_items on delete cascade,
  option_name text, option_value text, price_modifier numeric);
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade, full_name text, role text default 'barista', created_at timestamptz default now());
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(), item_name text not null, quantity int default 0, unit text, min_stock_level int default 5);

-- Closed until roles.sql adds the access rules.
do $$ declare t text; begin
  foreach t in array array['categories','products','customers','orders','order_items','order_item_options','profiles','inventory'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- 1 point for every 10.000đ, once, when the barista confirms payment.
do $$ begin
  if to_regprocedure('public.add_loyalty_point()') is null then
    create function public.add_loyalty_point() returns trigger language plpgsql security definer set search_path = '' as $f$ begin
      update public.customers set loyalty_points = coalesce(loyalty_points, 0) + floor(new.total_amount / 10000)::int where id = new.customer_id;
      return new;
    end $f$;
    create trigger add_loyalty_point after update of status on public.orders
      for each row when (old.status = 'pending' and new.status = 'preparing') execute function public.add_loyalty_point();
  end if;
end $$;

-- Lets the barista board ring when an order arrives.
do $$ begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then create publication supabase_realtime; end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders') then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

commit;
