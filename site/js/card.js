// The customer's own page. Orders are remembered on this device, so there is no account to make.
import { connect } from './db.js';
import { addToCart, describe, drawLine } from './cart.js';
import { loadMenu } from './store.js';
import { money, esc } from './shop.js';
import { draw } from './art.js';
import { PRODUCTS } from './menu-data.js';

const $ = id => document.getElementById(id);
const WORDS = { pending: 'Waiting to be paid', preparing: 'Being made', done: 'Picked up', cancelled: 'Cancelled' };
let orders = [];
try { orders = JSON.parse(localStorage.getItem('inazi_orders')) || []; } catch { /* nothing saved */ }

const drink = orders.flatMap(o => o.lines).find(l => /<g class="liquid">/.test(drawLine(l)));
$('usual').innerHTML = drink ? drawLine(drink) : draw(PRODUCTS[0].art);
const paint = cards => {
  $('past').innerHTML = orders.map((o, i) => `<li class="receipt"><p class="sum"><a href="success.html?order_id=${encodeURIComponent(o.id)}">#${esc(o.id.slice(0, 6).toUpperCase())}</a><span>${new Date(o.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></p>
    <ul>${o.lines.map(l => `<li><span>${l.quantity} × ${esc(l.product.name)}<small>${esc(describe(l))}</small></span><b>${money(l.unit * l.quantity)}</b></li>`).join('')}</ul>
    <p class="sum"><span>${WORDS[cards?.[i]?.status] || ''}</span><span class="price">${money(o.total)}</span></p><button type="button" class="btn go wide" data-again="${i}">Order again</button></li>`).join('') || '<li class="none">No orders on this device yet. <a href="index.html#menu">See the menu</a></li>';
};
paint();
$('past').addEventListener('click', async e => {
  const b = e.target.closest('[data-again]');
  if (!b) return;
  b.disabled = true;
  try {
    const { products } = await loadMenu(), gone = [];
    let added = 0;
    orders[b.dataset.again].lines.forEach(l => {
      const p = products.find(x => x.id === l.product.id); // today's price, not the old one
      if (p) { addToCart(p, l.quantity, l.options, l.note); added++; } else gone.push(l.product.name);
    });
    if (added && !gone.length) { location.href = 'checkout.html'; return; }
    $('said').innerHTML = `Sold out today: ${esc(gone.join(', '))}. ${added ? 'The rest is in your cart. <a href="checkout.html">Check out</a>' : ''}`;
  } catch (err) { $('said').textContent = `That didn’t work: ${err.message}`; }
  b.disabled = false;
});

if (orders.length) {
  try {
    const db = await connect();
    const cards = await Promise.all(orders.map(o => db.orderCard(o.id).catch(() => null)));
    const latest = cards.find(Boolean); // orders are newest first
    if (latest) $('points').textContent = latest.points.toLocaleString('vi-VN');
    paint(cards);
  } catch (err) { $('points-note').textContent = `Points didn’t load: ${err.message}`; }
}
