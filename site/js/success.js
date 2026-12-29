import { client } from './store.js';
import { describe, drawLine } from './cart.js';
import { money, esc } from './shop.js';
import { draw } from './art.js';
import { PRODUCTS } from './menu-data.js';

const $ = s => document.querySelector(s);
let saved = null;
try { saved = JSON.parse(sessionStorage.getItem('inazi_order')); } catch { /* nothing saved */ }
const id = new URLSearchParams(location.search).get('order_id') || saved?.id;
if (saved?.id !== id) saved = null;

const STATES = {
  pending: { step: 0, fill: .12, field: '#FFD23F', title: 'Order sent. See you at the counter.', note: 'Show this order number and pay. This page updates by itself.' },
  preparing: { step: 1, fill: .62, field: '#E07A5F', title: 'Your order is being made.', note: 'Payment received. Hang tight.' },
  done: { step: 2, fill: 1, field: '#CFE3A1', title: 'Ready. Come and get it.', note: 'Thanks for stopping by.' },
  cancelled: { step: -1, fill: 0, field: '#F6C1CF', title: 'This order was cancelled.', note: 'Ask at the counter if that’s a surprise.' },
};
let now;
function show(status) {
  if (!STATES[status] || status === now) return;
  now = status;
  const s = STATES[status], page = $('.track');
  page.style.setProperty('--field', s.field);
  page.style.setProperty('--fill', s.fill);
  $('#track-title').textContent = s.title;
  $('#track-note').textContent = s.note + (saved?.demo ? ' Demo order: the steps advance on their own.' : '')
    + (saved?.optionsSaved === false ? ' Your size and extras didn’t reach the barista, so please mention them when you pay.' : '');
  document.querySelectorAll('.steps li').forEach((li, i) => {
    li.classList.toggle('done', i <= s.step);
    li.toggleAttribute('aria-current', i === s.step);
  });
}

$('#order-id-display').textContent = id ? `#${id.slice(0, 6).toUpperCase()}` : 'None';
const lead = saved?.lines.find(l => /<g class="liquid">/.test(drawLine(l)));
$('#track-cup').innerHTML = lead ? drawLine(lead) : draw(PRODUCTS[0].art);
if (saved) {
  $('#receipt-lines').innerHTML = saved.lines.map(l => `<li><span>${l.quantity} × ${esc(l.product.name)}<small>${esc(describe(l))}</small></span><b>${money(l.unit * l.quantity)}</b></li>`).join('');
  $('#receipt-total').innerHTML = `<span>Total</span><span class="price">${money(saved.total)}</span>`;
  const earned = Math.floor(saved.total / 10000);
  if (earned) { $('#loyalty').hidden = false; $('#loyalty').textContent = `+${earned} points once you’ve paid${saved.points != null ? `, on top of your ${saved.points}` : ''}.`; }
}

async function follow() {
  const db = await client();
  const read = async () => {
    const { data } = await db.from('orders').select('status').eq('id', id).maybeSingle();
    if (data) show(data.status);
  };
  db.channel(`order-${id}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` }, p => show(p.new.status))
    .subscribe(status => { if (status === 'SUBSCRIBED') read(); });
  await read();
  // Covers phones that slept through the live update.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) read(); });
}

if (!id) {
  $('#track-title').textContent = 'No order here yet.';
  $('#track-note').textContent = 'Pick something from the menu and it will show up on this page.';
} else {
  show('pending');
  if (saved?.demo) {
    setTimeout(() => show('preparing'), 4000);
    setTimeout(() => show('done'), 10000);
  } else {
    follow().catch(err => { console.error(err); $('#track-note').textContent = 'Live updates are offline. Listen for your number at the counter.'; });
  }
}
