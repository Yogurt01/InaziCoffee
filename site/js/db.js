// The one place pages talk to data. Two back ends share the same functions:
// Supabase when it is set up, and a demo that lives in this browser.
import { demoDb } from './demo.js';

const FLAG = 'inazi_demo';
const within = (promise, ms) =>
  Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error('The database took too long to answer')), ms))]);
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const must = r => { if (r.error) throw r.error; return r.data; };

export function useDemo(on) {
  if (on) localStorage.setItem(FLAG, '1');
  else localStorage.removeItem(FLAG);
}

let chosen;
/** Resolves to the live back end only if it answers and has been set up with supabase/*.sql. */
export function connect() {
  return chosen ??= (async () => {
    const menu = new URLSearchParams(location.search).get('menu');
    if (menu === 'demo' || menu === 'live') useDemo(menu === 'demo');
    if (get(FLAG)) return demoDb;
    try {
      const { supabase } = await within(import('../lib/supabase.js'), 6000);
      const ready = must(await within(supabase.from('menu_options').select('name').limit(1), 6000));
      if (!ready.length) throw new Error('supabase/roles.sql has not been run');
      return liveDb(supabase);
    } catch (err) {
      console.warn('Supabase is unavailable or not set up yet, running the demo.', err);
      return demoDb;
    }
  })();
}

const ORDER = 'id, created_at, status, total_amount, payment_method, table_number, customers(full_name, phone_number), order_items(quantity, base_price, product_id, products(name), order_item_options(option_name, option_value, price_modifier))';
const shape = o => ({
  id: o.id, created_at: o.created_at, status: o.status, total: Number(o.total_amount), pay: o.payment_method, table: o.table_number,
  name: o.customers?.full_name, phone: o.customers?.phone_number,
  lines: o.order_items.map(i => ({
    product_id: i.product_id, name: i.products?.name || 'Item', quantity: i.quantity, price: Number(i.base_price),
    options: i.order_item_options.map(x => ({ name: x.option_name, value: x.option_value, price: Number(x.price_modifier) })),
  })),
});

const liveDb = db => ({
  mode: 'live',

  async session() {
    const { session } = must(await db.auth.getSession());
    if (!session) return null;
    const me = must(await db.from('profiles').select('role, full_name').eq('id', session.user.id).maybeSingle());
    return me && { id: session.user.id, role: me.role === 'admin' ? 'owner' : me.role, name: me.full_name };
  },
  async signIn(email, password) {
    must(await db.auth.signInWithPassword({ email, password }));
    const me = await this.session();
    if (!me) { await db.auth.signOut(); throw new Error('No staff profile found for this account.'); }
    return me;
  },
  signOut: () => db.auth.signOut(),

  categories: async () => must(await db.from('categories').select('*')),
  products: async () => must(await db.from('products').select('*').order('name')),
  saveProduct: async (id, patch) => must(await db.from('products').update(patch).eq('id', id)),
  setAvailable: async (id, on) => must(await db.rpc('set_available', { p_id: id, p_on: on })),

  // Prices are worked out again in the database, so a tampered cart can't buy cheap coffee.
  async placeOrder({ phone, name, table, pay, cart }) {
    const items = cart.map(i => ({
      product_id: i.product.id, quantity: i.quantity, note: i.note || '',
      options: (i.options || []).map(o => ({ name: o.name, value: o.value })),
    }));
    return must(await db.rpc('place_order', { p_phone: phone, p_name: name, p_table: table, p_pay: pay, p_items: items }));
  },
  watchOrder(id, show) {
    const read = async () => { if (!document.hidden) { const { data } = await db.rpc('order_status', { p_id: id }); if (data) show(data); } };
    read();
    setInterval(read, 4000);
    document.addEventListener('visibilitychange', read);
  },

  board: async () => must(await db.from('orders').select(ORDER).in('status', ['pending', 'preparing']).order('created_at')).map(shape),
  setStatus: async (id, status) => must(await db.from('orders').update({ status }).eq('id', id)),
  onOrders: cb => db.channel('orders').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, p => cb(p.eventType === 'INSERT')).subscribe(),
  async ordersSince(date) {
    const all = [];
    for (let from = 0; ; from += 1000) { // the API returns at most 1000 rows a time
      const page = must(await db.from('orders').select(ORDER).gte('created_at', date.toISOString()).order('created_at').order('id').range(from, from + 999));
      all.push(...page.map(shape));
      if (page.length < 1000) return all;
    }
  },

  inventory: async () => must(await db.from('inventory').select('*').order('item_name')),
  setStock: async (id, quantity) => must(await db.from('inventory').update({ quantity }).eq('id', id)),
  team: async () => must(await db.from('profiles').select('id, full_name, role, created_at').order('created_at')),
  setRole: async (id, role) => must(await db.from('profiles').update({ role }).eq('id', id)),
  // The database only returns what the signed-in person may see: their own rows, or everyone's.
  async shifts(from, to) {
    const all = [];
    for (let at = 0; ; at += 1000) {
      const page = must(await db.from('shifts').select('id, profile_id, starts_at, ends_at').gt('ends_at', from.toISOString()).lt('starts_at', to.toISOString()).order('starts_at').order('id').range(at, at + 999));
      all.push(...page);
      if (page.length < 1000) return all;
    }
  },
  addShift: async s => must(await db.from('shifts').insert(s)),
  removeShift: async id => must(await db.from('shifts').delete().eq('id', id)),
  rates: async () => must(await db.from('staff_pay').select('profile_id, hourly_rate')).map(r => ({ ...r, hourly_rate: Number(r.hourly_rate) })),
  setRate: async (id, hourly_rate) => must(await db.from('staff_pay').upsert({ profile_id: id, hourly_rate })),
  payments: async () => must(await db.from('wage_payments').select('id, profile_id, month, amount, paid_at').order('paid_at', { ascending: false }).limit(200)),
  markPaid: async p => must(await db.from('wage_payments').insert(p)),
  undoPaid: async id => must(await db.from('wage_payments').delete().eq('id', id)),
  orderCard: async id => must(await db.rpc('order_card', { p_id: id })),
  counts: async () => must(await db.rpc('system_counts')),
});
