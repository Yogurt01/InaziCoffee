import { guard } from './auth-guard.js';
import { money, esc } from './shop.js';
import { can } from './roles.js';

const $ = id => document.getElementById(id);
const pass = await guard('board');
if (pass) start(pass);

function start({ db, me }) {
  $('loading-screen').hidden = true;
  $('dashboard').hidden = false;
  $('barista-name').textContent = me.name || 'Barista';
  $('office-link').textContent = can(me.role, 'menu') ? 'Back office' : 'My shifts';
  $('logout-btn').addEventListener('click', async () => { await db.signOut(); location.href = 'login.html'; });

  // A two-note bell made on the spot, so there is no sound file to load.
  let audio;
  const ring = () => {
    audio ??= new AudioContext();
    audio.resume();
    [880, 1320].forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .16;
      o.frequency.value = f;
      g.gain.setValueAtTime(.25, t);
      g.gain.exponentialRampToValueAtTime(.001, t + .5);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + .5);
    });
  };
  $('test-audio').addEventListener('click', ring);

  const fail = err => { $('board-error').textContent = err ? `Something went wrong: ${err.message}` : ''; $('board-error').hidden = !err; };
  const words = o => o.name === 'Note' ? `“${esc(o.value)}”` : `${o.name === 'Size' ? 'Size ' : ''}${esc(o.value)}${o.name === 'Sweetness' ? ' sweet' : ''}`;

  // Everything customers type is escaped: this board runs with staff rights.
  const card = (o, to, label) => `
    <article class="order">
      <header><h3>#${esc(o.id.slice(0, 6).toUpperCase())}</h3><b>${new Date(o.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</b></header>
      <p><b>${esc(o.name || 'Guest')}</b> ${esc(o.phone || '')}${o.table ? `<br>Table ${esc(o.table)}` : ''}</p>
      <ul>${o.lines.map(l => `<li><span>${l.quantity} ×</span><span>${esc(l.name)}<small>${l.options.map(words).join(', ')}</small></span></li>`).join('')}</ul>
      <footer><span class="price">${money(o.total)}</span><span>${esc(o.pay || '')}</span>
        ${to === 'preparing' ? `<button type="button" class="btn" data-id="${esc(o.id)}" data-to="cancelled">Cancel</button>` : ''}
        <button type="button" class="btn go" data-id="${esc(o.id)}" data-to="${to}">${label}</button></footer>
    </article>`;

  async function loadOrders() {
    try {
      const orders = await db.board();
      fail();
      for (const [status, to, label, empty] of [['pending', 'preparing', 'Confirm payment', 'No one waiting. New orders ring in here.'], ['preparing', 'done', 'Mark ready', 'Nothing brewing right now.']]) {
        const mine = orders.filter(o => o.status === status);
        $(`${status}-count`).textContent = mine.length;
        $(`${status}-orders`).innerHTML = mine.map(o => card(o, to, label)).join('') || `<p class="none">${empty}</p>`;
      }
    } catch (err) { fail(err); }
  }
  $('dashboard').addEventListener('click', async e => {
    const b = e.target.closest('[data-to]');
    if (!b) return;
    b.disabled = true;
    try { await db.setStatus(b.dataset.id, b.dataset.to); await loadOrders(); } catch (err) { fail(err); b.disabled = false; }
  });
  db.onOrders(isNew => { if (isNew) ring(); loadOrders(); });
  loadOrders();

  // One product list, two jobs: take an order at the counter, or mark things sold out.
  const modal = $('proxy-modal'), grid = $('proxy-menu-grid');
  let products = [], cart = new Map(), stock = false;
  const total = () => products.reduce((s, p) => s + p.price * (cart.get(p.id) || 0), 0);
  const problem = m => { $('proxy-error').textContent = m || ''; $('proxy-error').hidden = !m; };
  const paint = () => {
    grid.innerHTML = products.filter(p => stock || p.is_available !== false).map(p => {
      const off = p.is_available === false;
      return `<button type="button" class="chip" data-id="${esc(p.id)}" aria-pressed="${stock ? off : cart.has(p.id)}">${esc(p.name)} ${stock ? (off ? 'sold out' : '') : money(p.price)}${!stock && cart.has(p.id) ? ` × ${cart.get(p.id)}` : ''}</button>`;
    }).join('');
    $('proxy-total').textContent = money(total());
    $('proxy-submit').disabled = !cart.size;
  };
  const open = async forStock => {
    stock = forStock; cart = new Map(); problem();
    $('proxy-title').textContent = stock ? 'What’s sold out?' : 'Counter order';
    $('proxy-help').textContent = stock ? 'Tap an item to take it off the menu, tap again to bring it back.' : 'Tap an item once for each one ordered.';
    $('proxy-foot').hidden = stock;
    paint(); modal.showModal();
    try { products = await db.products(); paint(); } catch (err) { problem(err.message); }
  };
  $('fab-proxy').addEventListener('click', () => open(false));
  $('stock-btn').addEventListener('click', () => open(true));
  $('close-proxy').addEventListener('click', () => modal.close());
  grid.addEventListener('click', async e => {
    const id = e.target.closest('[data-id]')?.dataset.id;
    if (!id) return;
    const p = products.find(x => x.id === id);
    if (stock) {
      const on = p.is_available === false;
      try { await db.setAvailable(id, on); p.is_available = on; } catch (err) { problem(err.message); }
    } else cart.set(id, (cart.get(id) || 0) + 1);
    paint();
    grid.querySelector(`[data-id="${CSS.escape(id)}"]`)?.focus();
  });
  $('proxy-submit').addEventListener('click', async () => {
    $('proxy-submit').disabled = true;
    try {
      // Walk-ins share one customer record.
      await db.placeOrder({ phone: '0000000000', name: 'Walk-in', table: '', pay: 'Cash', cart: [...cart].map(([id, quantity]) => ({ product: { id }, quantity, options: [], note: '' })) });
      modal.close();
      loadOrders();
    } catch (err) { problem(`The order didn’t go through: ${err.message}`); $('proxy-submit').disabled = false; }
  });
}
