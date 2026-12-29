// A complete shop in localStorage: orders placed here reach the demo barista board, stock and reports.
import { CATEGORIES, PRODUCTS, optionGroups } from './menu-data.js';
import { uuid, SHOP } from './shop.js';
import { hoursWorked, monthStart, monthKey } from './payroll.js';

const KEY = 'inazi_demo_db2', ROLE = 'inazi_demo_role';
const PEOPLE = { barista: 'Minh Anh', manager: 'Quốc Bảo', owner: 'Hà My', developer: 'Gia Huy' };
const day = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

// name, in stock, unit, reorder at, used a day, cost of one unit
export const STOCK = [
  ['Robusta beans', 14, 'kg', 6, 1.1, 170000], ['Arabica beans', 5, 'kg', 6, .9, 290000], ['Fresh milk', 32, 'liters', 15, 5, 32000], ['Oat milk', 9, 'liters', 8, 1.2, 75000],
  ['Condensed milk', 24, 'cans', 10, 2, 25000], ['Matcha powder', 2, 'kg', 2, .15, 900000], ['Tapioca pearls', 7, 'kg', 3, .5, 60000], ['Black tea', 6, 'kg', 2, .3, 220000],
  ['Oranges', 18, 'kg', 8, 2.5, 35000], ['Bánh mì rolls', 40, 'pcs', 30, 12, 4000], ['Eggs', 90, 'pcs', 60, 10, 3500], ['Cups with lids', 420, 'pcs', 200, 40, 1200],
];
const RATES = { barista: 32000, b2: 30000, b3: 28000, manager: 45000 };

// Last month, this month and the week ahead. Three baristas rotate and each gets a day off.
function roster(now) {
  const list = [], end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 8);
  for (let d = new Date(now.getFullYear(), now.getMonth() - 1, 1), n = Math.round(d / 864e5); d < end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), n++) {
    const add = (profile_id, from, to) => list.push({ id: `sh${list.length}`, profile_id, starts_at: new Date(d.getFullYear(), d.getMonth(), d.getDate(), from).toISOString(), ends_at: new Date(d.getFullYear(), d.getMonth(), d.getDate(), to).toISOString() });
    ['barista', 'b2', 'b3'].forEach((id, i) => { if ((n + i * 2) % 7) add(id, ...[[7, 14], [14, 21], [10, 17]][(n + i) % 3]); });
    if (d.getDay()) add('manager', 8, 16);
  }
  return list;
}

// Same numbers every time for a given day, so the demo doesn't jump around.
function random(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function build() {
  const now = new Date(), r = random(20260);
  const pick = a => a[Math.floor(r() * a.length)];
  const pool = PRODUCTS.flatMap(p => Array(p.best ? 6 : p.price > 90000 ? 1 : 2).fill(p));
  const hours = [7, 7, 8, 8, 8, 8, 9, 9, 9, 10, 10, 11, 12, 13, 13, 14, 14, 15, 15, 16, 17, 18, 19];
  const orders = [];
  for (let back = 60; back >= 0; back--) {
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    const weekend = [0, 6].includes(base.getDay());
    const n = Math.round((weekend ? 30 : 21) * (1 + (60 - back) / 240) * (.8 + r() * .4));
    for (let i = 0; i < n; i++) {
      const at = new Date(base); at.setHours(pick(hours), Math.floor(r() * 60));
      const lines = Array.from({ length: r() < .55 ? 1 : 2 }, () => ({ p: pick(pool), q: r() < .85 ? 1 : 2 }));
      const cash = r() < .3;
      // Late-night visitors still see a day with orders in it, never one from the future.
      if (at > now) continue;
      orders.push([uuid(), at.getTime(), 'done', lines.reduce((s, l) => s + l.p.price * l.q, 0), cash ? 'Cash' : 'QR', lines.map(l => [l.p.id, l.q])]);
    }
  }
  const shifts = roster(now), last = monthStart(now, -1), current = monthStart(now);
  // Last month is already paid once its payday has gone by.
  const payments = now.getDate() > SHOP.payday ? Object.entries(RATES).map(([id, rate]) => ({ id: `p${id}`, profile_id: id, month: monthKey(last), amount: Math.round(hoursWorked(shifts, id, last, current) * rate), paid_at: new Date(now.getFullYear(), now.getMonth(), SHOP.payday, 17).toISOString() })) : [];
  return {
    shifts, payments, rates: { ...RATES },
    day: day(now), history: orders, orders: [],
    products: {}, stock: STOCK.map(([item_name, quantity, unit, min_stock_level, daily_use, unit_cost], i) => ({ id: `s${i}`, item_name, quantity, unit, min_stock_level, daily_use, unit_cost })),
    points: {},
    team: [...Object.entries(PEOPLE).map(([role, full_name]) => ({ id: role, full_name, role })), { id: 'b2', full_name: 'Thảo Vy', role: 'barista' }, { id: 'b3', full_name: 'Đức Long', role: 'barista' }]
      .map((t, i) => ({ ...t, created_at: new Date(now.getTime() - (320 - i * 41) * 864e5).toISOString() })),
  };
}

let memory;
function load() {
  let d = memory;
  try { d = JSON.parse(localStorage.getItem(KEY)) || d; } catch { /* private mode: keep it in memory */ }
  if (!d || d.day !== day(new Date())) { d = build(); save(d); }
  return d;
}
function save(d) {
  memory = d;
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* same */ }
  dispatchEvent(new Event('demo-db'));
}
const change = fn => { const d = load(); const out = fn(d); save(d); return out; };
const onChange = fn => { addEventListener('demo-db', fn); addEventListener('storage', e => { if (e.key === KEY) fn(); }); };

const byId = new Map(PRODUCTS.map(p => [p.id, p]));
const full = (d, id) => ({ ...byId.get(id), ...d.products[id] });

export const demoDb = {
  mode: 'demo',
  async session() { const role = localStorage.getItem(ROLE); return PEOPLE[role] ? { id: role, role, name: PEOPLE[role] } : null; },
  enter(role) { if (PEOPLE[role]) localStorage.setItem(ROLE, role); else localStorage.removeItem(ROLE); },
  async signOut() { localStorage.removeItem(ROLE); },
  reset() { localStorage.removeItem(KEY); memory = null; load(); },

  categories: async () => CATEGORIES.map(c => ({ id: c.slug, ...c })),
  products: async () => { const d = load(); return PRODUCTS.map(p => { const f = full(d, p.id); return { id: p.id, name: f.name, description: f.description, price: f.price, category_id: p.category, is_best_seller: f.is_best_seller ?? p.best, is_available: f.is_available ?? true }; }); },
  saveProduct: async (id, patch) => change(d => { d.products[id] = { ...d.products[id], ...patch }; }),
  setAvailable: async (id, on) => change(d => { d.products[id] = { ...d.products[id], is_available: on }; }),

  placeOrder: async ({ phone, name, table, pay, cart }) => change(d => {
    const lines = cart.map(i => {
      const p = full(d, i.product.id);
      if (p.is_available === false) throw new Error(`${p.name} just sold out`);
      const prices = new Map(optionGroups(byId.get(i.product.id)).flatMap(g => g.values));
      const options = (i.options || []).map(o => ({ name: o.name, value: o.value, price: prices.get(o.value) || 0 }));
      if (i.note) options.push({ name: 'Note', value: i.note, price: 0 });
      return { product_id: p.id, name: p.name, quantity: i.quantity, price: p.price, options };
    });
    const total = lines.reduce((s, l) => s + (l.price + l.options.reduce((a, o) => a + o.price, 0)) * l.quantity, 0);
    const id = uuid();
    d.orders.push({ id, created_at: new Date().toISOString(), status: 'pending', total, pay, table, name: name || 'Guest', phone, lines });
    return { id, total, points: d.points[phone] || 0 };
  }),
  watchOrder(id, show) { const read = () => { const o = load().orders.find(x => x.id === id); if (o) show(o.status); }; read(); onChange(read); },

  board: async () => load().orders.filter(o => ['pending', 'preparing'].includes(o.status)),
  setStatus: async (id, status) => change(d => {
    const o = d.orders.find(x => x.id === id);
    if (o.status === 'pending' && status === 'preparing') d.points[o.phone] = (d.points[o.phone] || 0) + Math.floor(o.total / 10000);
    o.status = status;
  }),
  onOrders(cb) { let seen = load().orders.length; onChange(() => { const n = load().orders.length; cb(n > seen); seen = n; }); },
  ordersSince: async date => {
    const d = load();
    const old = d.history.filter(h => h[1] >= date.getTime()).map(([id, at, status, total, pay, items]) => ({
      id, created_at: new Date(at).toISOString(), status, total, pay,
      lines: items.map(([pid, quantity]) => ({ product_id: pid, name: byId.get(pid).name, quantity, price: byId.get(pid).price, options: [] })),
    }));
    return [...old, ...d.orders.filter(o => new Date(o.created_at) >= date)];
  },

  inventory: async () => load().stock,
  setStock: async (id, quantity) => change(d => { d.stock.find(s => s.id === id).quantity = quantity; }),
  team: async () => load().team,
  setRole: async (id, role) => change(d => { d.team.find(t => t.id === id).role = role; }),
  shifts: async (from, to) => load().shifts.filter(s => new Date(s.ends_at) > from && new Date(s.starts_at) < to),
  addShift: async s => change(d => { d.shifts.push({ id: uuid(), ...s }); }),
  removeShift: async id => change(d => { d.shifts = d.shifts.filter(s => s.id !== id); }),
  rates: async () => Object.entries(load().rates).map(([profile_id, hourly_rate]) => ({ profile_id, hourly_rate })),
  setRate: async (id, rate) => change(d => { d.rates[id] = rate; }),
  payments: async () => load().payments,
  markPaid: async p => change(d => { d.payments.push({ id: uuid(), paid_at: new Date().toISOString(), ...p }); }),
  undoPaid: async id => change(d => { d.payments = d.payments.filter(p => p.id !== id); }),
  orderCard: async id => { const d = load(), o = d.orders.find(x => x.id === id); return o ? { status: o.status, points: d.points[o.phone] || 0 } : null; },
  counts: async () => { const d = load(); return { categories: CATEGORIES.length, products: PRODUCTS.length, orders: d.history.length + d.orders.length, inventory: d.stock.length, profiles: d.team.length }; },
};
