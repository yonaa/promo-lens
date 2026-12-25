// route: #p4, #p4-dresses, #p4-dresses-0 (analysis), #p4-story, #p4-next, #p4-stock, #promos
const VIEWS = ['story', 'next', 'stock'];
function at() {
  const h = decodeURIComponent(location.hash.slice(1)), [id, a, b] = (h || S.p).split('-'), p = PR[id]; if (!p) return {}; S.p = id;
  if (VIEWS.includes(a)) return { p, v: a };
  if (b != null && SK[a + '-' + b]) return { p, cat: a, sku: a + '-' + b };
  return CN[a] ? { p, cat: a } : { p };
}
const here = (p, cat, sku) => '#' + p.id + (sku ? '-' + sku : cat ? '-' + cat : '');
const scope = a => ({ cat: a.cat, sku: a.sku, ch: S.ch, ar: S.ar });
const chans = [['', 'All'], ...CH.map(c => [c[0], c[1]])], chName = c => CH.find(x => x[0] === c)[1];

function bar() {
  const a = at(), id = S.p, on = a.p ? a.v || 'main' : 'promos';
  const nav = [['main', 'Analysis', '#' + id], ['story', 'Story', `#${id}-story`], ['next', 'Planning', `#${id}-next`], ['stock', 'Stock', `#${id}-stock`], ['promos', 'All promos', '#promos']];
  $('#top').innerHTML = `<a class="logo" href="#${id}" aria-label="Promo Lens, Sela Mode"><b></b><span>Promo Lens <small>Sela Mode</small></span></a><nav id="nav" aria-label="Main">${nav.map(n => `<a href="${n[2]}" ${n[0] === on ? 'class="on" aria-current="page"' : ''}>${n[1]}</a>`).join('')}</nav><span class="sp"></span>
  ${a.p ? dd('prom', 'Promo', PROMOS.map(x => [x.id, x.n]), id) : ''}
  <div class="ddw usr"><button class="dd av0" type="button" id="user" aria-haspopup="true" aria-expanded="false" aria-label="Trade team, display settings">${I(IC.user)}</button><div class="pop set" hidden><p><b class="strong">Trade team</b><br><span class="muted s">Sela Mode, head office</span></p>${canDense() ? `<p class="over">Spacing</p>${seg('dens', [['comfort', 'Comfort'], ['compact', 'Compact']], S.dens, 'Spacing')}` : ''}<button class="btn sm" id="thm" type="button">Switch dark or light</button></div></div>`;
}
// title and the four dates, on every promo page
const DF = [['ba', 'Pre-promo start'], ['bz', 'Pre-promo end'], ['a', 'Promo start'], ['z', 'Promo end']], isoD = d => new Date(D0 + d * DAY).toISOString().slice(0, 10);
const WHY = { empty: () => 'Fill in all four dates.', order: () => 'An end date is before its start date.', promo: p => `Promo dates must stay within ${dt(p.a)} to ${dt(p.z)}.`, pre: p => `Pre-promo dates must be between ${dt(0)} and ${dt(p.a - 1)}.`, short: () => 'Pick a longer pre-promo period: every product needs at least 7 days without a promo.' };
const dates = (p, h1) => { const w = win(p); return `<header class="hd"><h1>${h1}</h1><div class="dts">${DF.map(([k, l]) => `<label class="field"><span>${l}</span><input type="date" id="d-${k}" data-date="${k}" value="${isoD(w[k])}" min="${isoD(k[0] === 'b' ? 0 : p.a)}" max="${isoD(k[0] === 'b' ? p.a - 1 : p.z)}"></label>`).join('')}${WIN[p.id] ? `<button class="ghost" id="dreset" type="button" aria-label="Back to the whole promo" title="Back to the whole promo">${I(IC.undo)}</button>` : ''}<p class="em" id="derr" role="alert"></p></div></header>`; };

const MET = { u: ['Volume', r => r.u, nf, 'Units sold', r => r.bu], rev: ['Sales value', r => r.rev, mil, 'Sales, Rp m', r => r.brev], up: ['Uplift', r => r.up, pct, 'Above normal'], off: ['Discount given', r => -r.off, mil, 'Discount, Rp m'], net: ['Net result', r => r.net] };
// rows of the two lists: bar for the chosen measure, then net result left (lost) or right (earned)
function rows(L, none) {
  const m = MET[S.sort], b = m[2] ? m : MET.u; L.sort((x, y) => m[1](y.r) - m[1](x.r)); if (!L.length) return `<p class="empty">${none}</p>`;
  const mx = Math.max(1, ...L.map(x => Math.max(b[1](x.r), b[4] ? b[4](x.r) : 0))), nx = Math.max(1, ...L.map(x => Math.abs(x.r.net)));
  return `<div class="lh" aria-hidden="true"><span></span><span>${b[3]}</span><span>Net, Rp m</span></div><ul class="lb">${L.map(x => { const t = b[4] ? b[4](x.r) / mx * 100 : 0, w = Math.max(0, b[1](x.r)) / mx * 100;
    return `<li ${x.on ? 'class="on"' : ''}>${x.h ? `<a class="lk" href="${x.h}" ${x.on ? 'aria-current="true"' : ''}>${x.n}</a>` : `<button class="lk" type="button" ${x.set} aria-pressed="${!!x.on}">${x.n}</button>`}<span class="mb" aria-hidden="true"><i style="width:${f1(w)}%"></i>${t ? `<em style="left:${f1(t)}%"></em>` : ''}</span><span class="n">${b[2](b[1](x.r))}${x.out ? '<u class="oo" role="img" aria-label="Ran out of stock" title="Ran out of stock"></u>' : ''}</span>${divBar(x.r.net, nx)}<span class="n ${cls(x.r.net)}">${mil(x.r.net)}</span></li>`; }).join('')}</ul>`;
}
function level(a) {
  const { p, cat, sku } = a, sc = scope(a);
  if (S.lv === 'ch') return rows(CH.map(c => ({ n: c[1], set: `data-ch="${c[0]}"`, on: S.ch === c[0] && !S.ar, r: result(p, { cat, sku, ch: c[0] }) })));
  if (S.lv === 'ar') return rows(AREAS.map(x => ({ n: x[1], set: `data-ar="${x[0]}"`, on: S.ar === x[0], r: result(p, { cat, sku, ar: x[0] }) })));
  return rows(p.cats.map(c => ({ n: CN[c], h: cat === c && !sku ? here(p) : here(p, c), on: cat === c, r: result(p, { ...sc, cat: c, sku: 0 }) })));
}
function rank(a) {
  const { p, cat, sku } = a, q = S.q.trim().toLowerCase();
  const L = SKUS.filter(s => inPromo(p, s) && (!cat || s.cat === cat) && (s.n + ' ' + CN[s.cat]).toLowerCase().includes(q)).map(s => { const r = result(p, { ...scope(a), cat: 0, sku: s.id }); return { n: s.n, h: sku === s.id ? here(p, cat) : here(p, 0, s.id), on: sku === s.id, r, out: r.outD }; });
  return rows(L, `No product matches “${esc(S.q)}”.`);
}
const STEP = [['gain', 'Extra sales', 'Profit on units above normal, at full price', 'Extra'], ['off', 'Discount given', 'On every unit sold, also those that would have sold anyway', 'Disc.'], ['dip', 'Slower after', 'The two weeks after the promo', 'After'], ['other', 'Other products', 'Change in the normal profit of products not in the promo', 'Other'], ['spend', 'Promo cost', 'Ads and store material', 'Cost']];

function analysis(a) {
  const { p, cat, sku } = a, sc = scope(a), r = result(p, sc), off = cat && !p.cats.includes(cat), nm = sku ? SK[sku].n : cat ? CN[cat] : '';
  const head = dates(p, 'Promotion analysis');
  if (off) return `<div class="g12 dash">${head}<section class="card"><p>${CN[cat]} was not part of ${p.n}.</p><p><a class="link" href="#${p.id}">See what was</a></p></section></div>`;
  const chips = [cat && [CN[cat], here(p)], sku && [nm, here(p, cat)]].filter(Boolean).map(c => `<a class="chip on" href="${c[1]}" aria-label="Remove ${c[0]}">${c[0]}${I(IC.x, 14)}</a>`).join('') + (S.ar ? `<button class="chip on" type="button" data-ar="${S.ar}" aria-label="Remove ${AR[S.ar][1]}">${AR[S.ar][1]}${I(IC.x, 14)}</button>` : S.ch ? `<button class="chip on" type="button" data-ch="${S.ch}" aria-label="Remove ${chName(S.ch)}">${chName(S.ch)}${I(IC.x, 14)}</button>` : '');
  const T = attract(p, sc), all = { b: T[0].b + T[1].b + T[2].b, r: T[0].r + T[1].r + T[2].r }, cols = cat ? [[nm, T[0]], ['Rest', T[1]], ['Others', T[2]]] : [['In promo', T[0]], ['Others', T[2]], ['All', all]];
  const ch = x => { const v = (x.r / x.b - 1) * 100; return x.b ? `<td class="${cls(v)}">${pct(v)}</td>` : '<td class="muted">none</td>'; };
  const boxes = STEP.map(s => `<div class="bx" title="${s[2]}"><span>${s[1]}</span><b>${rp(r[s[0]])}</b></div>`).join('');
  const mxCats = cat ? [cat] : p.cats;
  return `<div class="g12 dash">${head}
  <section class="card c-mon" aria-label="Money"><div class="net"><h2>Net result</h2><b class="${cls(r.net)}" id="net">${rp(r.net)}</b>${badge(r)}</div><div class="mon">${boxes}</div></section>
  <section class="card w8 c-ts" aria-label="Day by day"><div class="head"><b class="strong" id="rd" aria-live="polite"></b>${dd('chan', 'Channel', chans, S.ch)}</div>${chips ? `<div class="chips">${chips}</div>` : ''}
    ${fit('series', 620, 'Sales volume, sales value, stock and availability per day, before, during and after the promo. Use the arrow keys to read each day.')}
    <div class="key"><span><i class="k-p"></i>Promo</span><span><i class="k-b"></i>Before and after</span><span><i class="d"></i>Normal</span><span><i class="k-z"></i>Out of stock</span><span><i class="l"></i>Stores</span><span><i class="l o"></i>Online</span></div></section>
  <div class="w4 stack"><section class="card c-lv" aria-label="Results by level"><div class="two">${dd('lv', 'Select level', [['cat', 'Category'], ['ch', 'Channel'], ['ar', 'Store area']], S.lv, 1)}${dd('sort', 'Sort by', Object.entries(MET).map(([k, v]) => [k, v[0]]), S.sort, 1)}</div>${level(a)}</section>
  <section class="card c-pr" aria-label="Products">${search('q', 'Product search', S.q)}<div class="fit sc" style="--h:510px"><div id="rk">${rank(a)}</div></div></section></div>
  <section class="card w8 c-map" aria-label="Store areas"><div class="mh"><h2>Store areas</h2><button class="chip" type="button" data-ch="online" aria-pressed="${S.ch === 'online'}">Online ${num(result(p, { cat, sku, ch: 'online' }).net)}</button></div>${fit('map', 400, 'Map of store areas', 'bare')}<div class="key"><span class="grow">Bigger square = more units</span><span><i class="k-up"></i>Made money</span><span><i class="k-dn"></i>Lost money</span></div></section>
  <div class="w4 stack"><section class="card"><h2>Net result by channel, Rp m</h2><table class="mt mx"><thead><tr><th></th>${CH.map(c => `<th>${{ java: 'Java', outer: 'Outside', online: 'Online' }[c[0]]}</th>`).join('')}</tr></thead><tbody>${mxCats.map(c => `<tr><th>${sku ? nm : CN[c]}</th>${CH.map(x => { const v = result(p, { cat: c, sku, ch: x[0] }).net; return `<td><button type="button" data-cell="${sku || c}|${x[0]}" aria-pressed="${S.ch === x[0] && cat === c}" aria-label="${CN[c]}, ${x[1]}: ${rp(v)}"><i class="${v < 0 ? 'k-dn' : 'k-up'}"></i>${mil(v)}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></section><section class="card"><h2>Sales value, in promo or not</h2><table class="mt"><thead><tr><th>Rp m</th>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody><tr><th>Normal</th>${cols.map(c => `<td>${c[1].b ? nf(c[1].b / 1e3) : '0'}</td>`).join('')}</tr><tr><th>Promo</th>${cols.map(c => `<td>${nf(c[1].r / 1e3)}</td>`).join('')}</tr><tr><th>Change</th>${cols.map(c => ch(c[1])).join('')}</tr></tbody></table></section></div>
  <section class="card"><div class="head"><h2>Sales value per day, Rp m</h2><div class="key"><span><i class="l"></i>Stores</span><span><i class="l o"></i>Online</span></div></div>${fit('duo', 170, 'Sales value per day, stores and online')}</section>
  <section class="card w4"><h2>Promo cost against budget, Rp m</h2>${fit('bud', 170, 'Promo cost against budget for every promo')}<div class="key"><span><i class="k-p"></i>This promo</span><span><i class="k-b"></i>Other promos</span><span><i class="mk"></i>Budget</span></div></section>
  <section class="card w4"><h2>Money spent by category</h2>${fit('budc', 170, 'Share of the money spent and of the extra profit, by category')}<div class="key"><span><i class="k-p"></i>Share of money spent</span><span><i class="mk"></i>Share of extra profit</span></div></section>
  <section class="card w4"><h2>Uplift by channel</h2>${fit('budh', 190, 'Discount given against uplift, by channel')}</section></div>`;
}
let SER = [];
DRAW.series = (W, H, el) => {
  const a = at(), { p } = a, D = SER = daily(p, scope(a)), L = 42, R = W - 4, n = D.length, bw = (R - L) / n, X = i => L + (i + .5) * bw, w = win(p), top = 18, bot = 20, g = 26, hs = [1.3, 1, 1, .85], un = (H - top - bot - g * 4) / 4.15;
  const st = D.some(x => x.off != null), on = D.some(x => x.on != null), lo = Math.min(...D.flatMap(x => [x.off, x.on].filter(v => v != null))), av0 = Math.min(80, Math.floor(lo / 20) * 20);
  const P = [['Sales volume', 0, nice(Math.max(...D.map(x => Math.max(x.u, x.b)))), short], ['Sales value, Rp m', 0, nice(Math.max(...D.map(x => Math.max(x.v, x.bv)))), v => nf(v / 1e3, v && v < 1e4 ? 1 : 0)], ['Stock, units', 0, nice(Math.max(1, ...D.map(x => x.st))), short], ['Products in stock', av0, 100, v => v + '%']];
  const i0 = w.a - D[0].d, i1 = w.z - D[0].d + 1; let y = top, h = rc(L + i0 * bw, 0, (i1 - i0) * bw, H - bot, 'band', 6) + tx(L + (i0 + i1) / 2 * bw, 13, 'Promo', 'middle', 's');
  const Y = P.map((q, k) => { const t = y + g - 4, b = t + un * hs[k], f = v => b - (v - q[1]) / (q[2] - q[1] || 1) * (b - t); y = b + 4; h += tx(L, t - 8, q[0], 'start', 's') + `<text x="${R}" y="${f1(t - 8)}" text-anchor="end" class="s" data-pv="${k}"></text>`; [q[1], (q[1] + q[2]) / 2, q[2]].forEach(v => h += ln(L, f(v), R, f(v)) + tx(L - 6, f(v) + 4, q[3](v), 'end')); return Object.assign(f, { b }); });
  const col = x => x.k; D.forEach((x, i) => { for (const [k, v] of [[0, x.u], [2, x.st]]) { h += rc(X(i) - bw * .36, Y[k](v), bw * .72, Y[k].b - Y[k](v), col(x), Math.min(3, bw * .3)); } if (x.z) h += rc(X(i) - bw * .5, Y[2].b + 1, bw, 4, 'z', 1); });
  h += pth(D.map((x, i) => [X(i), Y[0](x.b)]), 'n') + pth(D.map((x, i) => [X(i), Y[1](x.bv)]), 'n') + pth(D.map((x, i) => [X(i), Y[1](x.v)]), 'ls') + pth(D.map((x, i) => [X(i), x.k === 'p' ? Y[1](x.v) : null]), 'lp');
  if (on) h += pth(D.map((x, i) => [X(i), Y[3](x.on)]), 'lo'); if (st) h += pth(D.map((x, i) => [X(i), Y[3](x.off)]), 'ls');
  const pk = D.reduce((m, x, i) => x.k === 'p' && x.v > D[m].v ? i : m, i0); h += `<circle class="dt" cx="${f1(X(pk))}" cy="${f1(Y[1](D[pk].v))}" r="3.500"/>`;
  h += tx(L, H - 5, dt(D[0].d)) + tx(L + (p.a - D[0].d) * bw, H - 5, dt(p.a)) + tx(R, H - 5, dt(D[n - 1].d), 'end') + `<line class="cur" y1="${top}" y2="${H - bot}" style="opacity:0"/>`;
  cross(el, n, L, R, i => {
    const x = D[i], r = result(p, scope(a)), v = k => el.querySelector(`[data-pv="${k}"]`), s = (k, t) => v(k) && (v(k).textContent = t), av = q => [q.off != null && `Stores ${nf(q.off)}%`, q.on != null && `Online ${nf(q.on)}%`].filter(Boolean).join(' · ');
    $('#rd').innerHTML = x ? `${dt(x.d)}${x.k === 'x' ? ' <span class="muted s">not counted</span>' : ''}` : 'Day by day';
    s(0, x ? `${nf(x.u)} · normal ${nf(x.b)}` : `${pct(r.up)} on promo days`); s(1, x ? `${nf(x.v / 1e3, 1)} · normal ${nf(x.bv / 1e3, 1)}` : `${pct(r.srev)} on promo days`); s(2, x ? nf(x.st) : `Lowest ${nf(Math.min(...D.map(q => q.st)))}`); s(3, x ? av(x) : `Lowest ${nf(lo)}%`);
  }); queueMicrotask(() => el.onpointerleave()); return h;
};
DRAW.map = (W, H) => {
  const a = at(), s = Math.max(W / 1000, H / 416), vw = W / s, x0 = vw > 760 ? 0 : 50, y0 = (416 - H / s) / 2, px = x => (x - x0) * s, py = y => (y - y0) * s, R = AREAS.map(x => [x, result(a.p, { cat: a.cat, sku: a.sku, ar: x[0] })]), mx = Math.max(1, ...R.map(x => x[1].u));
  const side = { jkt: 'e', smg: 't', sby: 'b', mdn: 's', plm: 's', bpn: 's', mks: 's', dps: 's', ...(H < 270 ? { mdn: 'b' } : {}), ...(W < 450 ? { smg: 'b', sby: 't', mks: 'b', dps: 'b' } : {}) };
  return `<g transform="translate(${f1(-x0 * s)} ${f1(-y0 * s)}) scale(${s.toFixed(3)})"><path class="ot" d="${MAP.ot}"/><path class="idn" d="${MAP.id}"/></g>` + R.map(([x, r]) => { const z = 9 + 15 * Math.sqrt(r.u / mx), X = px(x[4]), Y = py(x[5]), q = side[x[0]], k = q === 'e' ? [X - z / 2 - 6, Y - 1, 'end'] : q === 't' ? [X, Y - z / 2 - 19, 'middle'] : q === 'b' ? [X, Y + z / 2 + 15, 'middle'] : [X + z / 2 + 6, Y - 1, 'start'], dim = S.ch && S.ch !== x[2] || S.ar && S.ar !== x[0];
    return `<g class="sq ${dim ? 'dim' : ''}" data-ar="${x[0]}" tabindex="0" role="button" aria-pressed="${S.ar === x[0]}" aria-label="${x[1]}: ${rp(r.net)}, units ${pct(r.up)}">${rc(X - 22, Y - 22, 44, 44, 'hit')}${rc(X - z / 2, Y - z / 2, z, z, r.net < 0 ? 'dn' : 'up', 3)}${tx(k[0], k[1], x[1], k[2], 's')}${tx(k[0], k[1] + 14, rp(r.net), k[2], 'v')}</g>`; }).join('');
};
const spent = r => -r.off - r.spend;
const DUO = (W, H, D, f, y0, y1, ls, L = 34) => { const X = i => L + i / (D.length - 1) * (W - L - 4), Y = v => 6 + (1 - (v - y0) / (y1 - y0 || 1)) * (H - 28); return [y0, (y0 + y1) / 2, y1].map(v => ln(L, Y(v), W, Y(v)) + tx(L - 6, Y(v) + 4, f(v), 'end')).join('') + ls.map(l => pth(D.map((x, i) => [X(i), l[0](x) == null ? null : Y(l[0](x))]), l[1])).join('') + tx(L, H - 4, dt(D[0].d)) + tx(W, H - 4, dt(D.at(-1).d), 'end'); };
DRAW.duo = (W, H) => {
  const a = at(), { p } = a, q = c => daily(p, { cat: a.cat, sku: a.sku, ch: c }), j = q('java'), o = q('outer'), n = q('online'), D = j.map((x, i) => ({ d: x.d, s: x.v + o[i].v, o: n[i].v })), mx = nice(Math.max(...D.map(x => Math.max(x.s, x.o)))), i0 = p.a - D[0].d, N = D.length - 1, L = 34;
  return rc(L + i0 / N * (W - L - 4), 0, (p.z - p.a) / N * (W - L - 4), H - 18, 'band', 4) + DUO(W, H, D, v => nf(v / 1e3, v && v < 1e4 ? 1 : 0), 0, mx, [[x => x.o, 'lo'], [x => x.s, 'ls']]);
};
DRAW.bud = (W, H) => { const mx = nice(Math.max(...PROMOS.map(p => Math.max(p.spend, p.budget)))), L = 30, w = (W - L) / PROMOS.length, Y = v => 16 + (1 - v / mx) * (H - 36), me = at().p;
  return [0, mx].map(v => ln(L, Y(v), W, Y(v)) + tx(L - 6, Y(v) + 4, nf(v / 1e3), 'end')).join('') + PROMOS.map((p, i) => { const x = L + i * w + w * .14, k = w * .72; return `<g><title>${p.n}: ${rp(p.spend)} spent, budget ${rp(p.budget)}</title>${rc(x, Y(p.spend), k, Y(0) - Y(p.spend), p === me ? 'p' : 'b', 4)}${rc(x - 3, Y(p.budget) - 1.500, k + 6, 3, 'mkr', 1)}${tx(x + k / 2, Y(Math.max(p.spend, p.budget)) - 5, nf(p.spend / 1e3), 'middle', p === me ? 's' : '')}${tx(x + k / 2, H - 4, mon(p.a), 'middle', p === me ? 's' : '')}</g>`; }).join(''); };
DRAW.budc = (W, H) => { const { p, cat } = at(), R = p.cats.map(c => [c, result(p, { cat: c, ch: S.ch, ar: S.ar })]), ts = R.reduce((a, x) => a + spent(x[1]), 0) || 1, tg = R.reduce((a, x) => a + Math.max(0, x[1].gain), 0) || 1, V = R.map(([c, r]) => [c, spent(r) / ts * 100, Math.max(0, r.gain) / tg * 100]), mx = Math.max(...V.map(v => Math.max(v[1], v[2]))) * 1.05, w = W / V.length, Y = v => 16 + (1 - v / mx) * (H - 36);
  return ln(0, Y(0), W, Y(0)) + V.map(([c, s, g], i) => { const x = i * w + w * .12, k = w * .76; return `<g><title>${CN[c]}: ${nf(s)}% of the money, ${nf(g)}% of the extra profit</title>${rc(x, Y(s), k, Y(0) - Y(s), cat && cat !== c ? 'b' : 'p', 4)}${rc(x - 2, Y(g) - 1.500, k + 4, 3, 'mkr', 1)}${tx(x + k / 2, Y(Math.max(s, g)) - 5, nf(s) + '%', 'middle', 's')}${tx(x + k / 2, H - 4, w < 58 ? CN[c].slice(0, w < 40 ? 3 : 5) : CN[c], 'middle')}</g>`; }).join(''); };
DRAW.budh = (W, H) => { const { p, cat, sku } = at(), R = CH.map(c => [c, result(p, { cat, sku, ch: c[0] })]), mx = nice(Math.max(1, ...R.map(x => -x[1].off))), my = nice(Math.max(1, ...R.map(x => x[1].up))), L = 38, B = H - 34, X = v => L + v / mx * (W - L - 10), Y = v => 18 + (1 - Math.max(0, v) / my) * (B - 18);
  return [0, my / 2, my].map(v => ln(L, Y(v), W, Y(v)) + tx(L - 6, Y(v) + 4, nf(v) + '%', 'end')).join('') + tx(L, H - 18, '0') + tx(W, H - 18, nf(mx / 1e3, mx < 1e4 ? 1 : 0), 'end') + tx((L + W) / 2, H - 4, 'Discount given, Rp m', 'middle') + R.sort((a, b) => b[1].off - a[1].off).map(([c, r], i) => { const x = X(-r.off), y = Y(r.up), t = { java: 'Java', outer: 'Outside Java', online: 'Online' }[c[0]], w = t.length * 6 + 9, k = i === 0 && x - w > L ? [x - 9, y + 4, 'end'] : i === 1 ? [x, y - 10, 'middle'] : i === 2 && x + w < W ? [x + 9, y + 4, 'start'] : [x, y + 19, i ? 'end' : 'start']; return `<g class="${S.ch && S.ch !== c[0] ? 'dim' : ''}"><title>${c[1]}: discount ${rp(-r.off)}, uplift ${pct(r.up)}</title>${rc(x - 5, y - 5, 10, 10, 'p', 2)}${tx(...k.slice(0, 2), t, k[2], 's')}</g>`; }).join(''); };

const shut = () => $$('.dd[aria-expanded=true]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
const refocus = s => { const e = $(s); if (e) e.focus({ preventScroll: true }); };
const planOf = p => S.plan[p.id] || (S.plan[p.id] = { d: Math.round(p.disc * 100), cats: [...p.cats], fix: false });
function render() {
  look(); bar(); const a = at(); $('#view').className = a.p ? 'v-' + (a.v || 'main') : 'v-home';
  $('#view').innerHTML = (!a.p ? home() : a.v === 'story' ? story(a) : a.v === 'next' ? next(a) : a.v === 'stock' ? stock(a) : analysis(a)) + '<p class="demo">Fictional retailer, products, areas and sales. Data to 30 Nov 2026. Normal sales = average of the same weekday over the last 28 days without a promo.</p>';
  draw(); planPaint(); document.title = (a.p ? a.p.n + ' · ' : '') + 'Promo Lens';
}
addEventListener('hashchange', () => { const y = at().cat || !at().v && at().p && scrollY; S.q = ''; render(); if (!y) scrollTo(0, 0); });
document.addEventListener('click', e => {
  const C = s => e.target.closest(s);
  const o = C('[data-dd]'); if (o) { const id = o.dataset.dd, v = o.dataset.v; if (id === 'prom') { const a = at(); shut(); location.hash = v + (a.v ? '-' + a.v : ''); return; } if (id === 'chan') { S.ch = v; S.ar = ''; } else S[id] = v; render(); refocus('#' + id); return; }
  const b = C('.dd'); if (b) { const p = b.nextElementSibling, op = p.hidden; shut(); if (op) { p.hidden = false; b.setAttribute('aria-expanded', 'true'); if (p.getBoundingClientRect().right > innerWidth - 5) { p.style.left = 'auto'; p.style.right = 0; } (p.querySelector('[aria-selected=true]') || p.querySelector('button')).focus(); } return; } if (!C('.pop')) shut();
  const s = C('[data-seg]'); if (s) { S[s.dataset.seg] = s.dataset.v; keep(); render(); if (s.dataset.seg === 'dens') refocus('#user'); else refocus(`[data-seg="${s.dataset.seg}"][data-v="${s.dataset.v}"]`); return; }
  if (C('#thm')) { S.theme = ROOT.classList.contains('light') ? 'dark' : 'light'; keep(); look(); return; }
  const h = C('[data-ch]'); if (h) { const v = h.dataset.ch; S.ch = S.ch === v && !S.ar ? '' : v; S.ar = ''; render(); refocus(`[data-ch="${v}"]`); return; }
  const r = C('[data-ar]'); if (r) { pickArea(r.dataset.ar); return; }
  const m = C('[data-cell]'); if (m) { const [k, c] = m.dataset.cell.split('|'), a = at(), same = S.ch === c && (a.sku || a.cat) === k; S.ch = same ? '' : c; S.ar = ''; const to = same && !a.sku ? here(a.p) : '#' + a.p.id + '-' + k; if (location.hash === to) render(); else location.hash = to; return; }
  if (C('#dreset')) { setWin(at().p, null); render(); refocus('#d-ba'); return; }
  if (C('#best')) { const { p } = at(), L = planOf(p); L.d = bestDisc(p, L.cats, L.fix)[0]; planPaint(); return; }
  if (C('#reset')) { delete S.plan[at().p.id]; render(); return; }
  const mo = C('[data-mo]'); if (mo) { S.mo[at().p.id] += +mo.dataset.mo; render(); refocus(`[data-mo="${mo.dataset.mo}"]:not(:disabled)`); return; }
  const dy = C('[data-day]'); if (dy) { S.day[at().p.id] = +dy.dataset.day; render(); refocus(`[data-day="${dy.dataset.day}"]`); return; }
  const k = C('[data-sk]'); if (k) { S.sk[at().p.id] = k.dataset.sk; render(); refocus(`[data-sk="${k.dataset.sk}"]`); return; }
  const gc = C('[data-gc]'); if (gc) { S.sg = S.sg === gc.dataset.gc ? '' : gc.dataset.gc; render(); refocus(`[data-gc="${gc.dataset.gc}"]`); return; }
  const so = C('[data-so]'); if (so) { const c = so.dataset.so; S.hs = [c, S.hs[0] === c ? -S.hs[1] : -1]; render(); refocus(`[data-so="${c}"]`); return; }
  const g = C('[data-go]'); if (g && !C('a')) location.hash = g.dataset.go;
});
function pickArea(v) { if (S.ar === v) S.ar = S.ch = ''; else { S.ar = v; S.ch = AR[v][2]; } render(); refocus(`[data-ar="${v}"]`); }
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') { S.q = t.value; $('#rk').innerHTML = rank(at()); } if (t.id === 'oq') { S.oq = t.value; $('#ol').innerHTML = orders(at().p); } if (t.id === 'pd') { planOf(at().p).d = +t.value; planPaint(); } });
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.pc) { const L = planOf(at().p); L.cats = at().p.cats.filter(c => $('#pc-' + c).checked); planPaint(); } if (t.id === 'pf') { planOf(at().p).fix = t.checked; planPaint(); }
  if (t.dataset.date) { const { p } = at(), w = Object.fromEntries(DF.map(([k]) => [k, $('#d-' + k).value ? (Date.parse($('#d-' + k).value) - D0) / DAY : NaN])), bad = setWin(p, w); if (bad) { $('#derr').textContent = WHY[bad](p); t.setAttribute('aria-invalid', 'true'); } else { render(); refocus('#' + t.id); } }
});
document.addEventListener('keydown', e => {
  const p = e.target.closest?.('.pop'); if (e.key === 'Escape') { const b = $('.dd[aria-expanded=true]'); if (b) { shut(); b.focus(); } }
  if (p && p.getAttribute('role') === 'listbox' && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const l = [...p.children], i = l.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); l[(i + l.length) % l.length].focus(); }
  const g = e.target.closest?.('g[data-ar]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickArea(g.dataset.ar); }
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('.ddw')) shut(); });
let rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { if (innerWidth !== rw || canDense() && innerHeight !== rh) { rw = innerWidth; rh = innerHeight; look(); bar(); draw(); } });
new MutationObserver(look).observe(ROOT, { attributes: true, attributeFilter: ['data-theme'] });
