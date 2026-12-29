// Shop facts in one place. Inazi is a fictional shop.
export const SHOP = {
  timeZone: 'Asia/Ho_Chi_Minh',
  // [opens, closes] in 24-hour time, Sunday first.
  hours: [[8, 21], [7, 20], [7, 20], [7, 20], [7, 20], [7, 20], [8, 21]],
};

export const money = n =>
  n < 1000 ? `$${Number(n).toFixed(2)}` // rows from the first version of the menu were priced in dollars
    : `${Number(n).toLocaleString('vi-VN')}đ`;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const BOLT = 'M7.2 .8L.9 9.4H4.6L2.8 16.2L10.1 6.8H6.2Z';
export const bolts = n =>
  `<span class="bolts" role="img" aria-label="Caffeine ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 11 17" class="${i <= n ? 'on' : ''}"><path d="${BOLT}"/></svg>`).join('')}</span>`;

const ICONS = {
  plus: 'M12 4v16M4 12h16', x: 'M5 5l14 14M19 5L5 19', search: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L21 21',
};
export const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

/** Works on plain http too, where crypto.randomUUID is missing. */
export const uuid = () => '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c =>
  (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
