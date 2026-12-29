// Back office. Each tab checks nothing itself: roles.js decides who sees it, the database decides who may read it.
import { guard } from './auth-guard.js';
import { ROLES, STAFF } from './roles.js';
import { loadMenu } from './store.js';
import { CATEGORIES, PRODUCTS } from './menu-data.js';
import { draw } from './art.js';
import { money, esc } from './shop.js';

const $ = s => document.querySelector(s);
const view = $('#view'), tabs = $('#tabs');
const pass = await guard();
if (pass && !ROLES[pass.me.role].tabs.some(t => t !== 'board')) location.replace(ROLES[pass.me.role].home);
else if (pass) start(pass);

function start({ db, me }) {
  const TITLES = { reports: 'Reports', today: 'Today', menu: 'Menu', stock: 'Stock', team: 'Team', board: 'Barista board', system: 'System', drawings: 'Drawings' };
  const mine = ROLES[me.role].tabs;
  $('#loading-screen').hidden = true;
  $('#dashboard').hidden = false;
  $('#who').textContent = `${me.name || ''}, ${ROLES[me.role].name.toLowerCase()}`;
  $('#logout-btn').addEventListener('click', async () => { await db.signOut(); location.href = 'login.html'; });

  const midnight = (back = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back); return d; };
  const sold = orders => orders.filter(o => o.status !== 'cancelled');
  const sum = orders => orders.reduce((s, o) => s + o.total, 0);
  const tally = (orders, by) => { const m = new Map(); orders.forEach(o => o.lines.forEach(l => { const k = by(l); m.set(k, (m.get(k) || 0) + l.quantity); })); return [...m].sort((a, b) => b[1] - a[1]); };
  const short = n => n >= 1e6 ? `${(n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}M` : `${Math.round(n / 1000)}k`;
  const stats = list => `<div class="stats">${list.map(([k, v, note]) => `<div>${k}<b>${esc(v)}</b>${note ? `<small>${esc(note)}</small>` : ''}</div>`).join('')}</div>`;

  // One series in one colour, so no legend: every bar carries its label and value.
  const bars = (rows, label = v => v) => {
    const max = Math.max(...rows.map(r => r[1]), 1);
    return rows.length ? rows.map(([k, v]) => `<div class="bar"><span>${esc(k)}</span><i style="width:${(v / max) * 100}%"></i><span>${label(v)}</span></div>`).join('') : '<p class="none">No orders yet</p>';
  };
  const columns = (rows, title) => {
    const max = Math.max(...rows.map(r => r.value), 1);
    const every = Math.ceil(rows.length / 8), top = rows.findIndex(r => r.value === max);
    return `<div class="cols" role="img" aria-label="${esc(title)}">${rows.map((r, i) => `<div tabindex="0" data-tip="${esc(r.label)}: ${money(r.value)}"><b>${i === top && r.value ? short(r.value) : ''}</b><i style="height:${(r.value / max) * 100}%"></i><span>${i % every ? '' : esc(r.tick)}</span></div>`).join('')}</div>
      <details><summary>Show as a table</summary><div class="table"><table><tbody>${rows.map(r => `<tr><td>${esc(r.label)}</td><td>${money(r.value)}</td></tr>`).join('')}</tbody></table></div></details>`;
  };

  const VIEWS = {
    async today() {
      const orders = sold(await db.ordersSince(midnight()));
      const hours = Array.from({ length: 15 }, (_, i) => i + 7).map(h => ({ tick: `${h}h`, label: `${h}:00 to ${h + 1}:00`, value: sum(orders.filter(o => new Date(o.created_at).getHours() === h)) }));
      const items = tally(orders, l => l.name);
      const busy = hours.reduce((a, b) => b.value > a.value ? b : a);
      return `${stats([['Revenue', money(sum(orders))], ['Orders', orders.length], ['Busiest hour', busy.value ? busy.label : 'None yet'], ['Top item', items[0]?.[0] || 'None yet']])}
        <div class="duo"><section class="panel"><h2>Revenue by hour</h2>${columns(hours, 'Revenue by hour today')}</section>
        <section class="panel"><h2>Items sold</h2><div>${bars(items.slice(0, 10))}</div></section></div>`;
    },

    async reports(days = 7) {
      const all = sold(await db.ordersSince(midnight(days * 2 - 1)));
      const from = midnight(days - 1), now = all.filter(o => new Date(o.created_at) >= from);
      const upTo = new Date(); upTo.setDate(upTo.getDate() - days); // compare with the same stretch, up to this time of day
      const before = all.filter(o => new Date(o.created_at) < from && new Date(o.created_at) <= upTo);
      const change = sum(before) ? Math.round((sum(now) / sum(before) - 1) * 100) : null;
      const byDay = Array.from({ length: days }, (_, i) => midnight(days - 1 - i)).map(d => {
        const next = new Date(d); next.setDate(next.getDate() + 1);
        return { tick: `${d.getDate()}/${d.getMonth() + 1}`, label: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), value: sum(now.filter(o => new Date(o.created_at) >= d && new Date(o.created_at) < next)) };
      });
      const cat = new Map(PRODUCTS.map(p => [p.id, CATEGORIES.find(c => c.slug === p.category).name]));
      const qr = now.length ? Math.round(now.filter(o => o.pay === 'QR').length / now.length * 100) : 0;
      return `<div class="chips" role="group" aria-label="Period">${[7, 30].map(n => `<button type="button" class="chip" data-days="${n}" aria-pressed="${n === days}">Last ${n} days</button>`).join('')}</div>
        ${stats([['Revenue', money(sum(now)), change === null ? '' : `${change >= 0 ? 'Up' : 'Down'} ${Math.abs(change)}% on the ${days} days before`], ['Orders', now.length], ['Average order', money(now.length ? Math.round(sum(now) / now.length / 1000) * 1000 : 0)], ['Paid by QR', `${qr}%`]])}
        <section class="panel" style="margin-bottom:30px"><h2>Revenue by day</h2>${columns(byDay, `Revenue by day, last ${days} days`)}</section>
        <div class="duo"><section class="panel"><h2>Best sellers</h2><div>${bars(tally(now, l => l.name).slice(0, 10))}</div></section>
        <section class="panel"><h2>Items sold by category</h2><div>${bars(tally(now, l => cat.get(l.product_id) || 'Other'))}</div></section></div>`;
    },

    async menu() {
      const { categories, products } = await loadMenu({ all: true });
      return `<p>Changes show on the menu right away.</p>${categories.map(c => `<h2 class="sub">${esc(c.name)}</h2><div class="edit">${products.filter(p => p.category === c.slug).map(p => `
        <form class="item" data-product="${esc(p.id)}" style="--field:${p.bg}"><div class="line-art">${draw(p.art)}</div><b>${esc(p.name)}</b>
          <label>Price <input class="field" name="price" type="number" min="1000" max="5000000" step="1000" value="${p.price}" required></label>
          <label class="tick"><input type="checkbox" name="best" ${p.best ? 'checked' : ''}> Best seller</label>
          <label class="tick"><input type="checkbox" name="on" ${p.available ? 'checked' : ''}> On the menu</label></form>`).join('')}</div>`).join('')}`;
    },

    async stock() {
      const items = await db.inventory();
      const low = items.filter(i => i.quantity <= i.min_stock_level);
      return `<p>${low.length ? `<b>Running low:</b> ${esc(low.map(i => i.item_name).join(', '))}` : 'Everything is above its reorder level.'}</p>
        <div class="table"><table><thead><tr><th>Item</th><th>In stock</th><th>Reorder at</th></tr></thead><tbody>${items.map(i => `
        <tr class="${i.quantity <= i.min_stock_level ? 'low' : ''}"><td><b>${esc(i.item_name)}</b>${i.quantity <= i.min_stock_level ? ' Low' : ''}</td>
        <td><label class="sr" for="s-${esc(i.id)}">${esc(i.item_name)} in stock</label><input class="field qty-in" id="s-${esc(i.id)}" data-stock="${esc(i.id)}" type="number" min="0" step="1" value="${i.quantity}"> ${esc(i.unit)}</td><td>${i.min_stock_level} ${esc(i.unit)}</td></tr>`).join('')}</tbody></table></div>`;
    },

    async team() {
      const people = await db.team(), edit = me.role === 'owner';
      return `<p>${edit ? 'Choose what each person can open. You can’t change your own role.' : 'Only the owner can change roles.'}</p>
        <div class="table"><table><thead><tr><th>Name</th><th>Role</th><th>Joined</th></tr></thead><tbody>${people.map(p => {
        const role = p.role === 'admin' ? 'owner' : p.role;
        return `<tr><td><b>${esc(p.full_name || 'No name')}</b></td><td>${edit && p.id !== me.id ? `<select class="field" data-person="${esc(p.id)}" aria-label="Role for ${esc(p.full_name)}">${STAFF.map(r => `<option value="${r}" ${r === role ? 'selected' : ''}>${ROLES[r].name}</option>`).join('')}</select>` : esc(ROLES[role]?.name || role)}</td><td>${new Date(p.created_at).toLocaleDateString('en-GB')}</td></tr>`;
      }).join('')}</tbody></table></div>
        <h2 class="sub">What each role can open</h2><div class="table"><table><thead><tr><th>Role</th><th>Opens</th></tr></thead><tbody>${STAFF.map(r => `<tr><td><b>${ROLES[r].name}</b></td><td>${ROLES[r].tabs.map(t => TITLES[t]).join(', ')}</td></tr>`).join('')}</tbody></table></div>`;
    },

    async system() {
      const t = performance.now(), counts = await db.counts(), ms = Math.round(performance.now() - t);
      const ids = new Set((await db.products()).map(p => p.id));
      const missing = PRODUCTS.filter(p => !ids.has(p.id)).length;
      return `${stats([['Back end', db.mode === 'live' ? 'Supabase' : 'Browser demo'], ['Answer time', `${ms} ms`], ['Menu in code', `${PRODUCTS.length} items`], ['Missing from database', missing]])}
        <div class="table"><table><thead><tr><th>Table</th><th>Rows</th></tr></thead><tbody>${Object.entries(counts).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${Number(v).toLocaleString('vi-VN')}</td></tr>`).join('')}</tbody></table></div>
        <p>${db.mode === 'live' ? 'Row counts only. Developers can’t read orders or customers.' : 'To go live, run seed-menu.sql and then roles.sql in Supabase.'}</p>
        ${db.mode === 'demo' ? '<button type="button" class="btn" id="reset-demo" style="margin-top:20px">Reset demo data</button>' : ''}`;
    },

    async drawings() {
      return `<p>Every item is drawn from its recipe in menu-data.js. Hover to see it move.</p><div class="sheet-grid">${PRODUCTS.map(p => `<figure class="card" style="--field:${p.bg}"><div>${draw(p.art)}</div><figcaption>${esc(p.name)}</figcaption></figure>`).join('')}</div>`;
    },
  };

  tabs.innerHTML = mine.map(t => `<a href="${t === 'board' ? 'barista.html' : `#${t}`}">${TITLES[t]}</a>`).join('');
  let turn = 0;
  async function go(...args) {
    const tab = mine.includes(location.hash.slice(1)) ? location.hash.slice(1) : mine[0];
    const now = ++turn;
    tabs.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.hash === `#${tab}`));
    $('#title').textContent = TITLES[tab];
    try { const html = await VIEWS[tab](...args); if (now === turn) view.innerHTML = html; }
    catch (err) { if (now === turn) view.innerHTML = `<p class="error" role="alert">This didn’t load: ${esc(err.message)}</p>`; }
  }
  addEventListener('hashchange', () => { scrollTo(0, 0); go(); });
  view.addEventListener('click', e => {
    const d = e.target.closest('[data-days]');
    if (d) go(Number(d.dataset.days));
    if (e.target.closest('#reset-demo')) { db.reset(); go(); }
  });
  const say = (text, bad) => { const s = $('#saved'); s.textContent = text; s.classList.toggle('error', !!bad); };
  view.addEventListener('change', async e => {
    const t = e.target, form = t.closest('[data-product]');
    if (!t.reportValidity()) return;
    try {
      if (form) await db.saveProduct(form.dataset.product, { price: Number(form.price.value), is_best_seller: form.best.checked, is_available: form.on.checked });
      else if (t.dataset.stock) await db.setStock(t.dataset.stock, Math.max(0, Math.floor(Number(t.value) || 0)));
      else if (t.dataset.person) await db.setRole(t.dataset.person, t.value);
      else return;
      say(`Saved at ${new Date().toLocaleTimeString('vi-VN')}`);
      if (t.dataset.stock) go();
    } catch (err) { say(`Not saved: ${err.message}`, true); }
  });
  view.addEventListener('submit', e => e.preventDefault());
  go();
}
