const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], ROOT = document.documentElement;
const KEY = 'promo-lens-v1', S = { theme: '', dens: 'compact', ch: '', lv: 'cat', sort: 'net', val: 0, q: '', plan: {} };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { if (o.theme === 'light' || o.theme === 'dark') S.theme = o.theme; if (o.dens === 'comfort') S.dens = 'comfort'; } } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ theme: S.theme, dens: S.dens })); } catch (e) {} };
const mq = q => !!(self.matchMedia && matchMedia(q).matches);
// compact is for a mouse on a wide screen; touch and narrow screens always stay comfortable
const canDense = () => mq('(pointer:fine)') && innerWidth > 700;
function look() { ROOT.classList.toggle('light', S.theme ? S.theme === 'light' : ROOT.dataset.theme === 'light'); ROOT.classList.toggle('compact', S.dens === 'compact' && canDense()); }
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const nf = (v, d = 0) => Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = v => v < 0 ? '−' : '+';
const rp = k => (k < 0 ? '−' : '') + 'Rp ' + (Math.abs(k) >= 999500 ? nf(k / 1e6, 2) + ' bn' : nf(k / 1e3, Math.abs(k) < 9950 ? 1 : 0) + ' m'); // k = Rp thousand
const pct = v => sg(v) + nf(v) + '%';
const dt = (d, y) => new Date(D0 + d * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(y ? { year: 'numeric' } : {}) });
const VD = { win: ['Made money', 'st-green'], loss: ['Lost money', 'st-red'], even: ['Broke even', 'st-orange'] };
const badge = r => { const v = VD[verdict(r)]; return `<span class="badge ${v[1]}"><i></i>${v[0]}</span>`; };
const cls = v => v < 0 ? 'neg' : 'pos', num = v => `<span class="${cls(v)}">${rp(v)}</span>`;
const dd = (id, lab, items, cur) => `<div class="ddw"><button class="dd" type="button" id="${id}" aria-haspopup="listbox" aria-expanded="false"><small>${lab}</small>${items.find(i => i[0] === cur)[1]}<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button><div class="pop" role="listbox" aria-label="${lab}" hidden>${items.map(i => `<button type="button" role="option" aria-selected="${i[0] === cur}" data-dd="${id}" data-v="${i[0]}">${i[1]}</button>`).join('')}</div></div>`;
const seg = (k, items, cur, lab) => `<div class="sg" role="group" aria-label="${lab}">${items.map(i => `<button type="button" data-seg="${k}" data-v="${i[0]}" aria-pressed="${String(i[0]) === String(cur)}">${i[1]}</button>`).join('')}</div>`;
const divBar = (v, mx) => `<span class="div" aria-hidden="true"><i class="${v < 0 ? 'l' : 'r'}" style="width:${Math.max(1, Math.abs(v) / mx * 100).toFixed(1)}%"></i></span>`;

// route: #promos, #p4, #p4-dresses, #p4-dresses-0, #p4-next
function at() {
  const [id, a, b] = decodeURIComponent(location.hash.slice(1)).split('-'), p = PR[id]; if (!p) return {};
  if (a === 'next') return { p, next: 1 };
  if (b != null && SK[a + '-' + b]) return { p, cat: a, sku: a + '-' + b };
  return CN[a] ? { p, cat: a } : { p };
}
const here = (p, cat, sku) => '#' + p.id + (sku ? '-' + sku : cat ? '-' + cat : '');

function bar() {
  const on = !!at().p;
  $('#top').innerHTML = `<a class="logo" href="#promos" style="text-decoration:none"><b></b><span>Promo Lens <small>Sela Mode</small></span></a><nav id="nav" aria-label="Main"><a href="#promos" class="${on ? '' : 'on'}">Promotions</a></nav><span class="sp"></span>${canDense() ? seg('dens', [['comfort', 'Comfort'], ['compact', 'Compact']], S.dens, 'Spacing') : ''}<button class="ghost" id="thm" type="button" aria-label="Switch between dark and light"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button>`;
}
function home() {
  const R = PROMOS.map(p => [p, result(p)]), tot = R.reduce((a, x) => a + x[1].net, 0), win = R.filter(x => verdict(x[1]) === 'win'), up = R.filter(x => x[1].srev > 0).length, mx = Math.max(...R.map(x => Math.abs(x[1].net)));
  return `<div class="title"><h1>All ${up} promos raised sales. ${win.length === 1 ? 'Only one' : win.length} made money.</h1></div>
  <p class="lead">After discounts, promo costs and slower sales afterwards, the ${R.length} promos together ${tot < 0 ? 'cost' : 'earned'} <b>${rp(Math.abs(tot))}</b>. ${win.map(x => `<b>${x[0].n}</b> earned ${rp(x[1].net)} with the smallest discount, ${nf(x[0].disc * 100)}%.`).join(' ')}</p>
  <section class="card"><h2>When they ran</h2><div class="gan"><div class="mo">${['Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map(m => `<span>${m}</span>`).join('')}</div>${R.map(([p, r]) => { const l = p.a / ND * 100, w = (p.z - p.a + 1) / ND * 100, right = l + w < 60; return `<div class="ln"><button type="button" data-go="#${p.id}" class="${VD[verdict(r)][1]}" style="left:${l}%;width:${w}%" aria-label="${p.n}, ${dt(p.a)} to ${dt(p.z)}"></button><span style="${right ? `left:calc(${l + w}% + 10px)` : `right:calc(${100 - l}% + 10px)`}">${p.n}</span></div>`; }).join('')}</div></section>
  <section class="card"><h2>Results</h2><div class="scroll"><table class="tbl"><thead><tr><th>Promo</th><th class="hm">Dates</th><th class="r">Discount</th><th class="r">Sales value</th><th class="hm">Net result</th><th class="r">Rp</th><th>Verdict</th></tr></thead><tbody>${R.map(([p, r]) => `<tr class="hov" data-go="#${p.id}"><td><a class="lk" href="#${p.id}">${p.n}</a></td><td class="hm muted">${dt(p.a)} to ${dt(p.z)}</td><td class="r">${nf(p.disc * 100)}%</td><td class="r">${pct(r.srev)}</td><td class="hm">${divBar(r.net, mx)}</td><td class="r">${num(r.net)}</td><td>${badge(r)}</td></tr>`).join('')}</tbody></table></div><p class="muted s">Net result = profit compared with a normal period. Sales value is compared with normal sales too.</p></section>`;
}
const STEP = [['gain', 'Extra sales', 'Profit on units above normal, at full price'], ['off', 'Discount given', 'On every unit sold, also those that would have sold anyway'], ['dip', 'Slower sales after', 'The two weeks after the promo'], ['other', 'Products not in the promo', 'Change in their normal profit'], ['spend', 'Promo cost', 'Ads and store material']];
function waterfall(r, scoped) {
  let c = 0; const seq = STEP.filter(s => Math.round(r[s[0]]) || s[0] !== 'other').map(s => { const a = c; c += r[s[0]]; return { s, a, b: c, v: r[s[0]] }; });
  const lo = Math.min(0, ...seq.map(x => Math.min(x.a, x.b))), hi = Math.max(0, ...seq.map(x => Math.max(x.a, x.b))), w = hi - lo || 1;
  const bar = (a, b, col) => `<span class="bx"><i style="left:${((Math.min(a, b) - lo) / w * 100).toFixed(1)}%;width:${Math.max(.8, Math.abs(b - a) / w * 100).toFixed(1)}%;background:${col}"></i></span>`;
  return seq.map(x => `<div class="wf"><span>${x.s[1]}<small>${x.s[0] === 'spend' && scoped ? 'Shared out by promo sales' : x.s[2]}</small></span>${bar(x.a, x.b, x.v < 0 ? 'var(--danger)' : 'var(--up)')}<span class="v">${rp(x.v)}</span></div>`).join('') + `<div class="wf tot"><span>Net result</span>${bar(0, r.net, 'var(--strong)')}<span class="v ${cls(r.net)}">${rp(r.net)}</span></div>`;
}
function say(p, r, name, sku) {
  const b = `Units sold rose <b>${nf(r.up)}%</b> above normal`, d = `The ${nf(p.disc * 100)}% discount cost ${rp(-r.off)}`;
  if (r.net > 0) return `${b}. ${d}, less than the ${rp(r.gain)} earned on the extra sales, so ${name} ended <b>${rp(r.net)}</b> ahead.`;
  return `${b}, but ${name} ended <b>${rp(-r.net)}</b> behind. ${d}${-r.off > r.gain ? `, more than the ${rp(r.gain)} earned on the extra sales` : `, and the slower weeks after used up the rest`}.${sku && r.outD ? ' It also ran out of stock.' : ''}`;
}
const SORT = { net: ['Net result', r => r.net], up: ['Uplift', r => r.up], x: ['Extra units', r => r.x], off: ['Discount given', r => -r.off] };
function rank(p, sc) {
  const skuLv = S.lv === 'sku' || sc.cat, q = S.q.trim().toLowerCase();
  let L = skuLv ? SKUS.filter(s => inPromo(p, s) && (!sc.cat || s.cat === sc.cat)).map(s => ({ n: s.n, sub: sc.cat ? '' : CN[s.cat], h: here(p, 0, s.id), r: result(p, { sku: s.id, ch: sc.ch }) })) : p.cats.map(c => ({ n: CN[c], sub: '', h: here(p, c), r: result(p, { cat: c, ch: sc.ch }) }));
  if (skuLv && q) L = L.filter(x => (x.n + ' ' + x.sub).toLowerCase().includes(q));
  const f = SORT[S.sort][1], mx = Math.max(1, ...L.map(x => Math.abs(x.r.net))); L.sort((a, b) => f(b.r) - f(a.r));
  return L.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>${skuLv ? 'Product' : 'Category'}</th><th class="r">Uplift</th><th class="r hm">Extra units</th><th class="r hm">Discount given</th><th>Net result</th><th class="r">Rp</th></tr></thead><tbody>${L.map(x => `<tr class="hov" data-go="${x.h}"><td><a class="lk" href="${x.h}">${x.n}</a>${x.sub ? `<span class="muted s">${x.sub}</span>` : ''}${skuLv && x.r.outD ? ' <span class="badge st-red"><i></i>Ran out</span>' : ''}</td><td class="r">${pct(x.r.up)}</td><td class="r hm">${sg(x.r.x)}${nf(x.r.x)}</td><td class="r hm">${rp(-x.r.off)}</td><td>${divBar(x.r.net, mx)}</td><td class="r">${num(x.r.net)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="empty">No product matches “${esc(S.q)}”.</p>`;
}
const tabs = (p, next) => `<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="${!next}" data-go="#${p.id}">Result</button><button type="button" role="tab" aria-selected="${!!next}" data-go="#${p.id}-next">Next time</button></div>`;
const pick = p => dd('prom', 'Promo', PROMOS.map(x => [x.id, x.n]), p.id);
function detail({ p, cat, sku }) {
  const sc = { cat, sku, ch: S.ch }, r = result(p, sc), off = cat && !p.cats.includes(cat), nm = sku ? SK[sku].n : cat ? CN[cat] : p.n;
  const crumb = `<nav class="crumb" aria-label="Path"><a class="link" href="#promos">Promotions</a>›${cat ? `<a class="link" href="#${p.id}">${p.n}</a>›` : ''}${sku ? `<a class="link" href="${here(p, cat)}">${CN[cat]}</a>›` : ''}<span>${nm}</span></nav>`;
  const head = `${crumb}<div class="title"><h1>${nm}</h1><div class="tools">${pick(p)}${dd('chan', 'Channel', [['', 'All'], ...CH.map(c => [c[0], c[1]])], S.ch)}</div></div>`;
  if (off) return head + `<section class="card"><p>${CN[cat]} was not part of ${p.n}.</p><p><a class="link" href="#${p.id}">See what was</a></p></section>`;
  const outs = SKUS.filter(s => inPromo(p, s) && (!cat || s.cat === cat) && (!sku || s.id === sku)).map(s => [s, result(p, { sku: s.id, ch: S.ch }), CH.filter(c => (!S.ch || c[0] === S.ch) && cell(p, s, c[0]).outD).map(c => `${c[1]} ${cell(p, s, c[0]).outD} days`)]).filter(x => x[2].length);
  const cr = CH.map(c => [c, result(p, { cat, sku, ch: c[0] })]), cm = Math.max(1, ...cr.map(x => Math.abs(x[1].net)));
  return `${head}${cat ? '' : tabs(p)}<p class="lead">${say(p, r, sku || cat ? nm : 'the promo', sku)}</p>
  <div class="kpis">${[['Net result', num(r.net), badge(r)], ['Extra units', sg(r.x) + nf(r.x), `give or take ${nf(r.pm)}`], ['Units above normal', pct(r.up), `${nf(r.u)} sold, ${nf(r.bu)} normal`], ['Sales value', pct(r.srev), `${rp(r.rev)} after discount`]].map(k => `<div class="kpi"><span class="l">${k[0]}</span><span class="v">${k[1]}</span><span class="x">${k[2]}</span></div>`).join('')}</div>
  <div class="duo"><div><section class="card"><div class="head"><h2>Sales per day</h2>${seg('val', [[0, 'Units'], [1, 'Value']], S.val, 'Chart shows')}</div><p class="s" id="rd"></p><svg class="ch" id="ch" height="230" role="img" aria-label="Sales per day before, during and after the promo"></svg><div class="key"><span><i style="background:#7d7d7d"></i>Before</span><span><i style="background:var(--accent)"></i>Promo</span><span><i style="background:var(--h-indigo)"></i>After</span><span><i class="d"></i>Normal sales</span>${outs.length ? '<span><i style="background:var(--danger)"></i>Out of stock somewhere</span>' : ''}</div></section>
  ${sku ? '' : `<section class="card"><div class="head"><h2>${cat ? 'Which products' : 'Which part of the range'}</h2><div class="tools">${cat ? '' : seg('lv', [['cat', 'Category'], ['sku', 'Product']], S.lv, 'Level')}${dd('sort', 'Sort by', Object.entries(SORT).map(([k, v]) => [k, v[0]]), S.sort)}${S.lv === 'sku' && !cat ? `<input type="search" id="q" placeholder="Find a product" aria-label="Find a product" value="${esc(S.q)}">` : ''}</div></div><div id="rk">${rank(p, sc)}</div></section>`}</div>
  <div><section class="card"><h2>Where the money went</h2><div>${waterfall(r, cat || S.ch)}</div></section>
  ${S.ch ? '' : `<section class="card"><h2>By channel</h2><div>${cr.map(([c, x]) => `<div class="wf"><span>${c[1]}<small>${pct(x.up)} units</small></span>${divBar(x.net, cm)}<span class="v ${cls(x.net)}">${rp(x.net)}</span></div>`).join('')}</div></section>`}
  ${outs.length ? `<section class="card"><h2>Ran out of stock</h2>${outs.map(([s, x, w]) => `<div><a class="lk" href="${here(p, 0, s.id)}">${s.n}</a><p class="muted s">${w.join(', ')}. About ${nf(x.miss)} units missed, ${x.missP >= 0 ? 'worth ' + rp(x.missP) + ' in profit' : 'though each would have sold at a loss'}.</p></div>`).join('')}</section>` : ''}</div></div>`;
}
const planOf = p => S.plan[p.id] || (S.plan[p.id] = { d: Math.round(p.disc * 100), cats: [...p.cats], fix: false });
function next({ p }) {
  const hasOut = SKUS.some(s => inPromo(p, s) && CH.some(c => cell(p, s, c[0]).outD)), L = planOf(p);
  return `<nav class="crumb" aria-label="Path"><a class="link" href="#promos">Promotions</a>›<span>${p.n}</span></nav><div class="title"><h1>${p.n}</h1><div class="tools">${pick(p)}</div></div>${tabs(p, 1)}
  <div class="duo"><div><section class="card"><h2>Change the plan</h2><label for="pd">Discount <b class="strong" id="pdv"></b></label><input type="range" id="pd" min="5" max="${Math.round(p.disc * 100)}" step="1" value="${L.d}">
  <div role="group" aria-label="Categories in the promo"><p class="strong">Categories</p><div class="opts">${p.cats.map(c => `<label class="chk"><input type="checkbox" id="pc-${c}" data-pc="${c}" ${L.cats.includes(c) ? 'checked' : ''}><span>${CN[c]} <span class="muted s">${rp(result(p, { cat: c }).net)} last time</span></span></label>`).join('')}</div></div>
  ${hasOut ? `<label class="chk"><input type="checkbox" id="pf" ${L.fix ? 'checked' : ''}><span>Enough stock this time</span></label>` : ''}<div class="row wrap"><button class="btn" type="button" id="best">Find the best discount</button><button class="btn q" type="button" id="reset">Back to last time</button></div></section>
  <p class="muted s">A simple estimate: extra sales, the dip afterwards and lost sales on other products all grow in step with the discount. It only covers discounts up to the ${nf(p.disc * 100)}% that was tested, and the promo cost stays at ${rp(p.spend)}. Use it to compare plans, not as a forecast.</p></div>
  <div><section class="card" aria-live="polite" id="pr"></section></div></div>`;
}
function planPaint() {
  const { p, next: n } = at(); if (!n || !$('#pr')) return; const L = planOf(p), was = result(p).net, w = whatif(p, L.d / 100, L.cats, L.fix), mx = Math.max(Math.abs(was), Math.abs(w.net), 1);
  $('#pdv').textContent = L.d + '%'; $('#pd').value = L.d;
  $('#pr').innerHTML = `<h2>Expected net result</h2><p class="big ${cls(w.net)}">${rp(w.net)}</p>${[['Last time', was], ['This plan', w.net]].map(x => `<div class="wf"><span>${x[0]}</span>${divBar(x[1], mx)}<span class="v ${cls(x[1])}">${rp(x[1])}</span></div>`).join('')}<p>${!L.cats.length ? 'Pick at least one category.' : `Units ${pct(w.up)} above normal. ${Math.abs(w.net - was) < 500 ? 'Same as last time.' : `${rp(Math.abs(w.net - was))} ${w.net > was ? 'better' : 'worse'} than last time.`}${w.net < 0 ? ' It still loses money.' : ''}`}</p>`;
}
const nice = v => { const e = 10 ** Math.floor(Math.log10(v || 1)); return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find(k => k * e >= v) * e; };
function chart() {
  const el = $('#ch'), { p, cat, sku } = at(); if (!el || !p) return;
  const D = daily(p, { cat, sku, ch: S.ch }, S.val), W = el.clientWidth || 640, H = 230, L = 52, B = 34, T = 8, mx = nice(Math.max(...D.map(x => Math.max(x.u, x.b)))), bw = (W - L) / D.length, y = v => T + (1 - v / mx) * (H - T - B), f = v => S.val ? rp(v) : nf(v), fx = v => S.val ? nf(v / 1e3) + ' m' : nf(v);
  let h = ''; for (const k of [0, .5, 1]) h += `<line class="g" x1="${L}" x2="${W}" y1="${y(mx * k)}" y2="${y(mx * k)}"/><text x="${L - 8}" y="${y(mx * k) + 4}" text-anchor="end">${fx(mx * k)}</text>`;
  D.forEach((x, i) => { const X = L + i * bw; h += `<g data-i="${i}"><rect x="${X}" y="${T}" width="${bw}" height="${H - T}" fill="transparent"/><rect class="${x.k === 'x' ? 'b' : x.k}" ${x.k === 'x' ? 'opacity=".3"' : ''} x="${X + bw * .14}" width="${bw * .72}" y="${y(x.u)}" height="${Math.max(0, y(0) - y(x.u))}" rx="2"/>${x.z ? `<rect class="z" x="${X + bw * .14}" width="${bw * .72}" y="${y(0) + 3}" height="4" rx="2"/>` : ''}</g>`; });
  h += `<path class="n" pointer-events="none" d="${D.map((x, i) => (i ? 'L' : 'M') + (L + (i + .5) * bw).toFixed(1) + ' ' + y(x.b).toFixed(1)).join('')}"/>`;
  [0, p.a - D[0].d, p.z + 1 - D[0].d].forEach(i => { if (D[i]) h += `<text x="${L + i * bw}" y="${H - 8}">${dt(D[i].d)}</text>`; });
  el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.innerHTML = h;
  const base = () => { $('#rd').innerHTML = D.some(x => x.k === 'x') ? 'Faded days belong to another promo and are left out of the result.' : 'Point at a day for its numbers.'; }; base();
  el.onpointermove = e => { const g = e.target.closest('g[data-i]'); if (!g) return; const x = D[+g.dataset.i]; $$('#ch .on').forEach(n => n.classList.remove('on')); g.classList.add('on'); $('#rd').innerHTML = `${dt(x.d)} <b class="strong">${f(x.u)}</b>, normal ${f(x.b)} <span class="${cls(x.u - x.b)}">${pct((x.u / x.b - 1) * 100)}</span>${x.z ? ' · out of stock somewhere' : ''}`; };
  el.onpointerleave = () => { $$('#ch .on').forEach(n => n.classList.remove('on')); base(); };
}
function render() { look(); bar(); const a = at(); $('#view').innerHTML = (a.p ? a.next ? next(a) : detail(a) : home()) + '<p class="demo">Fictional retailer, products and sales. Data to 30 Nov 2026. Normal sales = average of the same weekday over the last 28 days without a promo.</p>'; chart(); planPaint(); document.title = (a.p ? a.p.n + ' · ' : '') + 'Promo Lens'; }
const shut = () => $$('.dd[aria-expanded=true]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
const refocus = s => { const e = $(s); if (e) e.focus(); };
addEventListener('hashchange', () => { S.q = ''; render(); scrollTo(0, 0); });
document.addEventListener('click', e => {
  const o = e.target.closest('[data-dd]'); if (o) { const id = o.dataset.dd, v = o.dataset.v; if (id === 'prom') { location.hash = v + (at().next ? '-next' : ''); return; } if (id === 'chan') S.ch = v; if (id === 'sort') S.sort = v; render(); refocus('#' + id); return; }
  const b = e.target.closest('.dd'); if (b) { const p = b.nextElementSibling, op = p.hidden; shut(); if (op) { p.hidden = false; b.setAttribute('aria-expanded', 'true'); if (p.getBoundingClientRect().right > innerWidth - 5) { p.style.left = 'auto'; p.style.right = 0; } p.querySelector('[aria-selected=true]').focus(); } return; } shut();
  const s = e.target.closest('[data-seg]'); if (s) { const k = s.dataset.seg; S[k] = k === 'val' ? +s.dataset.v : s.dataset.v; keep(); render(); refocus(`[data-seg="${k}"][data-v="${s.dataset.v}"]`); return; }
  if (e.target.closest('#thm')) { S.theme = ROOT.classList.contains('light') ? 'dark' : 'light'; keep(); look(); return; }
  if (e.target.closest('#best')) { const { p } = at(), L = planOf(p); L.d = bestDisc(p, L.cats, L.fix)[0]; planPaint(); return; }
  if (e.target.closest('#reset')) { delete S.plan[at().p.id]; render(); return; }
  const g = e.target.closest('[data-go]'); if (g && !e.target.closest('a')) location.hash = g.dataset.go;
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') { S.q = t.value; const { p, cat } = at(); $('#rk').innerHTML = rank(p, { cat, ch: S.ch }); } if (t.id === 'pd') { planOf(at().p).d = +t.value; planPaint(); } });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.pc) { const L = planOf(at().p); L.cats = at().p.cats.filter(c => $('#pc-' + c).checked); planPaint(); } if (t.id === 'pf') { planOf(at().p).fix = t.checked; planPaint(); } });
document.addEventListener('keydown', e => { const p = e.target.closest?.('.pop'); if (e.key === 'Escape') { const b = $('.dd[aria-expanded=true]'); if (b) { shut(); b.focus(); } } if (p && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const l = [...p.children], i = l.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); l[(i + l.length) % l.length].focus(); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.ddw')) shut(); });
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; look(); bar(); chart(); } });
new MutationObserver(look).observe(ROOT, { attributes: true, attributeFilter: ['data-theme'] });
render();
