// The whole menu for the (fictional) shop. After editing, run
// `node scripts/build-seed.mjs` to regenerate supabase/seed-menu.sql.
import { parts } from './art.js';

export const CATEGORIES = [
  { slug: 'phin', name: 'Phin & Vietnamese', note: 'Slow-dripped robusta, condensed milk, plenty of ice.' },
  { slug: 'espresso', name: 'Espresso bar', note: 'Double shots, pulled to order. Hot or over ice.' },
  { slug: 'cold', name: 'Cold brew', note: 'Steeped cold for a long time, served straight from the fridge.' },
  { slug: 'tea', name: 'Tea', note: 'Whole-leaf tea, real fruit, chewy things at the bottom.' },
  { slug: 'matcha', name: 'Matcha & cacao', note: 'Whisked by hand, sweetened lightly.' },
  { slug: 'freeze', name: 'Freeze', note: 'Blended ice under a cloud of cream.' },
  { slug: 'soda', name: 'Fruit & soda', note: 'No coffee, no milk, lots of fizz.' },
  { slug: 'pastry', name: 'Pastry', note: 'Something sweet next to the cup.' },
  { slug: 'bites', name: 'Bánh mì & bites', note: 'Crisp, savoury, quick.' },
  { slug: 'takehome', name: 'Take home', note: 'Beans and bottles for your own kitchen.' },
];

const C = { esp: '#2A1710', coffee: '#5B3420', milk: '#FFF3DC', cond: '#F6E3B4', latte: '#C98F5E', tea: '#C4602B', matcha: '#7FA83E', cacao: '#6B3A26' };
const { slice, leaf } = parts;
const mint = leaf(84, 56, -18) + leaf(98, 54, 16);
const bits = {
  avo: '<path d="M70 192Q78 128 134 132Q128 190 70 192Z" fill="#8DBB4B" stroke="#000" stroke-width="4"/><path d="M82 180Q92 146 122 142" fill="none" stroke="#5C8A2A" stroke-width="5"/>',
  egg: '<circle cx="104" cy="164" r="17" fill="#FFB81C" stroke="#000" stroke-width="4"/>',
  butter: '<path d="M84 142H122V172H84Z" fill="#FFE27A" stroke="#000" stroke-width="4" transform="rotate(-10 103 157)"/>',
};

// k: caffeine 0-5 · tags: hot, iced, vegan, dairy, nuts, egg, gluten, meat · bg: card colour
const raw = [
  // Phin & Vietnamese
  ['phin', 'Cà Phê Sữa Đá', 45000, 'Robusta dripped through a phin onto condensed milk, stirred and poured over ice.', 4, ['iced', 'dairy'], '#E07A5F', { kind: 'phin', layers: [[C.cond, 1.1], [C.coffee, 3]] }, 1],
  ['phin', 'Cà Phê Đen Đá', 39000, 'The same slow drip with nothing to hide behind. Black, cold, strong.', 5, ['iced', 'vegan'], '#FFD23F', { kind: 'phin', layers: [[C.esp, 4], [C.coffee, .6]] }],
  ['phin', 'Bạc Xỉu', 45000, 'Mostly milk with a little coffee floated on top. An easy first cup.', 2, ['iced', 'dairy'], '#F3B9A5', { kind: 'glass', layers: [[C.cond, .8], [C.milk, 2.4], [C.latte, .9], [C.coffee, .8]] }, 1],
  ['phin', 'Cà Phê Trứng', 55000, 'Hanoi egg coffee: hot phin coffee under a whipped egg-yolk custard.', 4, ['hot', 'dairy', 'egg'], '#FFD23F', { kind: 'mug', cup: '#FFFFFF', band: '#E07A5F', fill: C.esp, foam: '#FFE08A', dust: C.coffee }, 1],
  ['phin', 'Cà Phê Dừa', 59000, 'Frozen coconut cream spooned over black coffee.', 4, ['iced', 'dairy'], '#BFE3D0', { kind: 'glass', layers: [[C.esp, 2], [C.latte, .6], ['#FFFDF6', 1.4]], cream: '#FFFDF6', ice: 1, straw: '#7FB069' }],
  ['phin', 'Cà Phê Muối', 49000, 'Huế-style salted cream melting into sweet phin coffee.', 4, ['iced', 'dairy'], '#BFD7EA', { kind: 'glass', layers: [[C.cond, .7], [C.coffee, 2.6], ['#FFF6DC', 1.1]], dust: C.coffee }],

  // Espresso bar
  ['espresso', 'Espresso', 39000, 'A double shot, short and heavy. Drink it standing up.', 4, ['hot', 'vegan'], '#E07A5F', { kind: 'mug', cup: '#FFD23F', fill: C.esp }],
  ['espresso', 'Americano', 45000, 'A double shot opened up with hot water. Ask for it iced if you like.', 4, ['hot', 'vegan'], '#EAF4D3', { kind: 'mug', cup: '#E07A5F', band: '#FFFFFF', fill: C.coffee }],
  ['espresso', 'Cappuccino', 55000, 'Equal parts espresso, milk and thick foam, with cocoa on top.', 3, ['hot', 'dairy'], '#F3B9A5', { kind: 'mug', cup: '#7FB069', fill: C.latte, foam: '#FFF6E6', dust: C.cacao }],
  ['espresso', 'Flat White', 55000, 'More coffee, less foam, silky all the way down.', 4, ['hot', 'dairy'], '#BFD7EA', { kind: 'mug', cup: '#FFFFFF', band: '#000000', fill: C.latte, latte: '#FFF6E6' }],
  ['espresso', 'Iced Oat Latte', 65000, 'Espresso poured slowly over cold oat milk so the layers hold.', 3, ['iced', 'vegan', 'gluten'], '#FFD23F', { kind: 'glass', layers: [['#F1DDB8', 2.6], [C.latte, .9], [C.coffee, 1]], straw: '#000000' }, 1],
  ['espresso', 'Caramel Macchiato', 65000, 'Vanilla milk, espresso, and burnt caramel down the inside of the glass.', 3, ['iced', 'dairy'], '#F3B9A5', { kind: 'glass', layers: [['#D98A2B', .5], [C.milk, 2.2], [C.latte, .8], [C.coffee, .9]] }],

  // Cold brew
  ['cold', 'Signature Cold Brew', 55000, 'Chocolatey, low in acid, and stronger than it tastes.', 5, ['iced', 'vegan'], '#BFD7EA', { kind: 'glass', layers: [['#1E0F0A', 3], [C.coffee, .8]], straw: '#FFD23F' }, 1],
  ['cold', 'Orange Cold Brew', 62000, 'Cold brew floated on fresh orange juice. Stir it halfway down.', 4, ['iced', 'vegan'], '#FFB454', { kind: 'glass', layers: [['#FF9A1F', 2], ['#B4561A', .5], [C.esp, 1.5]], over: [slice('#FF8A00', '#FFC266')] }],
  ['cold', 'Lychee Cold Brew', 62000, 'Whole lychees at the bottom, a floral edge at the end.', 4, ['iced', 'vegan'], '#F6C1CF', { kind: 'glass', layers: [['#F6B8C6', 1.3], ['#8A4A3C', .5], [C.esp, 1.9]], inside: ['fruit'], straw: '#D6336C' }],
  ['cold', 'Salted Cream Cold Brew', 65000, 'Cold brew with a cap of lightly salted cream.', 5, ['iced', 'dairy'], '#E07A5F', { kind: 'glass', layers: [['#1E0F0A', 2.8], ['#FFF6DC', 1.2]], straw: false }],

  // Tea
  ['tea', 'Peach Orange Lemongrass Tea', 55000, 'Black tea with peach, orange and bruised lemongrass.', 2, ['iced', 'vegan'], '#FFB454', { kind: 'glass', layers: [['#F28C38', 1.2], [C.tea, 2.6]], over: [slice('#FF8A00', '#FFC266'), leaf(78, 58, -20, '#A7C957')] }, 1],
  ['tea', 'Lotus Oolong Tea', 55000, 'Roasted oolong, tender lotus seeds and a soft milk cap.', 2, ['iced', 'dairy'], '#EAF4D3', { kind: 'glass', layers: [['#C98A3A', 3], ['#FFF6DC', .9]], inside: ['seeds'], straw: '#7FB069' }],
  ['tea', 'Lychee Rose Tea', 55000, 'Jasmine tea, lychee and rosewater. Pink without trying.', 2, ['iced', 'vegan'], '#F6C1CF', { kind: 'glass', layers: [['#F2879F', 1.6], ['#F7B5A6', 2]], inside: ['fruit'], over: [mint] }],
  ['tea', 'Brown Sugar Pearl Milk Tea', 59000, 'Warm pearls, dark syrup and cold milk tea.', 2, ['iced', 'dairy'], '#F3B9A5', { kind: 'glass', layers: [['#6B3416', .9], ['#D9A871', 3]], inside: ['pearls'], ice: 2, straw: '#000000' }],
  ['tea', 'Kumquat Iced Tea', 45000, 'Trà tắc, the street-corner classic: sharp, sweet and very cold.', 2, ['iced', 'vegan'], '#FFD23F', { kind: 'glass', layers: [['#E9A23B', 3]], over: [slice('#F28C1B', '#FFD98A')], straw: '#7FB069' }],
  ['tea', 'Hot Ginger Tea', 45000, 'Fresh ginger, honey and black tea for a rainy afternoon.', 1, ['hot'], '#E07A5F', { kind: 'mug', cup: '#BFD7EA', fill: '#C4702B' }],

  // Matcha & cacao
  ['matcha', 'Iced Matcha Latte', 65000, 'Matcha whisked thick, then poured over cold milk.', 3, ['iced', 'dairy'], '#CFE3A1', { kind: 'glass', layers: [[C.milk, 2.4], ['#B5CC7A', .6], [C.matcha, 1.4]], straw: '#FFFFFF' }, 1],
  ['matcha', 'Strawberry Matcha', 69000, 'Crushed strawberries, milk and matcha in three clean stripes.', 3, ['iced', 'dairy'], '#F6C1CF', { kind: 'glass', layers: [['#E5405E', 1.1], [C.milk, 1.6], [C.matcha, 1.3]], straw: '#E5405E' }],
  ['matcha', 'Matcha Espresso', 72000, 'Both kinds of awake in one glass.', 5, ['iced', 'dairy'], '#FFD23F', { kind: 'glass', layers: [[C.matcha, 1.3], [C.milk, 1.5], [C.coffee, 1.2]], straw: '#000000' }],
  ['matcha', 'Hot Cacao', 59000, 'Dark cacao melted into milk. Thick enough to need a spoon.', 1, ['hot', 'dairy'], '#BFD7EA', { kind: 'mug', cup: '#E5405E', fill: C.cacao, foam: '#FFFFFF', dust: C.cacao }],

  // Freeze
  ['freeze', 'Coffee Jelly Freeze', 65000, 'Blended coffee, black jelly cubes and whipped cream.', 3, ['iced', 'dairy'], '#E07A5F', { kind: 'glass', layers: [['#C69468', 3]], inside: ['jelly'], cream: '#FFF9EC', dust: C.coffee, ice: 0, straw: '#000000' }, 1],
  ['freeze', 'Matcha Red Bean Freeze', 69000, 'Matcha ice, sweet red beans and cream.', 2, ['iced', 'dairy'], '#CFE3A1', { kind: 'glass', layers: [['#7B2D26', .8], ['#A9C96A', 3]], cream: '#FFF9EC', dust: '#5C8A2A', ice: 0, straw: '#E5405E' }],
  ['freeze', 'Cookies & Cream Freeze', 65000, 'Crushed chocolate cookies all the way through.', 0, ['iced', 'dairy', 'gluten'], '#BFD7EA', { kind: 'glass', layers: [['#3A3030', .6], ['#D8D2CC', 3]], cream: '#FFFFFF', dust: '#1b1514', ice: 0, straw: '#000000' }],
  ['freeze', 'Mango Coconut Freeze', 65000, 'Ripe mango blended with coconut ice. No dairy, no coffee.', 0, ['iced', 'vegan'], '#FFB454', { kind: 'glass', layers: [['#FFA51F', 2.4], ['#FFFDF6', 1.2]], ice: 0, over: [mint], straw: '#7FB069' }],

  // Fruit & soda
  ['soda', 'Passion Fruit Soda', 49000, 'Sour, seedy and bright, with a long fizz.', 0, ['iced', 'vegan'], '#FFD23F', { kind: 'glass', layers: [['#F2A900', 1.4], ['#FFE48A', 2.4]], straw: '#D6336C' }],
  ['soda', 'Salted Lime Soda', 45000, 'Chanh muối: preserved lime, soda water, instant recovery.', 0, ['iced', 'vegan'], '#EAF4D3', { kind: 'glass', layers: [['#CFE07A', 1.2], ['#F4F9DA', 2.6]], over: [slice('#6FB04C', '#DDEFA8')] }],
  ['soda', 'Hibiscus Berry Soda', 52000, 'Hibiscus flowers and dark berries over soda.', 0, ['iced', 'vegan'], '#F6C1CF', { kind: 'glass', layers: [['#8E1F4F', 1.4], ['#E0527E', 2.4]], over: [mint], straw: '#FFFFFF' }],
  ['soda', 'Watermelon Juice', 49000, 'Pressed when you order. Nothing added.', 0, ['iced', 'vegan'], '#CFE3A1', { kind: 'glass', layers: [['#F0475B', 3]], ice: 3, straw: '#4E9A51' }],

  // Pastry
  ['pastry', 'Butter Croissant', 39000, 'Loud on the outside, soft in the middle.', 0, ['dairy', 'egg', 'gluten'], '#FFD23F', { kind: 'croissant', c: '#E9A23B' }, 1],
  ['pastry', 'Pandan Croissant', 49000, 'The same croissant under a bright pandan-coconut glaze.', 0, ['dairy', 'egg', 'gluten'], '#F3B9A5', { kind: 'croissant', c: '#E9A23B', drip: '#8CC04B' }],
  ['pastry', 'Bánh Flan', 35000, 'Caramel custard with a spoon of black coffee on top.', 1, ['dairy', 'egg'], '#BFD7EA', { kind: 'flan' }],
  ['pastry', 'Phin Tiramisu', 59000, 'Tiramisu soaked with phin coffee instead of espresso.', 2, ['dairy', 'egg', 'gluten'], '#E07A5F', { kind: 'cake', layers: ['#E8C48F', C.coffee, '#FFF3DC', C.coffee], top: '#FFF6E6', dust: C.coffee }],
  ['pastry', 'Basque Cheesecake', 59000, 'Scorched on top, barely set in the centre.', 0, ['dairy', 'egg'], '#CFE3A1', { kind: 'cake', layers: ['#FFE3A0', '#FFF0C9'], top: '#7A3412' }],
  ['pastry', 'Portuguese Egg Tart', 32000, 'Flaky shell, wobbly custard, blistered top.', 0, ['dairy', 'egg', 'gluten'], '#F6C1CF', { kind: 'tart' }],
  ['pastry', 'Sea Salt Cookie', 32000, 'Dark chocolate chunks and a pinch of salt.', 0, ['dairy', 'egg', 'gluten'], '#EAF4D3', { kind: 'cookie', c: '#D9954A', chip: '#2A1710' }],

  // Bites
  ['bites', 'Bánh Mì Thịt', 45000, 'Grilled pork, pâté, pickles, coriander and chilli.', 0, ['meat', 'egg', 'gluten'], '#FFD23F', { kind: 'banhmi', c: '#B5482E' }, 1],
  ['bites', 'Bánh Mì Ốp La', 39000, 'Two fried eggs, soy sauce and black pepper in warm bread.', 0, ['egg', 'gluten'], '#E07A5F', { kind: 'banhmi', c: '#FFD23F' }],
  ['bites', 'Avocado Toast', 65000, 'Smashed avocado, lime and toasted sesame on sourdough.', 0, ['vegan', 'gluten'], '#CFE3A1', { kind: 'toast', c: '#F6DDA6', bits: [bits.avo] }],
  ['bites', 'Kaya Butter Toast', 45000, 'Coconut jam, cold butter and thick toast.', 0, ['dairy', 'egg', 'gluten'], '#BFE3D0', { kind: 'toast', c: '#A8B84A', bits: [bits.butter] }],

  // Take home
  ['takehome', 'House Blend Beans 250g', 165000, 'Robusta and arabica for phin or espresso. Ground if you ask.', 5, ['vegan'], '#E07A5F', { kind: 'bag', c: '#2A1710', label: '#FFD23F' }],
  ['takehome', 'Single Origin Arabica 250g', 215000, 'A lighter roast for pour-over.', 4, ['vegan'], '#BFD7EA', { kind: 'bag', c: '#EAF4D3', label: '#E07A5F' }],
  ['takehome', 'Cold Brew Bottle 500ml', 95000, 'Signature cold brew to keep in the fridge.', 5, ['vegan'], '#CFE3A1', { kind: 'bottle', c: '#2A1710', label: '#F5F7DC' }],
];

export const PRODUCTS = raw.map(([category, name, price, description, caffeine, tags, bg, art, best], i) => ({
  id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
  category, name, price, description, caffeine, tags, bg, art, best: !!best,
}));

const DRINKS = ['phin', 'espresso', 'cold', 'tea', 'matcha', 'freeze', 'soda'];
const family = p => p.family || p.category;
export const isDrink = p => DRINKS.includes(family(p));

/** Choices offered for an item. The first value of each group is the default. */
export function optionGroups(p) {
  if (!isDrink(p)) return [];
  const tags = p.tags || [];
  const iced = tags.includes('iced');
  const milky = tags.includes('dairy');
  return [
    { name: 'Size', values: [['S', 0], ['M', 6000], ['L', 12000]] },
    iced && family(p) !== 'freeze' && { name: 'Ice', values: [['Normal ice', 0], ['Less ice', 0], ['No ice', 0]] },
    p.name !== 'Watermelon Juice' && { name: 'Sweetness', values: [['100%', 0], ['70%', 0], ['50%', 0], ['0%', 0]] },
    { name: 'Extras', multi: true, values: [
      ['Extra shot', 10000],
      milky && ['Swap to oat milk', 10000],
      iced && !p.art.inside?.includes('pearls') && ['Pearls', 8000],
      iced && !p.art.cream && ['Salted cream', 12000],
    ].filter(Boolean) },
  ].filter(Boolean);
}
