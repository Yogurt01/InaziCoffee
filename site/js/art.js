// Every menu item is drawn from a small recipe instead of a photo, so the same
// data draws the card, the customiser and the cart. Shapes share one light: from the left.
let uid = 0;
const INK = '#000';
const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const thin = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const wave = (y, bottom = 270) =>
  `M-10 ${y}q17.5 -8 35 0t35 0t35 0t35 0t35 0t35 0t35 0V${bottom}H-10Z`;

function layers(list, top, bottom) {
  // list runs bottom to top: [[colour, share], ...]
  const total = list.reduce((s, l) => s + l[1], 0);
  let y = top, out = '';
  for (const [colour, share] of [...list].reverse()) {
    out += `<path class="wave" d="${wave(y)}" fill="${colour}"/>`;
    y += ((bottom - top) * share) / total;
  }
  return out;
}

const cube = (x, y, r) =>
  `<g transform="rotate(${r} ${x + 14} ${y + 14})"><rect x="${x}" y="${y}" width="28" height="28" fill="#fff" fill-opacity=".62" ${thin}/><path d="M${x + 7} ${y + 16}V${y + 7}H${x + 15}" fill="none" stroke="#fff" stroke-width="3"/></g>`;
const ICE = [cube(62, 78, 14), cube(104, 72, -12), cube(84, 108, 38), cube(116, 112, 8)];

const straw = (c, x = 122) =>
  `<path d="M${x + 16} 6L${x - 15} 228" stroke="${INK}" stroke-width="17"/><path d="M${x + 15.6} 9L${x - 15} 228" stroke="${c}" stroke-width="8"/>`;

const slice = (rind, flesh, x = 152, y = 56) =>
  `<circle cx="${x}" cy="${y}" r="25" fill="${rind}" ${S}/><circle cx="${x}" cy="${y}" r="17" fill="${flesh}"/><path d="M${x - 17} ${y}h34M${x - 8.5} ${y - 14.7}l17 29.4M${x + 8.5} ${y - 14.7}l-17 29.4" stroke="${rind}" stroke-width="3"/>`;

const leaf = (x, y, r, c = '#4E9A51') =>
  `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q-16 -18 0 -40Q16 -18 0 0Z" fill="${c}" ${thin}/><path d="M0 -4V-30" ${thin}/></g>`;

const cream = (c = '#FFF9EC') =>
  `<path d="M44 58Q34 34 62 32Q64 10 92 14Q104 -6 118 14Q144 12 142 34Q166 38 156 58Z" fill="${c}" ${S}/><path d="M70 40Q92 50 122 34M86 24Q100 30 114 20" fill="none" ${thin}/>`;

const TOP = {
  pearls: () => [[72, 226], [90, 230], [108, 227], [126, 230], [80, 211], [99, 213], [118, 211], [134, 214]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#2A1710" ${thin}/><circle cx="${x - 3}" cy="${y - 3}" r="2" fill="#fff"/>`).join(''),
  jelly: (c = '#3B2A1E') => [[66, 214, 8], [88, 218, -10], [110, 213, 14], [126, 219, -6], [78, 196, -14], [102, 197, 6]]
    .map(([x, y, r]) => `<rect x="${x}" y="${y}" width="15" height="15" fill="${c}" ${thin} transform="rotate(${r} ${x + 7} ${y + 7})"/>`).join(''),
  fruit: (c = '#FFF3EE') => [[72, 200], [106, 214], [128, 190], [88, 226]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}" ${thin}/><path d="M${x - 5} ${y - 4}q4 -5 9 -2" fill="none" stroke="#fff" stroke-width="3"/>`).join(''),
  seeds: (c = '#F3E3B0') => [[74, 70], [94, 64], [114, 69], [132, 65], [104, 78]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${c}" ${thin}/>`).join(''),
  dust: (c = '#5B3420') => [[66, 66], [80, 60], [94, 67], [108, 61], [122, 67], [136, 62]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`).join(''),
};

function glass(a, o) {
  const id = `g${++uid}`;
  const shape = 'M44 50L60 242H140L156 50Z';
  const ice = o.ice === undefined ? (a.ice ?? 4) : o.ice;
  const list = o.foam ? [...a.layers, ['#FFF6DC', 0.7]] : a.layers;
  const inside = [o.pearls && 'pearls', ...(a.inside || [])].filter(Boolean);
  const put = t => { const [n, c] = [].concat(t); return TOP[n](c); };
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath>
  ${a.straw === false ? '' : straw(a.straw || '#E07A5F')}
  <path d="${shape}" fill="#fff" fill-opacity=".55"/>
  <g clip-path="url(#${id})"><g class="liquid">${layers(list, a.cream ? 52 : 70, 246)}${ICE.slice(0, ice).join('')}${inside.map(put).join('')}</g>
  <path d="M126 40H170V250H122Z" fill="#000" fill-opacity=".13"/></g>
  <path d="M61 88L70 206" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-opacity=".75"/>
  <path d="${shape}" fill="none" ${S}/>
  ${a.cream ? cream(a.cream) : ''}${(a.over || []).map(t => t).join('')}${a.dust ? TOP.dust(a.dust) : ''}`;
}

function phin(a, o) {
  return glass({ ...a, straw: false }, o) +
    `<path d="M36 50H164" ${S} stroke-width="9"/><path d="M62 16H138L132 48H68Z" fill="#C9CDD2" ${S}/><path d="M112 18H136L130 46H114Z" fill="#000" fill-opacity=".16"/><path d="M56 14H144" ${S} stroke-width="8"/><path d="M92 4H108" ${S} stroke-width="8"/><path class="drip" d="M100 56v8" stroke="#2A1710" stroke-width="6" stroke-linecap="round"/>`;
}

function mug(a) {
  const id = `g${++uid}`;
  const body = 'M34 106H150V170Q150 222 112 222H72Q34 222 34 170Z';
  return `<g class="steam" fill="none" ${S}><path d="M70 74q-12 -14 0 -28t0 -28"/><path d="M96 70q-12 -14 0 -28t0 -28"/><path d="M122 74q-12 -14 0 -28t0 -28"/></g>
  <path d="M148 126H168Q186 126 184 150Q182 184 146 184" fill="none" ${S} stroke-width="20"/><path d="M148 126H168Q186 126 184 150Q182 184 146 184" fill="none" stroke="${a.cup}" stroke-width="9"/>
  <clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${a.cup}"/>
  <g clip-path="url(#${id})"><path d="M116 100H160V230H98Q118 190 116 100Z" fill="#000" fill-opacity=".14"/>${a.band ? `<path d="M20 150H170V174H20Z" fill="${a.band}" ${thin}/>` : ''}</g>
  <path d="${body}" fill="none" ${S}/>
  <ellipse cx="92" cy="106" rx="58" ry="17" fill="${a.cup}" ${S}/><ellipse cx="92" cy="108" rx="46" ry="11" fill="${a.fill}" ${thin}/>
  ${a.foam ? `<path d="M50 104Q56 74 92 80Q130 72 134 104Q92 122 50 104Z" fill="${a.foam}" ${S}/>${a.dust ? `<g transform="translate(16 40) scale(.76)">${TOP.dust(a.dust)}</g>` : ''}` : ''}
  ${a.latte ? `<path d="M92 116Q72 108 82 102Q88 99 92 104Q96 99 102 102Q112 108 92 116Z" fill="${a.latte}"/>` : ''}
  <path d="M22 236H162L150 250H34Z" fill="${a.cup}" ${S}/>`;
}

const plate = `<path d="M14 222H186L166 242H34Z" fill="#fff" ${S}/><path d="M130 224H182L166 240H124Z" fill="#000" fill-opacity=".12"/>`;

const FOOD = {
  croissant: a => `${plate}<path d="M22 206Q14 150 60 118Q100 92 142 118Q186 150 178 206Q160 214 146 196Q100 164 54 196Q40 214 22 206Z" fill="${a.c}" ${S}/><path d="M60 118Q58 160 54 194M88 106Q80 146 82 178M114 106Q120 146 118 178M142 118Q142 160 146 194" fill="none" ${S}/><path d="M34 178Q36 148 54 134" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-opacity=".6"/>${a.drip ? `<path d="M52 128Q100 84 150 128Q152 150 140 142Q132 128 124 144Q116 160 108 136Q98 124 90 142Q82 156 74 138Q62 136 52 128Z" fill="${a.drip}" ${S}/>` : ''}`,
  banhmi: a => `${plate}<g transform="translate(-8 74) scale(1.08 .67)"><path d="M12 196Q12 164 40 160H160Q188 164 188 196Q188 218 160 218H40Q12 218 12 196Z" fill="#D9954A" ${S}/><path d="M22 176q10 -18 20 0t20 0t20 0t20 0t20 0t20 0t18 0t18 0V162H22Z" fill="#6FB04C" ${thin}/><path d="M34 166L58 150L84 166L110 148L138 166L164 152" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 166L58 150L84 166L110 148L138 166L164 152" fill="none" stroke="${a.c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 158Q14 108 60 106H142Q188 108 188 158Z" fill="#E9A955" ${S}/><path d="M56 122L70 146M92 120L106 146M128 120L142 146" ${S}/><path d="M28 140Q34 122 50 118" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-opacity=".6"/></g>`,
  cookie: a => `${plate}<path d="M34 218Q14 150 60 116Q100 90 144 116Q188 150 166 218Z" fill="${a.c}" ${S}/><path d="M132 112Q176 140 166 218H134Q156 160 132 112Z" fill="#000" fill-opacity=".13"/>${[[66, 146], [104, 130], [138, 158], [90, 182], [124, 196], [56, 194]].map(([x, y], i) => `<path d="M${x - 9} ${y + 6}L${x - 2} ${y - 9}L${x + 10} ${y + 2}Z" fill="${a.chip}" ${thin} transform="rotate(${i * 47} ${x} ${y})"/>`).join('')}`,
  cake: a => `${plate}<path d="M24 142L124 92L178 130V218H24Z" fill="${a.layers[0]}" ${S}/>${a.layers.slice(1).map((c, i) => `<path d="M24 ${164 + i * 20}H178V${176 + i * 20}H24Z" fill="${c}" ${thin}/>`).join('')}<path d="M24 142L124 92L178 130V142Z" fill="${a.top}" ${S}/>${a.dust ? [[70, 132], [94, 122], [118, 112], [120, 132], [146, 128], [96, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${a.dust}"/>`).join('') : ''}${a.cherry ? `<circle cx="116" cy="92" r="15" fill="${a.cherry}" ${S}/>` : ''}`,
  flan: () => `${plate}<path d="M48 126H152L170 218H30Z" fill="#F6C75B" ${S}/><path d="M134 128H152L170 218H142Z" fill="#000" fill-opacity=".13"/><path d="M48 126Q100 106 152 126L158 158Q148 172 140 156Q130 146 122 164Q112 178 102 158Q92 148 84 166Q72 176 64 156Q54 150 42 158Z" fill="#7A3412" ${S}/><path d="M66 132Q86 124 104 126" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-opacity=".6"/>`,
  tart: () => `${plate}<path d="M22 162H178L156 218H44Z" fill="#D9954A" ${S}/><path d="M50 164L58 216M76 164L80 216M100 164V216M124 164L120 216M150 164L142 216" ${thin}/><ellipse cx="100" cy="160" rx="80" ry="24" fill="#E9A955" ${S}/><ellipse cx="100" cy="159" rx="63" ry="16" fill="#FFD23F" ${thin}/><path d="M78 154q14 -8 26 0t26 2" fill="none" stroke="#7A3412" stroke-width="6" stroke-linecap="round"/>`,
  toast: a => `${plate}<path d="M36 218V138Q18 104 58 100H142Q182 104 164 138V218Z" fill="#D9954A" ${S}/><path d="M52 206V136Q42 116 64 114H136Q158 116 148 136V206Z" fill="${a.c}" ${thin}/>${(a.bits || []).map(b => b).join('')}`,
};

function bottle(a) {
  return `<path d="M78 14H122V40H78Z" fill="#000" ${S}/><path d="M82 40H118V70Q150 84 150 116V246H50V116Q50 84 82 70Z" fill="${a.c}" ${S}/><path d="M118 74Q148 86 148 116V244H122Z" fill="#fff" fill-opacity=".1"/><path d="M50 132H150V212H50Z" fill="${a.label}" ${S}/><path d="M108 140L80 176H98L90 204L122 166H103Z" fill="${a.bolt || '#000'}"/><path d="M64 118V104Q66 94 76 88" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-opacity=".5"/>`;
}

function bag(a) {
  return `<path d="M44 44H156L166 246H34Z" fill="${a.c}" ${S}/><path d="M134 44H156L166 246H132Z" fill="#000" fill-opacity=".15"/><path d="M44 44L50 22H150L156 44Z" fill="${a.c}" ${S}/><path d="M54 33H146" ${thin}/><path d="M56 104H144V206H56Z" fill="${a.label}" ${S}/><path d="M110 114L78 156H98L88 196L124 146H104Z" fill="#000"/><circle cx="100" cy="74" r="8" fill="#fff" ${thin}/>`;
}

const DRAW = { glass, phin, mug, bottle, bag };
const SCALE = { S: 0.86, M: 0.93, L: 1 };

export const parts = { slice, leaf };

/** Draw an item. opts: { size: 'S'|'M'|'L', ice: 0-4, pearls: bool, foam: bool } */
export function draw(art, opts = {}) {
  const inner = DRAW[art.kind] ? DRAW[art.kind](art, opts) : FOOD[art.kind](art);
  const k = SCALE[opts.size] || 1;
  return `<svg class="art" viewBox="-6 -8 212 266" aria-hidden="true" focusable="false"><g style="transform:scale(${k});transform-origin:100px 250px">${inner}</g></svg>`;
}
