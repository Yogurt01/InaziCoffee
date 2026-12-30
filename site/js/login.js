import { connect, useDemo } from './db.js';
import { demoDb } from './demo.js';
import { ROLES } from './roles.js';
import { PRODUCTS } from './menu-data.js';
import { draw } from './art.js';

const $ = id => document.getElementById(id);
const cups = { customer: 'Iced Oat Latte', barista: 'Cà Phê Sữa Đá', manager: 'Cappuccino', owner: 'Cà Phê Trứng', developer: 'Cold Brew Bottle 500ml' };

$('roles').innerHTML = Object.entries(ROLES).map(([id, r]) => {
  const p = PRODUCTS.find(x => x.name === cups[id]);
  return `<button type="button" class="role" data-role="${id}" style="--field:${p.bg}"><span>${draw(p.art)}</span><span><b>${r.name}</b>${r.job}</span></button>`;
}).join('');
$('roles').addEventListener('click', e => {
  const b = e.target.closest('[data-role]');
  if (!b) return;
  useDemo(true);
  demoDb.enter(b.dataset.role);
  location.href = ROLES[b.dataset.role].home;
});

$('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('login-btn'), box = $('login-error');
  box.hidden = true;
  btn.disabled = true;
  btn.textContent = 'Signing in…';
  try {
    useDemo(false);
    const db = await connect();
    if (db.mode !== 'live') throw new Error('Staff accounts are offline right now. You can still pick a demo role.');
    const me = await db.signIn($('login-email').value.trim(), $('login-password').value);
    location.href = ROLES[me.role]?.home || 'index.html';
  } catch (err) {
    box.textContent = err.message;
    box.hidden = false;
    btn.disabled = false;
    btn.textContent = 'Sign in';
  }
});
