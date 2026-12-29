import { loadMenu } from './store.js';
import { optionGroups, isDrink } from './menu-data.js';
import { addToCart, cartTotal, mountLines, getCart, saveCart } from './cart.js';
import { draw } from './art.js';
import { money, esc, bolts, icon } from './shop.js';
import { hero, voltage } from './effects.js';

const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const list = $('#menu-list'), rail = $('#menu-rail'), chips = $('#menu-filters'), search = $('#menu-search');
const sheet = $('#sheet'), drawer = $('#drawer');
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

const FILTERS = {
  best: ['Best sellers', p => p.best],
  iced: ['Iced', p => p.tags?.includes('iced')],
  hot: ['Hot', p => p.tags?.includes('hot')],
  dairy: ['Dairy-free', p => p.tags && !p.tags.includes('dairy')],
  calm: ['Caffeine-free', p => p.caffeine === 0],
};
const active = new Set();
let menu, spy;

// On desktop, wide cards lead each group so that rows of four always end full.
const card = (p, wide) => `
  <article class="card${wide ? ' wide' : ''}" style="--field:${p.bg}" data-id="${esc(p.id)}">
    ${p.best ? '<span class="best">Best</span>' : ''}
    <figure>${draw(p.art)}</figure>
    <div class="card-body">
      <h4><button type="button" data-open>${esc(p.name)}</button></h4>
      <p>${esc(p.description)}</p>
      <div class="card-foot"><span class="price">${money(p.price)}</span>${p.caffeine ? bolts(p.caffeine) : ''}
        <button type="button" class="btn square add" data-add aria-label="Add ${esc(p.name)} to cart">${icon('plus')}</button></div>
    </div>
  </article>`;

function render() {
  const q = plain(search.value.trim());
  const show = menu.products.filter(p =>
    [...active].every(k => FILTERS[k][1](p)) && (!q || plain(`${p.name} ${p.description}`).includes(q)));
  const groups = menu.categories.map(c => [c, show.filter(p => p.category === c.slug)]).filter(g => g[1].length);
  list.innerHTML = groups.length ? groups.map(([c, items]) => `
    <section class="group" id="c-${esc(c.slug)}"><header><h3>${esc(c.name)}</h3><p>${esc(c.note)}</p></header>
    <div class="grid">${items.map((p, i) => card(p, i < (4 - items.length % 4) % 4)).join('')}</div></section>`).join('')
    : '<p class="empty">Nothing matches that. <button type="button" class="chip" id="clear">Clear search and filters</button></p>';
  rail.innerHTML = groups.map(([c]) => `<a href="#c-${esc(c.slug)}">${esc(c.name)}</a>`).join('');
  $('#menu-status').textContent = `${show.length} items`;
  watch();
}

function watch() {
  spy?.disconnect();
  spy = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) {
      rail.querySelectorAll('a').forEach(a => {
        const on = a.hash === `#${e.target.id}`;
        a.toggleAttribute('aria-current', on);
        if (on) rail.scrollTo({ left: a.offsetLeft - rail.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
      });
    }
  }, { rootMargin: '-30% 0px -65%' });
  list.querySelectorAll('.group').forEach(g => spy.observe(g));
}

const find = id => menu.products.find(p => p.id === id);
const defaults = p => optionGroups(p).filter(g => !g.multi).map(g => ({ name: g.name, value: g.values[0][0], price: g.values[0][1] }));

function toast(text) {
  $('.toast')?.remove();
  const t = Object.assign(document.createElement('div'), { className: 'toast', textContent: text });
  t.setAttribute('role', 'status');
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}

// The drink you picked jumps out of its card and into the cart button.
function fly(art) {
  const to = $('.cart-btn');
  const bump = () => { to.classList.remove('bump'); void to.offsetWidth; to.classList.add('bump'); };
  if (still.matches || !art) return bump();
  const a = art.getBoundingClientRect(), b = to.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'flyer';
  f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
  f.append(art.cloneNode(true));
  f.firstChild.style.cssText = 'height:100%;width:100%';
  document.body.append(f);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  f.animate([
    { transform: 'none' },
    { transform: `translate(${x * .35}px, ${Math.min(y * .5, 0) - 70}px) scale(.75) rotate(-14deg)`, offset: .45 },
    { transform: `translate(${x}px, ${y}px) scale(.12) rotate(24deg)` },
  ], { duration: 720, easing: 'cubic-bezier(.4,0,.5,1)' }).finished.finally(() => { f.remove(); bump(); });
}

function add(p, qty, options, note, art) {
  addToCart(p, qty, options, note);
  fly(art);
  toast(`${qty > 1 ? `${qty} × ` : ''}${p.name} added`);
}

function open(p) {
  const groups = optionGroups(p);
  const allergens = (p.tags || []).filter(t => ['dairy', 'egg', 'gluten', 'nuts'].includes(t));
  sheet.innerHTML = `
    <button type="button" class="btn square close" aria-label="Close" data-close>${icon('x')}</button>
    <form method="dialog" style="--field:${p.bg}">
      <div class="sheet-art"></div>
      <div class="sheet-body">
        <div><h2 id="sheet-title">${esc(p.name)}</h2><p>${esc(p.description)}</p></div>
        ${p.caffeine ? `<p>${bolts(p.caffeine)} Caffeine ${p.caffeine} of 5</p>` : ''}
        ${groups.map((g, i) => `<fieldset><legend>${g.name}</legend><div class="opts">${g.values.map(([v, extra], j) => `
          <label><input class="sr" type="${g.multi ? 'checkbox' : 'radio'}" name="g${i}" value="${j}" ${!g.multi && !j ? 'checked' : ''}><span>${v}${extra ? `<small>+${money(extra)}</small>` : ''}</span></label>`).join('')}</div></fieldset>`).join('')}
        <div><label class="label" for="note">Note for the barista</label><input class="field" id="note" maxlength="120" autocomplete="off"></div>
        ${p.tags ? `<p>${allergens.length ? `Contains ${allergens.join(', ')}. ` : ''}Tell us about allergies when you order.</p>` : ''}
        <div class="sheet-foot"><div class="qty"><button type="button" data-q="-1" aria-label="One fewer">−</button><output>1</output><button type="button" data-q="1" aria-label="One more">+</button></div>
          <button class="btn go" id="sheet-add"></button></div>
      </div>
    </form>`;
  const form = sheet.querySelector('form'), art = form.querySelector('.sheet-art'), out = form.querySelector('output');
  let qty = 1, last = '';
  const chosen = () => groups.flatMap((g, i) => [...form.querySelectorAll(`[name=g${i}]:checked`)]
    .map(el => ({ name: g.name === 'Extras' ? 'Extra' : g.name, value: g.values[el.value][0], price: g.values[el.value][1] })));
  const update = () => {
    const o = chosen(), has = v => o.some(x => x.value === v);
    const look = { pearls: has('Pearls'), foam: has('Salted cream'), ice: has('No ice') ? 0 : has('Less ice') ? 2 : undefined };
    const size = groups.length ? o.find(x => x.name === 'Size')?.value : undefined;
    if (JSON.stringify(look) !== last) { last = JSON.stringify(look); art.innerHTML = draw(p.art, look); }
    art.querySelector('.art > g').style.transform = `scale(${{ S: .84, M: .92 }[size] || 1})`;
    out.textContent = qty;
    $('#sheet-add').textContent = `Add ${money((p.price + o.reduce((s, x) => s + x.price, 0)) * qty)}`;
  };
  form.addEventListener('change', update);
  form.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { qty = Math.min(20, Math.max(1, qty + Number(b.dataset.q))); update(); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const svg = art.querySelector('.art');
    add(p, qty, chosen(), $('#note').value.trim(), svg);
    sheet.close();
  });
  update();
  sheet.showModal();
  sheet.scrollTop = 0;
}

for (const d of [sheet, drawer]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
$('.cart-btn').addEventListener('click', () => drawer.showModal());
mountLines($('#drawer-lines'), cart => {
  $('#drawer-total').textContent = money(cartTotal(cart));
  $('#drawer footer').hidden = !cart.length;
});
$('#drawer-lines').addEventListener('click', e => { if (e.target.closest('a')) drawer.close(); });

chips.innerHTML = Object.entries(FILTERS).map(([k, [t]]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="false">${t}</button>`).join('');
chips.addEventListener('click', e => {
  const b = e.target.closest('[data-f]');
  if (!b || !menu) return;
  const k = b.dataset.f, on = !active.has(k);
  if (on) { active.add(k); if (k === 'iced') active.delete('hot'); if (k === 'hot') active.delete('iced'); } else active.delete(k);
  chips.querySelectorAll('[data-f]').forEach(c => c.setAttribute('aria-pressed', active.has(c.dataset.f)));
  render();
});
search.addEventListener('input', () => menu && render());
list.addEventListener('click', e => {
  if (e.target.closest('#clear')) {
    search.value = ''; active.clear();
    chips.querySelectorAll('[data-f]').forEach(c => c.setAttribute('aria-pressed', false));
    return render();
  }
  const el = e.target.closest('.card');
  if (!el) return;
  const p = find(el.dataset.id);
  if (e.target.closest('[data-add]')) add(p, 1, defaults(p), '', el.querySelector('.art'));
  else if (e.target.closest('[data-open]')) open(p);
});

list.innerHTML = `<div class="group grid">${'<div class="skeleton"></div>'.repeat(4)}</div>`;
menu = await loadMenu();
if (menu.mode === 'live') {
  // A cart filled while offline becomes a real order once its items exist in the database.
  saveCart(getCart().map(i => { const p = find(i.product.id); return p && i.product.demo ? { ...i, product: { ...i.product, price: p.price, demo: undefined } } : i; }));
}
render();
const drinks = menu.products.filter(isDrink);
hero(drinks, p => add(p, 1, defaults(p), '', $('.hero-cup .art')));
voltage(drinks, open);
