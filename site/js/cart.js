import { draw } from './art.js';
import { lookOf } from './store.js';
import { money, esc, uuid } from './shop.js';

const KEY = 'inazi_cart';

export function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(cart) ? cart.filter(i => i?.product && i.quantity > 0) : [];
  } catch { return []; }
}

export function saveCart(cart) {
  localStorage.setItem(KEY, JSON.stringify(cart));
  updateCartCount();
  dispatchEvent(new Event('cart'));
}

// options: [{ name, value, price }]
export function addToCart(product, quantity = 1, options = [], note = '') {
  const cart = getCart();
  const { id, name, price, family, demo } = product;
  const same = i => i.product.id === id && (i.note || '') === note && JSON.stringify(i.options || []) === JSON.stringify(options);
  const line = cart.find(same);
  if (line) line.quantity += quantity;
  else cart.push({ id: uuid(), product: { id, name, price, family, demo }, quantity, options, note });
  saveCart(cart);
}

export function setQuantity(id, quantity) {
  const cart = getCart();
  const line = cart.find(i => i.id === id);
  if (!line) return;
  line.quantity = quantity;
  saveCart(cart.filter(i => i.quantity > 0));
}

export const emptyCart = () => saveCart([]);
export const unitPrice = i => Number(i.product.price) + (i.options || []).reduce((s, o) => s + (o.price || 0), 0);
export const cartTotal = (cart = getCart()) => cart.reduce((s, i) => s + unitPrice(i) * i.quantity, 0);
export const describe = i => [...(i.options || []).map(o => o.name === 'Sweetness' ? `${o.value} sweet` : o.name === 'Size' ? `Size ${o.value}` : o.value), i.note && `“${i.note}”`].filter(Boolean).join(', ');

export function updateCartCount() {
  const n = getCart().reduce((s, i) => s + i.quantity, 0);
  document.querySelectorAll('.cart-count').forEach(el => { el.textContent = n; });
}

export function drawLine(i) {
  const has = v => (i.options || []).some(o => o.value === v);
  return draw(lookOf(i.product).art, { pearls: has('Pearls'), foam: has('Salted cream'), ice: has('No ice') ? 0 : undefined });
}

/** Draws cart lines into el and keeps them in step with the cart. */
export function mountLines(el, onChange = () => {}) {
  const render = () => {
    const cart = getCart();
    el.innerHTML = cart.length ? cart.map(i => `
      <li class="line" data-id="${esc(i.id)}">
        <div class="line-art" style="--field:${lookOf(i.product).bg}">${drawLine(i)}</div>
        <div><b>${esc(i.product.name)}</b><p>${esc(describe(i))}</p>
          <div class="qty"><button type="button" data-d="-1" aria-label="One fewer ${esc(i.product.name)}">−</button><output>${i.quantity}</output><button type="button" data-d="1" aria-label="One more ${esc(i.product.name)}">+</button></div></div>
        <b>${money(unitPrice(i) * i.quantity)}</b>
      </li>`).join('') : '<li class="empty">Your cart is empty. <a href="index.html#menu">Pick something from the menu</a></li>';
    onChange(cart);
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    const id = b.closest('.line').dataset.id, d = b.dataset.d;
    const line = getCart().find(i => i.id === id);
    if (!line) return;
    setQuantity(id, line.quantity + Number(d));
    el.querySelector(`[data-id="${CSS.escape(id)}"] [data-d="${d}"]`)?.focus();
  });
  addEventListener('cart', render);
  addEventListener('storage', e => { if (e.key === KEY) { updateCartCount(); render(); } });
  render();
}

updateCartCount();
