import { supabase } from '../lib/supabase.js';

/**
 * RBAC Route Guard.
 * Include this script on any protected page (admin.html, barista.html).
 * It checks the active Supabase session and the user's role from the profiles table.
 * If unauthorized, redirects to index.html.
 *
 * @param {string[]} allowedRoles - Array of roles allowed on this page, e.g. ['admin'] or ['admin', 'barista']
 */
export async function guardRoute(allowedRoles) {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    window.location.href = 'login.html';
    return null;
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', session.user.id)
    .single();

  if (error || !profile || !allowedRoles.includes(profile.role)) {
    window.location.href = 'index.html';
    return null;
  }

  return { session, profile };
}
