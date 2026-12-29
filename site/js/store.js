// Turns menu rows into things the pages can draw.
import { CATEGORIES, PRODUCTS } from './menu-data.js';
import { connect } from './db.js';

const byId = new Map(PRODUCTS.map(p => [p.id, p]));
const key = s => String(s).toLowerCase().trim();
const byName = new Map(PRODUCTS.map(p => [key(p.name), p]));
const order = CATEGORIES.map(c => c.slug);

/** Drawing, colours and tags for any product, known or not. */
export const lookOf = p => byId.get(p.id) || byName.get(key(p.name)) || PRODUCTS.find(x => x.category === (p.family || 'espresso'));

export async function loadMenu({ all = false } = {}) {
  const db = await connect();
  const [cats, rows] = await Promise.all([db.categories(), db.products()]);
  const rank = c => (order.indexOf(c.slug) + 1) || 99;
  const categories = cats
    .map(c => ({ id: c.id, slug: c.slug || c.id, name: c.name, note: CATEGORIES.find(k => k.slug === c.slug)?.note || '' }))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  const slugOf = new Map(categories.map(c => [c.id, c.slug]));
  const products = rows.map(r => {
    const known = byId.get(r.id) || byName.get(key(r.name));
    const category = slugOf.get(r.category_id) || 'other';
    const family = known?.category || (order.includes(category) ? category : 'pastry');
    const look = known || lookOf({ ...r, family });
    return {
      id: r.id, name: r.name, price: Number(r.price), description: r.description || '', category, family,
      best: r.is_best_seller, available: r.is_available !== false, art: look.art, bg: look.bg,
      // Unknown rows carry no tags, so they never pass a dietary filter by accident.
      tags: known?.tags || null, caffeine: known ? known.caffeine : null,
    };
  }).filter(p => all || p.available)
    .sort((a, b) => (PRODUCTS.indexOf(byId.get(a.id)) + 1 || 999) - (PRODUCTS.indexOf(byId.get(b.id)) + 1 || 999));
  if (products.some(p => p.category === 'other')) categories.push({ slug: 'other', name: 'More', note: '' });
  return { mode: db.mode, categories, products };
}
