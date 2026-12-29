-- Roles and access rules. Run after seed-menu.sql, in the Supabase SQL editor. Safe to run again.
-- It REPLACES every policy on the tables listed below, because the first version let
-- anyone read customer phone numbers and change orders.
begin;

-- 1. Roles: barista, manager, owner, developer. Customers have no account. 'admin' becomes 'owner'.
do $$ declare c record; begin
  for c in select conname from pg_constraint
    where conrelid = 'public.profiles'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%role%'
  loop execute format('alter table public.profiles drop constraint %I', c.conname); end loop;
end $$;
update public.profiles set role = 'owner' where role = 'admin';
alter table public.profiles add constraint profiles_role_check
  check (role in ('barista', 'manager', 'owner', 'developer', 'customer'));

create or replace function public.app_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = auth.uid() $$;

-- 2. Start from a clean slate.
do $$ declare p record; t text; begin
  foreach t in array array['categories','products','menu_options','customers','orders','order_items','order_item_options','profiles','inventory'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t
    loop execute format('drop policy %I on public.%I', p.policyname, t); end loop;
  end loop;
end $$;

-- 3. Everyone reads the menu. Managers and owners edit it.
grant select on public.categories, public.products, public.menu_options to anon, authenticated;
create policy "Anyone reads categories" on public.categories for select using (true);
create policy "Anyone reads products" on public.products for select using (true);
create policy "Anyone reads options" on public.menu_options for select using (true);
grant update (name, description, price, is_best_seller, is_available) on public.products to authenticated;
create policy "Managers edit products" on public.products for update to authenticated
  using ((select public.app_role()) in ('manager', 'owner')) with check ((select public.app_role()) in ('manager', 'owner'));

-- 4. Orders and customers: counter staff only. Only the status of an order can change.
grant select on public.customers, public.orders, public.order_items, public.order_item_options to authenticated;
grant update (status) on public.orders to authenticated;
create policy "Staff read customers" on public.customers for select to authenticated using ((select public.app_role()) in ('barista', 'manager', 'owner'));
create policy "Staff read orders" on public.orders for select to authenticated using ((select public.app_role()) in ('barista', 'manager', 'owner'));
create policy "Staff move orders along" on public.orders for update to authenticated
  using ((select public.app_role()) in ('barista', 'manager', 'owner')) with check (status in ('pending', 'preparing', 'done', 'cancelled'));
create policy "Staff read items" on public.order_items for select to authenticated using ((select public.app_role()) in ('barista', 'manager', 'owner'));
create policy "Staff read item options" on public.order_item_options for select to authenticated using ((select public.app_role()) in ('barista', 'manager', 'owner'));

-- 5. Team: you see yourself, managers and owners see everyone, owners change other people's roles.
grant select on public.profiles to authenticated;
grant update (role) on public.profiles to authenticated;
create policy "Read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Managers read team" on public.profiles for select to authenticated using ((select public.app_role()) in ('manager', 'owner'));
create policy "Owners change roles" on public.profiles for update to authenticated
  using ((select public.app_role()) = 'owner' and id <> (select auth.uid())) with check ((select public.app_role()) = 'owner');

-- 6. Stock: managers and owners.
grant select, update (quantity) on public.inventory to authenticated;
create policy "Managers read stock" on public.inventory for select to authenticated using ((select public.app_role()) in ('manager', 'owner'));
create policy "Managers count stock" on public.inventory for update to authenticated
  using ((select public.app_role()) in ('manager', 'owner')) with check (quantity >= 0);

-- 7. Doors for people who can't touch the tables.
-- Customers place an order. Prices come from the database, never from the browser.
create or replace function public.place_order(p_phone text, p_name text, p_table text, p_pay text, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_customer public.customers; v_order uuid; v_item uuid; v_total numeric := 0;
  line jsonb; opt jsonb; v_product public.products; v_qty int; v_extra numeric; v_price numeric;
begin
  if coalesce(p_phone, '') !~ '^0[0-9]{9}$' then raise exception 'Enter a 10-digit phone number that starts with 0'; end if;
  if p_pay is null or p_pay not in ('QR', 'Cash') then raise exception 'Unknown payment method'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 50 then raise exception 'The cart is empty or too big'; end if;

  insert into public.customers (phone_number, full_name) values (p_phone, coalesce(nullif(left(trim(p_name), 60), ''), 'Guest'))
  on conflict (phone_number) do update set phone_number = excluded.phone_number returning * into v_customer;
  insert into public.orders (customer_id, status, total_amount, payment_method, table_number)
  values (v_customer.id, 'pending', 0, p_pay, nullif(left(trim(p_table), 10), '')) returning id into v_order;

  for line in select value from jsonb_array_elements(p_items) loop
    v_qty := (line->>'quantity')::int;
    if v_qty is null or v_qty not between 1 and 50 then raise exception 'Check the quantities'; end if;
    select * into v_product from public.products where id = (line->>'product_id')::uuid;
    if not found then raise exception 'An item is no longer on the menu'; end if;
    if v_product.is_available is false then raise exception '% just sold out', v_product.name; end if;
    insert into public.order_items (order_id, product_id, quantity, base_price)
    values (v_order, v_product.id, v_qty, v_product.price) returning id into v_item;
    v_extra := 0;
    for opt in select value from jsonb_array_elements(coalesce(line->'options', '[]')) loop
      select price into v_price from public.menu_options where name = opt->>'name' and value = opt->>'value';
      if not found then raise exception 'Unknown option'; end if;
      insert into public.order_item_options (order_item_id, option_name, option_value, price_modifier)
      values (v_item, opt->>'name', opt->>'value', v_price);
      v_extra := v_extra + v_price;
    end loop;
    if coalesce(trim(line->>'note'), '') <> '' then
      insert into public.order_item_options (order_item_id, option_name, option_value, price_modifier)
      values (v_item, 'Note', left(trim(line->>'note'), 120), 0);
    end if;
    v_total := v_total + (v_product.price + v_extra) * v_qty;
  end loop;

  update public.orders set total_amount = v_total where id = v_order;
  return jsonb_build_object('id', v_order, 'total', v_total);
end $$;

-- Customers follow one order, if they know its id.
create or replace function public.order_status(p_id uuid) returns text
language sql stable security definer set search_path = '' as
$$ select status from public.orders where id = p_id $$;

-- Baristas mark things sold out without being able to edit prices.
create or replace function public.set_available(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$ begin
  if coalesce(public.app_role(), '') not in ('barista', 'manager', 'owner') then raise exception 'Staff only'; end if;
  update public.products set is_available = p_on where id = p_id;
end $$;

-- Developers see how many rows there are, never what is in them.
create or replace function public.system_counts() returns jsonb
language plpgsql stable security definer set search_path = '' as $$ begin
  if coalesce(public.app_role(), '') <> 'developer' then raise exception 'Developers only'; end if;
  return jsonb_build_object(
    'categories', (select count(*) from public.categories), 'products', (select count(*) from public.products),
    'orders', (select count(*) from public.orders), 'inventory', (select count(*) from public.inventory),
    'profiles', (select count(*) from public.profiles));
end $$;

revoke execute on function public.app_role(), public.set_available(uuid, boolean), public.system_counts() from public, anon;
grant execute on function public.app_role(), public.set_available(uuid, boolean), public.system_counts() to authenticated;
grant execute on function public.place_order(text, text, text, text, jsonb), public.order_status(uuid) to anon, authenticated;

-- The points trigger updates customers, which staff can no longer do directly.
do $$ begin
  if to_regprocedure('public.add_loyalty_point()') is not null then
    alter function public.add_loyalty_point() security definer set search_path = public;
  end if;
end $$;

commit;
