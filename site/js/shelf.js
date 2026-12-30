// Drawings for the back office: storeroom containers filled to their real level, and the people who work here.
import { esc } from './shop.js';

const SHAPES = {
  jar: ['M18 34H82V112H18Z', 'M26 18H74V34H26Z', 34],
  carton: ['M22 42H78V112H22Z', 'M22 42L34 16H66L78 42Z', 42],
  sack: ['M20 36Q8 74 16 112H84Q92 74 80 36Z', 'M22 14L32 36H68L78 14Z', 36],
  can: ['M18 32H82V112H18Z', 'M13 22H87V33H13Z', 32],
  crate: ['M10 44H90V112H10Z', 'M10 44L20 28H80L90 44Z', 44],
};
const COLOURS = { robusta: '#5B3420', arabica: '#C98F5E', fresh: '#FFF6E6', oat: '#E9CF9F', condensed: '#F6E3B4', matcha: '#7FA83E', tapioca: '#2A1710', tea: '#B4561A', orange: '#FF9A1F', roll: '#D9A25B', egg: '#FFD9B8', cup: '#BFD7EA' };
const kind = i => /bean/i.test(i.item_name) ? 'sack' : i.unit === 'liters' ? 'carton' : i.unit === 'cans' ? 'can' : i.unit === 'pcs' ? 'crate' : 'jar';

export const full = i => Math.max(i.quantity, i.min_stock_level * 3, 1);
export const isLow = i => i.quantity <= i.min_stock_level;
export const daysLeft = i => i.daily_use > 0 ? Math.floor(i.quantity / i.daily_use) : null;

export function container(i) {
  const [body, top, y0] = SHAPES[kind(i)], id = `c${String(i.id).replace(/\W/g, '')}`;
  const y = q => 112 - (112 - y0) * Math.min(1, q / full(i));
  const fill = Object.entries(COLOURS).find(([k]) => i.item_name.toLowerCase().includes(k))?.[1] || '#E07A5F';
  return `<svg viewBox="4 8 92 110" class="container" aria-hidden="true"><g stroke="#000" stroke-width="4" stroke-linejoin="round"><clipPath id="${id}"><path d="${body}"/></clipPath>
    <path d="${body}" fill="#fff"/><g clip-path="url(#${id})"><rect class="level" x="0" y="${y(i.quantity)}" width="100" height="120" fill="${fill}"/><path d="M70 0H100V120H74Z" fill="#000" fill-opacity=".12" stroke="none"/></g>
    <path d="M8 ${y(i.min_stock_level)}H92" stroke-dasharray="2 7" stroke-linecap="round"/><path d="${top}" fill="${isLow(i) ? '#D6336C' : '#fff'}"/><path d="${body}" fill="none"/></g></svg>`;
}

export const shelf = items => `<ul class="shelf">${items.map(i => {
  const days = daysLeft(i);
  return `<li class="${isLow(i) ? 'low' : ''}">${container(i)}<div><b>${i.quantity} ${esc(i.unit)}</b><span>${esc(i.item_name)}</span><small>${days === null ? `Reorder at ${i.min_stock_level}` : days < 1 ? 'Runs out today' : `${days} day${days === 1 ? '' : 's'} left`}</small></div></li>`;
}).join('')}</ul>`;

const SHIRTS = ['#FFD23F', '#BFD7EA', '#D6336C', '#7FA83E', '#E07A5F', '#FFB454', '#fff'], SKINS = ['#D9A074', '#F0C29C', '#8A5A3C'], HAIR = ['#2A1710', '#A4481F', '#000'];
const CUTS = ['M-27 6Q-30 -26 2 -26Q32 -26 27 8Q18 -8 -4 -8Q-20 -8 -27 6Z', 'M-30 30Q-34 -28 2 -28Q36 -28 30 30H18Q26 4 14 -8Q-4 2 -20 -4Q-24 8 -18 30Z', 'M-25 -2Q-26 -28 0 -28Q28 -28 25 -2Q12 -14 0 -14Q-14 -14 -25 -2ZM-10 -26a11 8 0 0120 0z'];
/** The same person always gets the same face. */
export function face(id) {
  const n = [...String(id)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261), pick = (list, by) => list[Math.floor(n / by) % list.length];
  return `<svg viewBox="-42 -38 84 104" class="face" aria-hidden="true"><g stroke="#000" stroke-width="4" stroke-linejoin="round"><path d="M-34 130V62Q-34 34 0 34Q34 34 34 62V130Z" fill="${pick(SHIRTS, 1)}"/><circle cy="6" r="25" fill="${pick(SKINS, 7)}"/><path d="${pick(CUTS, 21)}" fill="${pick(HAIR, 63)}"/><path d="M-20 62H20V130H-20Z" fill="${n % 7 === 6 ? '#E07A5F' : '#fff'}"/></g></svg>`;
}
