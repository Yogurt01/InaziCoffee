import { connect } from './db.js';
import { getCart, emptyCart, cartTotal, unitPrice, mountLines } from './cart.js';
import { money } from './shop.js';

const $ = s => document.querySelector(s);
const form = $('#checkout-form'), btn = $('#place-order-btn'), errorBox = $('#checkout-error'), phone = $('#checkout-phone');

mountLines($('#cart-items-container'), cart => {
  $('#cart-total-price').textContent = money(cartTotal(cart));
  btn.disabled = !cart.length;
});

const fail = text => { errorBox.textContent = text; errorBox.hidden = false; };

// Keeps what the tracker page needs to draw the cup and the receipt.
const remember = order => {
  sessionStorage.setItem('inazi_order', JSON.stringify(order));
  // The customer's own card keeps their last orders on this device only.
  try { localStorage.setItem('inazi_orders', JSON.stringify([{ ...order, at: Date.now() }, ...JSON.parse(localStorage.getItem('inazi_orders') || '[]')].slice(0, 20))); } catch { /* storage is full or blocked */ }
};

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (btn.disabled) return;
  errorBox.hidden = true;
  const cart = getCart();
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
    const db = await connect();
    const sent = await db.placeOrder({ ...who, cart });
    remember({ ...sent, lines });
    emptyCart();
    location.href = `success.html?order_id=${sent.id}`;
  } catch (err) {
    console.error(err);
    fail(`The order didn’t go through. ${err.message || 'Check your connection'}. Your cart is still here, so try again.`);
    btn.disabled = false;
    btn.textContent = 'Place order';
  }
});
