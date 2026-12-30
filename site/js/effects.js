import { draw } from './art.js';
import { money, esc, SHOP } from './shop.js';

const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* Hero: the drink sets the colour of the whole first screen. */
export function hero(drinks, onAdd) {
  const best = drinks.filter(p => p.best);
  const picks = [];
  // One best seller per background colour, so every change is a real change.
  for (const p of [...best, ...drinks]) if (picks.length < 5 && !picks.some(x => x.bg === p.bg)) picks.push(p);
  if (!picks.length) return;
  const root = $('.hero'), cup = $('.hero-cup'), tag = $('.hero-tag'), dots = $('.swatches');
  let at = 0, timer;
  dots.innerHTML = picks.map((p, i) => `<button type="button" style="background:${p.bg}" data-i="${i}" aria-label="Show ${esc(p.name)}"></button>`).join('');
  const show = i => {
    at = i;
    const p = picks[i];
    root.style.setProperty('--field', p.bg);
    cup.innerHTML = draw(p.art);
    cup.classList.remove('pour'); void cup.offsetWidth; cup.classList.add('pour', 'alive');
    tag.hidden = false;
    tag.querySelector('strong').textContent = p.name;
    tag.querySelector('button').textContent = `Add ${money(p.price)}`;
    dots.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  };
  const stop = () => clearInterval(timer);
  dots.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { stop(); show(Number(b.dataset.i)); } });
  tag.querySelector('button').addEventListener('click', () => { stop(); onAdd(picks[at]); });
  show(0);
  if (!still.matches) {
    timer = setInterval(() => { if (!document.hidden && scrollY < innerHeight && !root.matches(':hover, :focus-within') && !$('dialog[open]')) show((at + 1) % picks.length); }, 5200);
  }
}

/* Voltage: choose by how awake you want to be. */
const LEVELS = [
  ['Not at all', '#BFD7EA'], ['Barely', '#BFE3D0'], ['Gently', '#CFE3A1'],
  ['Awake', '#FFD23F'], ['Wide awake', '#FFB454'], ['Don’t blink', '#E07A5F'],
];
export function voltage(drinks, onOpen) {
  const root = $('.volt'), range = $('#volt-range'), word = $('.volt-word'), picks = $('.picks');
  $('.volt-meter').innerHTML = '<svg viewBox="0 0 64 104"><path d="M42 3L4 58H27L16 100L60 42H36Z"/></svg>'.repeat(5);
  const known = drinks.filter(p => p.caffeine !== null);
  if (!known.length) { root.hidden = true; return; }
  const set = () => {
    const v = Number(range.value);
    root.dataset.v = v;
    root.style.setProperty('--field', LEVELS[v][1]);
    word.textContent = LEVELS[v][0];
    range.setAttribute('aria-valuetext', LEVELS[v][0]);
    root.querySelectorAll('.volt-meter svg').forEach((s, i) => s.classList.toggle('on', i < v));
    const best = known.filter(p => p.caffeine === v).sort((a, b) => b.best - a.best).slice(0, 4);
    picks.innerHTML = best.map(p => `<button type="button" class="pick" data-id="${esc(p.id)}">${draw(p.art)}<span><b>${esc(p.name)}</b>${money(p.price)}</span></button>`).join('');
  };
  range.addEventListener('input', set);
  picks.addEventListener('click', e => { const b = e.target.closest('.pick'); if (b) onOpen(known.find(p => p.id === b.dataset.id)); });
  set();
}

/* Space: one long drawing, four places to look. */
function space() {
  const box = $('.scene'), svg = $('.scene svg'), zones = [...document.querySelectorAll('.zone')];
  let on = null;
  const view = () => {
    const W = box.clientWidth, H = box.clientHeight, w = svg.clientWidth;
    const narrow = w > W * 1.4;
    const z = on ?? (narrow ? zones[1] : null);
    zones.forEach(b => b.setAttribute('aria-pressed', b === z));
    if (!z) { svg.style.transform = ''; return; }
    const k = narrow ? 1 : 1.9;
    const x = Math.min(0, Math.max(W - w * k, W / 2 - w * k * Number(z.dataset.x)));
    svg.style.transform = `translate(${x}px, ${(H - H * k) * .85}px) scale(${k})`;
  };
  zones.forEach(b => b.addEventListener('click', () => { on = on === b ? null : b; view(); }));
  new ResizeObserver(view).observe(box);
}

/* Opening hours, read in the shop's own time zone. */
function hours() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: SHOP.timeZone, weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = Number(p.hour);
  const [from, to] = SHOP.hours[day];
  const next = SHOP.hours[(day + 1) % 7][0];
  $('#open-now').textContent = h >= from && h < to ? `Open now until ${to}:00` : `Closed. Opens ${h < from ? `at ${from}:00` : `tomorrow at ${next}:00`}`;
}

/* Next date for each weekly event. */
function dates() {
  const section = $('.events');
  const found = [...section.querySelectorAll('.ticket time')].map(t => {
    const d = new Date();
    d.setDate(d.getDate() + ((Number(t.dataset.day) - d.getDay() + 7) % 7 || 7));
    t.innerHTML = `<b>${d.getDate()}</b>${d.toLocaleDateString('en-GB', { weekday: 'long' })}<br>${d.toLocaleDateString('en-GB', { month: 'long' })}`;
    return [d, t.closest('.ticket')];
  });
  found.sort((a, b) => a[0] - b[0]).forEach(([, ticket]) => section.append(ticket));
}

const intro = $('.intro');
intro?.addEventListener('click', () => intro.remove());
setTimeout(() => intro?.remove(), 2100);
space(); hours(); dates();
