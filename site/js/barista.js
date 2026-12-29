import { supabase } from '../lib/supabase.js';
import { guardRoute } from './auth-guard.js';
import { money, esc } from './shop.js';

const $ = id => document.getElementById(id);
const auth = await guardRoute(['barista', 'admin']);
if (auth) start();

function start() {
  $('loading-screen').hidden = true;
  $('dashboard').hidden = false;
  $('barista-name').textContent = auth.profile.full_name || 'Barista';
  $('logout-btn').addEventListener('click', async () => { await supabase.auth.signOut(); location.href = 'index.html'; });

  const ding = $('ding-audio');
  const ring = () => { ding.currentTime = 0; ding.play().catch(() => { /* the browser wants a click first */ }); };
  $('test-audio').addEventListener('click', ring);

  const fail = error => { $('board-error').textContent = error ? `Something went wrong: ${error.message}` : ''; $('board-error').hidden = !error; };

  // Everything customers type is escaped: this board runs with staff rights.
  const card = (o, action, label) => `
    <article class="order">
      <header><h3>#${esc(o.id.slice(0, 6).toUpperCase())}</h3><b>${new Date(o.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</b></header>
      <p><b>${esc(o.customers?.full_name || 'Guest')}</b> ${esc(o.customers?.phone_number || '')}${o.table_number ? `<br>Table ${esc(o.table_number)}` : ''}</p>
      <ul>${(o.order_items || []).map(i => `<li><span>${i.quantity} ×</span><span>${esc(i.products?.name || 'Item')}<small>${(i.order_item_options || []).map(x => x.option_name === 'Note' ? `“${esc(x.option_value)}”` : `${x.option_name === 'Size' ? 'Size ' : ''}${esc(x.option_value)}${x.option_name === 'Sweetness' ? ' sweet' : ''}`).join(', ')}</small></span></li>`).join('')}</ul>
      <footer><span class="price">${money(o.total_amount || 0)}</span><span>${esc(o.payment_method || '')}</span>
        <button type="button" class="btn go" data-id="${esc(o.id)}" data-to="${action}">${label}</button></footer>
    </article>`;

  const fields = 'customers(full_name, phone_number), order_items(quantity, products(name)';
  async function loadOrders() {
    const query = items => supabase.from('orders').select(`*, ${fields}${items})`).in('status', ['pending', 'preparing']).order('created_at');
    let { data: orders, error } = await query(', order_item_options(option_name, option_value)');
    if (error) ({ data: orders, error } = await query('')); // databases without the options table
    fail(error);
    if (!orders) return;
    for (const [status, to, label, empty] of [['pending', 'preparing', 'Confirm payment', 'No one waiting. New orders ring in here.'], ['preparing', 'done', 'Mark ready', 'Nothing brewing right now.']]) {
      const mine = orders.filter(o => o.status === status);
      $(`${status}-count`).textContent = mine.length;
      $(`${status}-orders`).innerHTML = mine.map(o => card(o, to, label)).join('') || `<p class="none">${empty}</p>`;
    }
  }

  $('dashboard').addEventListener('click', async e => {
    const b = e.target.closest('[data-to]');
    if (!b) return;
    b.disabled = true;
    const { error } = await supabase.from('orders').update({ status: b.dataset.to }).eq('id', b.dataset.id);
    if (error) { fail(error); b.disabled = false; return; }
    loadOrders();
  });

  supabase.channel('barista-orders')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, p => { if (p.eventType === 'INSERT') ring(); loadOrders(); })
    .subscribe();

  // Orders taken at the counter for people without a phone in hand.
  const modal = $('proxy-modal'), grid = $('proxy-menu-grid');
  let products = [], cart = new Map();
  const total = () => products.reduce((s, p) => s + p.price * (cart.get(p.id) || 0), 0);
  const draw = () => {
    grid.innerHTML = products.map(p => `<button type="button" class="chip" data-id="${esc(p.id)}" aria-pressed="${cart.has(p.id)}">${esc(p.name)} ${money(p.price)}${cart.has(p.id) ? ` × ${cart.get(p.id)}` : ''}</button>`).join('');
    $('proxy-total').textContent = money(total()).replace('$0.00', '0đ');
    $('proxy-submit').disabled = !cart.size;
  };
  const proxyFail = m => { $('proxy-error').textContent = m || ''; $('proxy-error').hidden = !m; };
  $('fab-proxy').addEventListener('click', async () => {
    cart = new Map(); proxyFail(); draw(); modal.showModal();
    const { data, error } = await supabase.from('products').select('id, name, price, is_available').order('name');
    if (error) return proxyFail(error.message);
    products = data.filter(p => p.is_available !== false);
    draw();
  });
  $('close-proxy').addEventListener('click', () => modal.close());
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    const id = b.dataset.id;
    cart.set(id, (cart.get(id) || 0) + 1);
    draw();
    grid.querySelector(`[data-id="${CSS.escape(id)}"]`)?.focus();
  });
  $('proxy-submit').addEventListener('click', async () => {
    $('proxy-submit').disabled = true;
    try {
      const must = r => { if (r.error) throw r.error; return r.data; };
      // Phone numbers are unique, so every walk-in shares one customer row.
      const walkIn = '0000000000';
      const customer = must(await supabase.from('customers').select('id').eq('phone_number', walkIn).maybeSingle())
        || must(await supabase.from('customers').insert({ full_name: 'Walk-in', phone_number: walkIn }).select('id').single());
      const order = must(await supabase.from('orders').insert({ customer_id: customer.id, total_amount: total(), status: 'pending', payment_method: 'Cash' }).select('id').single());
      must(await supabase.from('order_items').insert([...cart].map(([id, quantity]) => ({ order_id: order.id, product_id: id, quantity, base_price: products.find(p => p.id === id).price }))));
      modal.close();
      loadOrders();
    } catch (err) { proxyFail(`The order didn’t go through: ${err.message}`); $('proxy-submit').disabled = false; }
  });

  loadOrders();
}
