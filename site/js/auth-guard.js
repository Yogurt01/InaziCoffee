import { connect } from './db.js';
import { ROLES, can } from './roles.js';

/**
 * Opens a staff page only for roles that may use it. Others go to their own home page,
 * and visitors go to sign-in. This is for convenience: the database policies are the real lock.
 */
export async function guard(tab) {
  const db = await connect();
  let me = null;
  try { me = await db.session(); } catch (err) { console.error(err); }
  if (!me || !ROLES[me.role]) { location.replace('login.html'); return null; }
  if (tab && !can(me.role, tab)) { location.replace(ROLES[me.role].home); return null; }
  return { db, me };
}
