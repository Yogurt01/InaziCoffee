// Loads the menu. The Supabase tables win whenever they answer with products;
// otherwise the site falls back to the bundled menu, and checkout runs as a demo.
import { CATEGORIES, PRODUCTS } from './menu-data.js';

const LEGACY = { coffee: 'espresso', tea: 'tea', freeze: 'freeze', pastry: 'pastry' };
const byId = new Map(PRODUCTS.map(p => [p.id, p]));
const key = s => String(s).toLowerCase().trim();
const byName = new Map(PRODUCTS.map(p => [key(p.name), p]));

const within = (promise, ms) =>
  Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error('Timed out')), ms))]);

export const client = () => within(import('../lib/supabase.js').then(m => m.supabase), 6000);

/** Drawing, colours and tags for any product, known or not. */
export function lookOf(product) {
  const known = byId.get(product.id) || byName.get(key(product.name));
  if (known) return known;
  const family = product.family || 'espresso';
  return PRODUCTS.find(p => p.category === family);
}

const demo = () => ({
  mode: 'demo',
  categories: CATEGORIES,
  products: PRODUCTS.map(p => ({ ...p, family: p.category, demo: true })),
});

export async function loadMenu() {
  if (new URLSearchParams(location.search).get('menu') === 'demo') return demo();
  try {
    const db = await client();
    const [cats, prods] = await within(Promise.all([
      db.from('categories').select('*'),
      db.from('products').select('*').order('name'),
    ]), 6000);
    if (cats.error || prods.error) throw cats.error || prods.error;
    const rows = prods.data.filter(p => p.is_available !== false);
    if (!rows.length) return demo();

    const order = CATEGORIES.map(c => c.slug);
    const rank = c => (order.indexOf(c.slug) + 1) || 99;
    const categories = cats.data
      .map(c => ({ id: c.id, slug: c.slug || c.id, name: c.name, note: CATEGORIES.find(k => k.slug === c.slug)?.note || '' }))
      .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    const slugOf = new Map(categories.map(c => [c.id, c.slug]));
    const products = rows.map(r => {
      const known = byId.get(r.id) || byName.get(key(r.name));
      const category = slugOf.get(r.category_id) || 'other';
      const family = known?.category || LEGACY[category] || (order.includes(category) ? category : 'pastry');
      const look = known || lookOf({ ...r, family });
      return {
        id: r.id, name: r.name, price: Number(r.price), description: r.description || '', category, family,
        best: r.is_best_seller, art: look.art, bg: look.bg,
        // Unknown rows carry no tags, so they never pass a dietary filter by accident.
        tags: known?.tags || null, caffeine: known ? known.caffeine : null,
      };
    });
    if (products.some(p => p.category === 'other')) categories.push({ slug: 'other', name: 'More', note: '' });
    return { mode: 'live', categories, products };
  } catch (err) {
    console.warn('Live menu unavailable, using the bundled menu.', err);
    return demo();
  }
}
