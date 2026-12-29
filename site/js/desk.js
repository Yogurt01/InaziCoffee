// The page each role lands on, built around the questions that role asks first.
import { ROLES, STAFF, ABILITIES } from './roles.js';
import { SHOP, money, esc } from './shop.js';
import { shelf, face, isLow, daysLeft, full } from './shelf.js';
import { hoursWorked, monthStart, monthKey, monthName, payPeriod, paydayWords, isPaid } from './payroll.js';

const clock = d => new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayName = d => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const hrs = n => `${n.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} h`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const roleOf = p => p.role === 'admin' ? 'owner' : p.role;
const toOrder = i => Math.max(1, Math.ceil(i.min_stock_level * 3 - i.quantity));

export function deskViews({ db, me, midnight, sold, sum, columns, bars, tally }) {
  const ahead = n => midnight(-n);
  const onNow = shifts => { const now = new Date(); return shifts.filter(s => new Date(s.starts_at) <= now && new Date(s.ends_at) > now); };

  async function payroll(people) {
    const now = new Date();
    const [shifts, rates, payments] = await Promise.all([db.shifts(monthStart(now, -1), ahead(8)), db.rates(), db.payments()]);
    const rate = new Map(rates.map(r => [r.profile_id, r.hourly_rate]));
    const period = payPeriod({ ids: people.map(p => p.id).filter(id => rate.has(id)), shifts, payments, now });
    const rows = people.map(p => {
      const hours = hoursWorked(shifts, p.id, period.month, period.end, now);
      const mine = shifts.filter(s => s.profile_id === p.id).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
      return { ...p, role: roleOf(p), rate: rate.get(p.id), hours, owed: Math.round(hours * (rate.get(p.id) || 0)), paid: isPaid(payments, p.id, period.month), now: onNow(mine)[0], next: mine.find(s => new Date(s.starts_at) > now) };
    });
    const wages = from => rows.reduce((s, r) => s + hoursWorked(shifts, r.id, from, monthStart(from, 1), now) * (r.rate || 0), 0);
    return { shifts, payments, period, rows, wages, owed: rows.filter(r => !r.paid).reduce((s, r) => s + r.owed, 0) };
  }

  const whereabouts = r => r.now ? `<span class="tag on">On until ${clock(r.now.ends_at)}</span>` : r.next ? `<span class="tag">Next: ${dayName(r.next.starts_at)}, ${clock(r.next.starts_at)}</span>` : '<span class="tag">No shifts planned</span>';
  // One block for each day until the money lands.
  const countdown = ({ days, payday }) => days < 0 ? '' : `<ol class="countdown" aria-hidden="true">${Array.from({ length: days + 1 }, (_, i) => { const d = midnight(-i); return `<li class="${i === days ? 'payday' : ''}"><b>${d.getDate()}</b>${i === days ? 'Payday' : days < 12 ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : ''}</li>`; }).join('')}</ol>`;

  const timeline = (shifts, people, day) => {
    const [open, close] = SHOP.hours[day.getDay()], from = open - 1, span = close - open + 2;
    const at = d => Math.max(0, Math.min(100, ((new Date(d) - day) / 36e5 - from) / span * 100));
    const rows = people.map(p => [p, shifts.filter(s => s.profile_id === p.id && new Date(s.ends_at) > day && new Date(s.starts_at) < new Date(+day + 864e5))]).filter(r => r[1].length);
    const bare = Array.from({ length: close - open }, (_, i) => open + i).filter(h => !shifts.some(s => rows.some(r => r[0].id === s.profile_id && r[0].role === 'barista') && people.find(p => p.id === s.profile_id)?.role === 'barista' && new Date(s.starts_at) <= +day + h * 36e5 && new Date(s.ends_at) >= +day + (h + 1) * 36e5));
    const now = (new Date() - day) / 36e5;
    return `<div class="timeline">${rows.map(([p, list]) => `<div class="who">${face(p.id)}<b>${esc(p.full_name)}</b></div><div class="track-line">${list.map(s => `<i class="${p.role}" style="left:${at(s.starts_at)}%;width:${at(s.ends_at) - at(s.starts_at)}%">${clock(s.starts_at)} to ${clock(s.ends_at)}</i>`).join('')}${now > from && now < from + span ? `<u style="left:${(now - from) / span * 100}%"></u>` : ''}</div>`).join('') || '<p class="none">Nobody is on the roster</p>'}</div>
      ${bare.length ? `<p class="warn"><b>No barista</b> ${groups(bare).map(([a, b]) => `${a}:00 to ${b}:00`).join(', ')}</p>` : `<p>A barista is on for every open hour, ${open}:00 to ${close}:00.</p>`}`;
  };
  const groups = hours => hours.reduce((g, h) => { const last = g.at(-1); if (last && last[1] === h) last[1] = h + 1; else g.push([h, h + 1]); return g; }, []);

  const access = () => `<div class="table"><table class="matrix"><thead><tr><th>Can they…</th>${Object.values(ROLES).map(r => `<th>${r.name}</th>`).join('')}</tr></thead><tbody>${ABILITIES.map(([name, who]) => `<tr><td><b>${name}</b></td>${Object.keys(ROLES).map(r => `<td class="${who.includes(r[0]) ? 'yes' : ''}">${who.includes(r[0]) ? 'Yes' : 'No'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  return {
    // Owner: how is the money, what is in the storeroom, who works here and when are they paid?
    async overview() {
      const now = new Date(), first = monthStart(now), before = monthStart(now, -1);
      const [orders, items, team] = await Promise.all([db.ordersSince(before).then(sold), db.inventory(), db.team()]);
      const pay = await payroll(team);
      const mine = orders.filter(o => new Date(o.created_at) >= first);
      const sameDay = new Date(Math.min(new Date(now.getFullYear(), now.getMonth() - 1, now.getDate(), now.getHours(), now.getMinutes()), first));
      const then = sum(orders.filter(o => new Date(o.created_at) < sameDay)), total = sum(mine);
      const change = then ? Math.round((total / then - 1) * 100) : null;
      const today = sum(mine.filter(o => new Date(o.created_at) >= midnight()));
      const stockUsed = items.reduce((s, i) => s + (i.daily_use || 0) * (i.unit_cost || 0), 0) * ((now - first) / 864e5);
      const wages = pay.wages(first), left = total - stockUsed - wages;
      const part = n => Math.max(0, n / Math.max(total, stockUsed + wages, 1) * 100);
      const days = Array.from({ length: now.getDate() }, (_, i) => new Date(now.getFullYear(), now.getMonth(), i + 1)).map(d => ({ tick: String(d.getDate()), label: dayName(d), value: sum(mine.filter(o => new Date(o.created_at).getDate() === d.getDate())) }));
      const low = items.filter(isLow), worth = items.reduce((s, i) => s + i.quantity * (i.unit_cost || 0), 0);
      const order = [...items].sort((a, b) => isLow(b) - isLow(a) || (daysLeft(a) ?? 999) - (daysLeft(b) ?? 999));
      return `<section class="ask money"><div><h2>Revenue in ${monthName(now)}</h2><strong>${money(total)}</strong>
          <p>${change === null ? 'Nothing to compare with yet.' : `${change >= 0 ? 'Up' : 'Down'} ${Math.abs(change)}% on the same days in ${monthName(before)}.`} Today so far: ${money(today)}.</p>
          <a class="btn" href="#reports">See the reports</a></div>
          <div class="panel"><h3>By day</h3>${columns(days, `Revenue by day in ${monthName(now)}`)}</div>
          <div class="split"><h3>Where it goes</h3><div class="split-bar" aria-hidden="true"><i style="width:${part(stockUsed)}%;background:#5B3420"></i><i style="width:${part(wages)}%;background:var(--sky)"></i><i style="width:${part(left)}%;background:var(--matcha)"></i></div>
            <dl><div><dt><i style="background:#5B3420"></i>Ingredients</dt><dd>${money(Math.round(stockUsed / 1000) * 1000)}</dd></div><div><dt><i style="background:var(--sky)"></i>Wages</dt><dd>${money(Math.round(wages / 1000) * 1000)}</dd></div><div><dt><i style="background:var(--matcha)"></i>${left < 0 ? 'Short by' : 'Left over'}</dt><dd>${money(Math.round(Math.abs(left) / 1000) * 1000)}</dd></div></dl>
            <p>Estimate, before rent and bills. Ingredients use each item’s usual daily amount.</p></div></section>
        <section class="ask store"><div class="ask-head"><h2>${low.length ? `${plural(low.length, 'item')} to reorder` : 'The storeroom is full enough'}</h2><p>${low.length ? `${esc(low.map(i => i.item_name).join(', '))}.` : 'Nothing is at its reorder line.'} The shelves hold ${money(worth)} of stock.</p><a class="btn" href="#stock">Open the storeroom</a></div>${shelf(order)}</section>
        <section class="ask people"><div class="ask-head"><h2>${paydayWords(pay.period.days)}</h2><p>${plural(pay.rows.length, 'person').replace('persons', 'people')} on the team. ${money(pay.owed)} owed for ${monthName(pay.period.month)}${pay.period.closed ? '' : ' so far'}.</p><a class="btn" href="#team">People and pay</a></div>${countdown(pay.period)}
          <ul class="crew">${pay.rows.map(r => `<li>${face(r.id)}<div><b>${esc(r.full_name)}</b><span>${ROLES[r.role]?.name || esc(r.role)}</span>${r.rate ? `${whereabouts(r)}<span class="due">${r.paid ? 'Paid' : money(r.owed)}</span>` : ''}</div></li>`).join('')}</ul></section>`;
    },

    async team() {
      const pay = await payroll(await db.team()), { period } = pay, names = new Map(pay.rows.map(r => [r.id, r.full_name]));
      return `<section class="ask people"><div class="ask-head"><h2>${paydayWords(period.days)}</h2><p>${money(pay.owed)} to pay for ${monthName(period.month)}${period.closed ? '' : ' so far'}, on ${dayName(period.payday)}. ${period.closed ? '' : `You can mark it paid once ${monthName(period.month)} is over.`}</p></div>${countdown(period)}</section>
        <ul class="payroll">${pay.rows.map(r => `<li>${face(r.id)}<div class="name"><b>${esc(r.full_name || 'No name')}</b>${r.id === me.id ? `<span>${ROLES[r.role].name}, that’s you</span>` : `<select class="field" data-person="${esc(r.id)}" aria-label="Role for ${esc(r.full_name)}">${STAFF.map(x => `<option value="${x}" ${x === r.role ? 'selected' : ''}>${ROLES[x].name}</option>`).join('')}</select>`}${r.rate ? whereabouts(r) : ''}<small>Since ${new Date(r.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</small></div>
          ${r.role === 'owner' ? '' : `<label>Pay an hour<input class="field" type="number" min="1000" max="10000000" step="1000" data-rate="${esc(r.id)}" value="${r.rate ?? ''}" placeholder="Not on payroll" required></label>
          <div class="due"><span>${hrs(r.hours)} in ${monthName(period.month)}</span><strong>${money(r.paid ? r.paid.amount : r.owed)}</strong></div>
          <div>${r.paid ? `<span class="tag on">Paid ${dayName(r.paid.paid_at)}</span>` : r.rate && r.hours ? `<button type="button" class="btn go" data-pay="${esc(r.id)}" data-month="${monthKey(period.month)}" data-amount="${r.owed}" ${period.closed ? '' : 'disabled'}>Mark paid</button>` : ''}</div>`}</li>`).join('')}</ul>
        <h2 class="sub">Wages paid</h2><div class="table"><table><thead><tr><th>Name</th><th>For</th><th>Amount</th><th>Paid on</th><th><span class="sr">Undo</span></th></tr></thead><tbody>${pay.payments.map(p => `<tr><td><b>${esc(names.get(p.profile_id) || 'Former staff')}</b></td><td>${new Date(`${String(p.month).slice(0, 10)}T00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</td><td>${money(p.amount)}</td><td>${dayName(p.paid_at)}</td><td>${Date.now() - new Date(p.paid_at) < 864e5 ? `<button type="button" class="btn" data-unpay="${esc(p.id)}">Undo</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5">Nothing paid yet</td></tr>'}</tbody></table></div>
        <h2 class="sub">Who can do what</h2>${access()}`;
    },

    async stock() {
      const items = await db.inventory(), low = items.filter(isLow);
      const cost = low.reduce((s, i) => s + toOrder(i) * (i.unit_cost || 0), 0);
      const order = [...items].sort((a, b) => isLow(b) - isLow(a) || (daysLeft(a) ?? 999) - (daysLeft(b) ?? 999));
      return `<section class="ask store"><div class="ask-head"><h2>${low.length ? `${plural(low.length, 'item')} to reorder` : 'Nothing to reorder'}</h2><p>${low.length ? `Filling them up costs about ${money(cost)}.` : 'Everything is above its reorder line.'} The dotted line on each container is where to reorder.</p></div>${shelf(order)}</section>
        <h2 class="sub">Count the shelves</h2><div class="table"><table><thead><tr><th>Item</th><th>In stock</th><th>Lasts</th><th>Reorder at</th><th>Order</th><th>Value</th></tr></thead><tbody>${order.map(i => `
        <tr class="${isLow(i) ? 'low' : ''}"><td><b>${esc(i.item_name)}</b>${isLow(i) ? ' <span class="tag">Low</span>' : ''}</td>
        <td class="count-in"><label class="sr" for="s-${esc(i.id)}">${esc(i.item_name)} in stock</label><input class="field qty-in" id="s-${esc(i.id)}" data-stock="${esc(i.id)}" type="number" min="0" step="1" value="${i.quantity}" required> ${esc(i.unit)}</td>
        <td>${daysLeft(i) === null ? 'Unknown' : plural(daysLeft(i), 'day')}</td><td>${i.min_stock_level} ${esc(i.unit)}</td><td>${isLow(i) ? `<b>${toOrder(i)} ${esc(i.unit)}</b>` : 'Not yet'}</td><td>${i.unit_cost ? money(i.quantity * i.unit_cost) : ''}</td></tr>`).join('')}</tbody></table></div>`;
    },

    // Manager: is the floor covered, what has to be ordered, how is the day going?
    async shift() {
      const day = midnight();
      const [shifts, team, items, orders, products] = await Promise.all([db.shifts(day, ahead(1)), db.team(), db.inventory(), db.ordersSince(day).then(sold), db.products()]);
      const people = team.map(p => ({ ...p, role: roleOf(p) })), on = onNow(shifts), low = items.filter(isLow), off = products.filter(p => p.is_available === false);
      const names = on.map(s => people.find(p => p.id === s.profile_id)?.full_name).filter(Boolean), next = shifts.filter(s => new Date(s.starts_at) > new Date()).sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
      return `<section class="ask floor"><div class="ask-head"><h2>${names.length ? `${plural(names.length, 'person').replace('persons', 'people')} on the floor` : 'Nobody is on right now'}</h2><p>${names.length ? `${esc(names.join(', '))}.` : next ? `${esc(people.find(p => p.id === next.profile_id)?.full_name)} starts at ${clock(next.starts_at)}.` : 'No more shifts today.'}</p><a class="btn" href="#roster">Plan the roster</a></div>${timeline(shifts, people, day)}</section>
        <div class="trio"><section class="panel"><h2>Sales so far</h2><strong class="big-num">${money(sum(orders))}</strong><p>${plural(orders.length, 'order')} today</p>${bars(tally(orders, l => l.name).slice(0, 5))}</section>
        <section class="panel"><h2>To order</h2>${low.length ? `<ul class="todo">${low.map(i => `<li><b>${toOrder(i)} ${esc(i.unit)}</b> ${esc(i.item_name)}<small>${i.quantity} left${daysLeft(i) === null ? '' : `, lasts ${plural(daysLeft(i), 'day')}`}</small></li>`).join('')}</ul>` : '<p class="none">Nothing to order</p>'}<a class="btn" href="#stock">Count the shelves</a></section>
        <section class="panel"><h2>Sold out</h2>${off.length ? `<ul class="todo">${off.map(p => `<li>${esc(p.name)}</li>`).join('')}</ul>` : '<p class="none">Everything is on the menu</p>'}<a class="btn" href="#menu">Edit the menu</a></section></div>`;
    },

    async roster() {
      const [shifts, team] = await Promise.all([db.shifts(midnight(), ahead(7)), db.team()]);
      const people = team.map(p => ({ ...p, role: roleOf(p) })).filter(p => ['barista', 'manager'].includes(p.role));
      const d = ahead(1), iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return `<form id="add-shift" class="panel add-shift"><h2>Add a shift</h2><label>Who<select class="field" name="person">${people.map(p => `<option value="${esc(p.id)}">${esc(p.full_name)}</option>`).join('')}</select></label><label>Date<input class="field" type="date" name="date" value="${iso}" required></label><label>From<input class="field" type="time" name="from" value="07:00" required></label><label>To<input class="field" type="time" name="to" value="14:00" required></label><button class="btn go">Add shift</button></form>
        ${Array.from({ length: 7 }, (_, i) => ahead(i)).map((day, i) => { const own = shifts.filter(s => new Date(s.starts_at) >= day && new Date(s.starts_at) < ahead(i + 1)); return `<section class="ask floor day"><h2>${i ? dayName(day) : 'Today'}</h2><div>${timeline(own, people, day)}${own.length ? `<details><summary>Remove a shift</summary><div class="row">${own.map(s => `<button type="button" class="btn" data-unshift="${esc(s.id)}">${esc(people.find(p => p.id === s.profile_id)?.full_name || 'Someone')}, ${clock(s.starts_at)}</button>`).join('')}</div></details>` : ''}</div></section>`; }).join('')}`;
    },

    // Barista: when do I work next, and when am I paid?
    async mine() {
      const pay = await payroll([{ id: me.id, full_name: me.name, role: me.role }]), r = pay.rows[0], { period } = pay;
      const next = pay.shifts.filter(s => s.profile_id === me.id && new Date(s.ends_at) > new Date()).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
      const last = pay.payments.find(p => p.profile_id === me.id);
      return `<div class="mine"><section class="ask next">${face(me.id)}<div><h2>${r.now ? `You’re on until ${clock(r.now.ends_at)}` : r.next ? `You start ${midnight().toDateString() === new Date(r.next.starts_at).toDateString() ? 'today' : dayName(r.next.starts_at)} at ${clock(r.next.starts_at)}` : 'No shifts planned'}</h2><a class="btn dark" href="barista.html">Open the board</a></div></section>
        <section class="ask people"><h2>${paydayWords(period.days)}</h2><p>${r.rate ? `${hrs(r.hours)} in ${monthName(period.month)}${period.closed ? '' : ' so far'}, at ${money(r.rate)} an hour` : 'Ask the owner to set your hourly pay.'}</p><strong>${money(r.owed)}</strong>${countdown(period)}${last ? `<p>Last paid: ${money(last.amount)} on ${dayName(last.paid_at)}.</p>` : ''}</section></div>
        <h2 class="sub">Your next shifts</h2><ul class="tickets">${next.map(s => `<li><time><b>${new Date(s.starts_at).getDate()}</b>${new Date(s.starts_at).toLocaleDateString('en-GB', { weekday: 'short' })}</time><div><b>${clock(s.starts_at)} to ${clock(s.ends_at)}</b><span>${hrs((new Date(s.ends_at) - new Date(s.starts_at)) / 36e5)}</span></div></li>`).join('') || '<li class="none">Nothing planned yet</li>'}</ul>`;
    },

    access: async () => `<p>supabase/roles.sql enforces this table. Changing a page can’t open a door the database keeps shut.</p>${access()}`,
  };
}
