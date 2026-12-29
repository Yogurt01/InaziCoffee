// What each role is for and what it can open. The database enforces the same rules: see supabase/roles.sql.
export const ROLES = {
  customer: { name: 'Customer', job: 'Browse the menu, build a drink, order and follow it.', home: 'index.html', tabs: [] },
  barista: { name: 'Barista', job: 'Take payment, make drinks, mark what’s sold out.', home: 'barista.html', tabs: ['board'] },
  manager: { name: 'Manager', job: 'Run the day: menu, prices, stock and the board.', home: 'admin.html', tabs: ['today', 'menu', 'stock', 'team', 'board'] },
  owner: { name: 'Owner', job: 'See how the business is doing and who can do what.', home: 'admin.html', tabs: ['reports', 'today', 'menu', 'stock', 'team', 'board'] },
  developer: { name: 'Developer', job: 'Check the system and the drawings. No customer or sales data.', home: 'admin.html', tabs: ['system', 'drawings'] },
};
export const STAFF = Object.keys(ROLES).filter(r => r !== 'customer');
export const can = (role, tab) => !!ROLES[role]?.tabs.includes(tab);
