// What each role is for and what it can open. The database enforces the same rules: see supabase/roles.sql.
export const ROLES = {
  customer: { name: 'Customer', job: 'Order, follow your drink, collect points.', home: 'index.html', tabs: [] },
  barista: { name: 'Barista', job: 'Take payment, make drinks, check your shifts and pay.', home: 'barista.html', tabs: ['mine', 'board'] },
  manager: { name: 'Manager', job: 'Run the day: who’s on, what to order, menu and prices.', home: 'admin.html', tabs: ['shift', 'roster', 'stock', 'menu', 'today', 'board', 'mine'] },
  owner: { name: 'Owner', job: 'See the money, the storeroom, the team and payday.', home: 'admin.html', tabs: ['overview', 'reports', 'stock', 'team', 'roster', 'menu', 'board'] },
  developer: { name: 'Developer', job: 'Check the system and the drawings. No customer or sales data.', home: 'admin.html', tabs: ['system', 'access', 'drawings'] },
};
export const STAFF = Object.keys(ROLES).filter(r => r !== 'customer');
export const can = (role, tab) => !!ROLES[role]?.tabs.includes(tab);

// The same table as supabase/roles.sql, in words. b: barista, m: manager, o: owner, d: developer, c: customer.
export const ABILITIES = [
  ['Place an order', 'cbmo'], ['Take payment and move orders along', 'bmo'], ['Mark items sold out', 'bmo'],
  ['See own shifts and pay', 'bm'], ['Plan the roster', 'mo'], ['Change the menu and prices', 'mo'], ['Count the storeroom', 'mo'],
  ['See sales', 'mo'], ['See everyone’s pay and mark it paid', 'o'], ['Change people’s roles', 'o'], ['See row counts and system checks', 'd'],
];
