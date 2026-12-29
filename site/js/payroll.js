// Pay sums, shared by the owner's payroll and each person's own page.
// Wages for a month are paid on SHOP.payday of the month after.
import { SHOP } from './shop.js';

export const monthStart = (d = new Date(), add = 0) => new Date(d.getFullYear(), d.getMonth() + add, 1);
export const monthKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
export const monthName = d => d.toLocaleDateString('en-GB', { month: 'long' });
const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const isPaid = (payments, id, month) => payments.find(p => p.profile_id === id && String(p.month).slice(0, 10) === monthKey(month));

/** Hours one person has worked between two dates. Shifts still ahead don't count yet. */
export function hoursWorked(shifts, id, from, to, now = new Date()) {
  const end = Math.min(to, now);
  return shifts.filter(s => s.profile_id === id).reduce((sum, s) => sum + Math.max(0, Math.min(new Date(s.ends_at), end) - Math.max(new Date(s.starts_at), from)) / 36e5, 0);
}

/** The month being paid next: last month while anyone is still owed for it, otherwise this one. */
export function payPeriod({ ids, shifts, payments, now = new Date() }) {
  const last = monthStart(now, -1), current = monthStart(now);
  const owed = ids.some(id => hoursWorked(shifts, id, last, current, now) > 0 && !isPaid(payments, id, last));
  const month = owed ? last : current;
  const payday = new Date(month.getFullYear(), month.getMonth() + 1, SHOP.payday);
  const days = Math.round((payday - midnight(now)) / 864e5);
  return { month, end: monthStart(month, 1), payday, days, closed: owed };
}

export const paydayWords = days => days > 1 ? `Payday is in ${days} days` : days === 1 ? 'Payday is tomorrow' : days === 0 ? 'Payday is today' : `Payday was ${-days} day${days === -1 ? '' : 's'} ago`;
