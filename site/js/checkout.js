import { client } from './store.js';
import { getCart, emptyCart, cartTotal, unitPrice, mountLines } from './cart.js';
import { money, uuid } from './shop.js';

const $ = s => document.querySelector(s);
const form = $('#checkout-form'), btn = $('#place-order-btn'), errorBox = $('#checkout-error'), phone = $('#checkout-phone');

mountLines($('#cart-items-container'), cart => {
  $('#cart-total-price').textContent = money(cartTotal(cart));
  btn.disabled = !cart.length;
});

const fail = text => { errorBox.textContent = text; errorBox.hidden = false; };

// Keeps what the tracker page needs to draw the cup and the receipt.
const remember = order => sessionStorage.setItem('inazi_order', JSON.stringify(order));

async function send(cart, total, who) {
  const db = await client();
  let { data: customer, error } = await db.from('customers').select('*').eq('phone_number', who.phone).maybeSingle();
  if (error) throw error;
  if (!customer) {
    ({ data: customer, error } = await db.from('customers').insert([{ phone_number: who.phone, full_name: who.name || 'Guest' }]).select().single());
    if (error) throw error;
  }

  const row = { customer_id: customer.id, total_amount: total, payment_method: who.pay, status: 'pending' };
  if (who.table) row.table_number = who.table;
  const { data: order, error: orderError } = await db.from('orders').insert([row]).select().single();
  if (orderError) throw orderError;

  const items = cart.map(i => ({ id: uuid(), order_id: order.id, product_id: i.product.id, quantity: i.quantity, base_price: i.product.price }));
  const { error: itemsError } = await db.from('order_items').insert(items);
  if (itemsError) throw itemsError;

  const options = cart.flatMap((line, n) => [
    ...(line.options || []).map(o => ({ order_item_id: items[n].id, option_name: o.name, option_value: o.value, price_modifier: o.price || 0 })),
    ...(line.note ? [{ order_item_id: items[n].id, option_name: 'Note', option_value: line.note, price_modifier: 0 }] : []),
  ]);
  let optionsSaved = true;
  if (options.length) {
    const { error: optionsError } = await db.from('order_item_options').insert(options);
    if (optionsError) { console.error(optionsError); optionsSaved = false; }
  }
  return { id: order.id, points: customer.loyalty_points, optionsSaved };
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (btn.disabled) return;
  errorBox.hidden = true;
  const cart = getCart(), total = cartTotal(cart);
  const who = {
    phone: phone.value.replace(/[\s.-]/g, ''), name: $('#checkout-name').value.trim(),
    table: $('#checkout-table').value.trim(), pay: form.elements.pay.value,
  };
  phone.toggleAttribute('aria-invalid', false);
  if (!/^0\d{9}$/.test(who.phone)) {
    fail('Enter a 10-digit phone number that starts with 0.');
    phone.setAttribute('aria-invalid', 'true');
    return phone.focus();
  }

  btn.disabled = true;
  btn.textContent = 'Sending order…';
  const lines = cart.map(i => ({ ...i, unit: unitPrice(i) }));
  try {
    // Items from the bundled menu have no database rows behind them: run the same journey as a demo.
    const demo = cart.some(i => i.product.demo);
    const sent = demo ? { id: uuid() } : await send(cart, total, who);
    remember({ ...sent, demo, lines, total });
    emptyCart();
    location.href = `success.html?order_id=${sent.id}`;
  } catch (err) {
    console.error(err);
    fail(`The order didn’t go through. ${err.message || 'Check your connection'}. Your cart is still here, so try again.`);
    btn.disabled = false;
    btn.textContent = 'Place order';
  }
});
