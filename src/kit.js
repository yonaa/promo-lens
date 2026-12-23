// Shared helpers: state, text, menus and small charts.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], ROOT = document.documentElement;
const KEY = 'promo-lens-v1', S = { theme: '', dens: 'compact', p: PROMOS.at(-1).id, ch: '', ar: '', lv: 'cat', sort: 'u', q: '', hc: '', hs: ['a', -1], plan: {}, mo: {}, day: {}, sk: {}, sg: '', sp: 'w', oq: '' };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { if (o.theme === 'light' || o.theme === 'dark') S.theme = o.theme; if (o.dens === 'comfort') S.dens = 'comfort'; } } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ theme: S.theme, dens: S.dens })); } catch (e) {} };
const mq = q => !!(self.matchMedia && matchMedia(q).matches);
// compact is for a mouse on a wide screen; touch and narrow screens always stay comfortable
const canDense = () => mq('(pointer:fine)') && innerWidth > 700;
function look() { ROOT.classList.toggle('light', S.theme ? S.theme === 'light' : ROOT.dataset.theme === 'light'); ROOT.classList.toggle('compact', S.dens === 'compact' && canDense()); }
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const nf = (v, d = 0) => Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = v => v < 0 ? '−' : '+';
const rp = k => Math.abs(k) < 50 ? 'Rp 0' : (k < 0 ? '−' : '') + 'Rp ' + (Math.abs(k) >= 999500 ? nf(k / 1e6, 2) + ' bn' : nf(k / 1e3, Math.abs(k) < 9950 ? 1 : 0) + ' m'); // k = Rp thousand
const mil = k => Math.abs(k) < 50 ? '0' : (k < 0 ? '−' : '') + nf(k / 1e3, Math.abs(k) < 9950 ? 1 : 0); // Rp million, unit is in the heading
const pct = v => sg(v) + nf(v) + '%';
const dt = (d, y) => new Date(D0 + d * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(y ? { year: 'numeric' } : {}) });
const mon = d => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][new Date(D0 + d * DAY).getUTCMonth()];
const VD = { win: ['Made money', 'st-green'], loss: ['Lost money', 'st-red'], even: ['Broke even', 'st-grey'] };
const badge = r => { const v = VD[verdict(r)]; return `<span class="badge ${v[1]}"><i></i>${v[0]}</span>`; };
const cls = v => v < 0 ? 'neg' : 'pos', num = v => `<span class="${cls(v)}">${rp(v)}</span>`;
const I = (d, z = 20) => `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CHEV = I('<path d="m6 9 6 6 6-6"/>', 16);
const IC = {
  undo: '<path d="M4 9h10a6 6 0 0 1 0 12H8M4 9l5-5M4 9l5 5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', l: '<path d="m15 6-6 6 6 6"/>', r: '<path d="m9 6 6 6-6 6"/>', find: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>', up: '<path d="M12 20V5M5 12l7-7 7 7"/>', dn: '<path d="M12 4v15M5 12l7 7 7-7"/>',
  box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', note: '<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><path d="M8.500 8.500h.01"/>', coin: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h.01M17 12h.01M10 12h4"/>', bars: '<path d="M5 20v-6M12 20V6M19 20v-9"/>',
  tops: '<path d="m8 3-5 4 2.500 4L8 9.500V21h8V9.500l2.500 1.500L21 7l-5-4c-1 2-7 2-8 0z"/>', bottoms: '<path d="M7 3h10l1.500 18h-5L12 9l-1.500 12h-5zM6.700 6.500h10.600"/>', dresses: '<path d="M8.500 3v3.500L10 11 5.500 21h13L14 11l1.500-4.500V3M8.500 6c2 2 5 2 7 0M10 11h4"/>', outer: '<path d="m8 3-4.500 4L3 19h3.500V21h11v-2H21l-.5-12L16 3l-4 4zM12 7v14M6.500 19v-8M17.500 19v-8"/>', shoes: '<path d="M3 8v9h18v-2.500c0-1.500-1-2.300-2.500-2.700L14 10.500 11 7 8 9 5.500 7zM3 14.500h18M11.500 10l1.500-1M13.500 11.500l1.500-1"/>', bags: '<path d="M4.500 9h15L21 21H3zM8 12V8a4 4 0 0 1 8 0v4"/>', acc: '<path d="M4 15a8 8 0 0 1 16 0zM4 15h17.500c.5 2-1 3-2.500 3H4zM12 7V5"/>',
  'shoes-2': '<path d="M5 4c1 5 5 9 15 11.500V18h-8c-3 0-4.500-2.500-6-4.500V20H4c0-6-1-10 1-16z"/>', 'shoes-3': '<path d="M3 16h18v3H3zM6 16c1-6 5-7 9-5l2 5"/>', 'bags-2': '<path d="M6 21V9a6 6 0 0 1 12 0v12zM9.500 3.500V2h5v1.500M8.500 13h7v5h-7zM9 8h6"/>', 'acc-0': '<path d="M2 10h20v5H2zM8 8.500h6v8H8zM11 12.500h5M18.500 12.500h.01"/>', 'acc-2': '<path d="M7 4h10v5H7zM9 9l-2 11h4l1.500-11M12.500 12l2 8h3.500L15 9M8 18h3"/>', 'acc-3': '<path d="M8 3h7v9l4 4c2 2-1 5.500-3.500 4L8 15zM8 6h7"/>', 'bottoms-3': '<path d="M8 4h8l4 16H4zM7.500 7h9M10 12l-1.500 8M14 12l1.500 8"/>', 'bottoms-4': '<path d="M6 5h12l2 13h-6.500L12 11l-1.500 7H4zM5.700 8h12.600"/>'
};
const pic = (id, z) => I(IC[id] || IC[id.split('-')[0]], z);
const menu = (id, lab, items, cur) => `<div class="pop" role="listbox" aria-label="${lab}" hidden>${items.map(i => `<button type="button" role="option" aria-selected="${i[0] === cur}" data-dd="${id}" data-v="${i[0]}">${i[1]}</button>`).join('')}</div>`;
// drop-down: with the label inside, or above it when over is set
const dd = (id, lab, items, cur, over) => { const v = items.find(i => i[0] === cur)[1]; return `<div class="ddw${over ? ' fl' : ''}">${over ? `<span class="fll" aria-hidden="true">${lab}</span>` : ''}<button class="dd" type="button" id="${id}" aria-haspopup="listbox" aria-expanded="false" aria-label="${lab}: ${v}">${over ? '' : `<small>${lab}</small>`}<span>${v}</span>${CHEV}</button>${menu(id, lab, items, cur)}</div>`; };
const seg = (k, items, cur, lab) => `<div class="sg" role="group" aria-label="${lab}">${items.map(i => `<button type="button" data-seg="${k}" data-v="${i[0]}" aria-pressed="${String(i[0]) === String(cur)}">${i[1]}</button>`).join('')}</div>`;
const divBar = (v, mx) => `<span class="div" aria-hidden="true"><i class="${v < 0 ? 'l' : 'r'}" style="width:${Math.max(2, Math.abs(v) / mx * 100).toFixed(1)}%"></i></span>`;
const search = (id, lab, v) => `<label class="find">${I(IC.find, 16)}<input type="search" id="${id}" placeholder="${lab}" aria-label="${lab}" value="${esc(v)}"></label>`;
const nice = v => { const e = 10 ** Math.floor(Math.log10(v || 1)); return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find(k => k * e >= v - 1e-9) * e; };
const short = v => Math.abs(v) >= 1e6 ? nf(v / 1e6, 1) + ' m' : Math.abs(v) >= 1e4 ? nf(v / 1e3) + 'k' : Math.abs(v) >= 1e3 ? nf(v / 1e3, 1) + 'k' : nf(v);

// Charts fill the box they sit in: fit('name') makes the box, DRAW.name returns the drawing for its size.
const DRAW = {};
const fit = (k, h, lab, c = '') => `<div class="fit ${c}" style="--h:${h}px"><svg class="ch" data-fit="${k}" id="c-${k}" role="img" aria-label="${lab}"></svg></div>`;
function draw() { $$('[data-fit]').forEach(el => { const W = el.clientWidth || 600, H = el.clientHeight || 240; el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.innerHTML = DRAW[el.dataset.fit](W, H, el); }); }
const f1 = v => v.toFixed(1), tx = (x, y, t, a = 'start', c = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" class="${c}">${t}</text>`, ln = (x1, y1, x2, y2, c = 'g') => `<line class="${c}" x1="${f1(x1)}" x2="${f1(x2)}" y1="${f1(y1)}" y2="${f1(y2)}"/>`;
const rc = (x, y, w, h, c, r = 2, o = '') => `<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" rx="${r}" ${o}/>`;
// line through points; a missing value breaks it
const pth = (P, c) => { let on = 0; return `<path class="${c}" d="${P.map(p => { if (p[1] == null) { on = 0; return ''; } const s = (on ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); on = 1; return s; }).join('')}"/>`; };
// follow the pointer or the arrow keys along n steps between x0 and x1
function cross(el, n, x0, x1, show) {
  let i = -1; const put = j => { i = j; const c = el.querySelector('.cur'); if (c) { const x = x0 + (Math.max(0, j) + .5) * (x1 - x0) / n; c.setAttribute('x1', x); c.setAttribute('x2', x); c.style.opacity = j < 0 ? 0 : 1; } show(j); };
  el.tabIndex = 0; el.onpointermove = el.onpointerdown = e => { const b = el.getBoundingClientRect(), k = (e.clientX - b.left) * ((el.clientWidth || b.width) / (b.width || 1)); put(Math.max(0, Math.min(n - 1, Math.floor((k - x0) / (x1 - x0) * n)))); };
  el.onpointerleave = el.onblur = () => put(-1);
  el.onkeydown = e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); put(i < 0 ? (s > 0 ? 0 : n - 1) : Math.max(0, Math.min(n - 1, i + s))); } else if (e.key === 'Escape') put(-1); };
}
