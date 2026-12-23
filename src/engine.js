// Sales history + promo maths. No DOM in here.
const POST = 14, PRE = 28;
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SKUS = CATS.flatMap(([cat, , ps]) => ps.map(([n, price, m, base, lift], i) => ({ id: cat + '-' + i, cat, n, price, cost: Math.round(price * (1 - m)), base, lift })));
const SK = Object.fromEntries(SKUS.map(s => [s.id, s])), CN = Object.fromEntries(CATS.map(c => [c[0], c[1]])), PR = Object.fromEntries(PROMOS.map(p => [p.id, p]));
const isOut = (s, c, d) => OUT.some(o => o[0] === s && o[1] === c && d >= o[2] && d <= o[3]);
const WD = [1.35, .82, .84, .88, .95, 1.1, 1.4], dow = d => new Date(D0 + d * DAY).getUTCDay();
const HIST = {}; // HIST[sku][channel][day] = units sold
for (const s of SKUS) { HIST[s.id] = {}; for (const [c, , sh] of CH) { const r = rng(hash(s.id + c)); HIST[s.id][c] = Array.from({ length: ND }, (_, d) => {
  let x = s.base * sh * WD[dow(d)] * (1 + (r() + r() - 1) * .16);
  for (const p of PROMOS) { const k = p.ch ? p.ch[c] : 1;
    if (p.cats.includes(s.cat)) { if (d >= p.a && d <= p.z) x *= 1 + s.lift * p.disc / .3 * k; else if (d > p.z && d <= p.z + POST) x *= 1 - p.dip * k; }
    else if (d >= p.a && d <= p.z) x *= .97; }
  return isOut(s.id, c, d) ? 0 : Math.round(x); }); } }
// a day is clean for a product when no promo on it, or the two weeks after one, touches that day
const clean = (s, d) => !PROMOS.some(p => d >= p.a && d <= p.z + (p.cats.includes(s.cat) ? POST : 0));
// The dates being looked at. Standard: the whole promo, and normal sales from the last 28 clean days before it.
const WIN = {}, STD = {}; let BL = {}, RC = {};
const cleanDays = (s, a, z) => { const o = []; for (let d = z; d >= a && o.length < PRE; d--) if (clean(s, d)) o.push(d); return o; };
const std = p => STD[p.id] || (STD[p.id] = { ba: Math.min(...SKUS.map(s => cleanDays(s, 0, p.a - 1).at(-1))), bz: p.a - 1, a: p.a, z: p.z });
const win = p => WIN[p.id] || std(p);
// returns '' when the dates are usable, else what is wrong; null goes back to standard
function setWin(p, w) {
  if (w) { if (Object.values(w).some(x => !Number.isInteger(x))) return 'empty'; if (w.a > w.z || w.ba > w.bz) return 'order'; if (w.a < p.a || w.z > p.z) return 'promo'; if (w.ba < 0 || w.bz >= p.a) return 'pre'; if (SKUS.some(s => cleanDays(s, w.ba, w.bz).length < 7)) return 'short'; }
  if (w) WIN[p.id] = w; else delete WIN[p.id]; BL = {}; RC = {}; return '';
}
const part = p => { const w = win(p); return (w.z - w.a + 1) / (p.z - p.a + 1); };
// share of a channel's sales in one store area: [normal days, promo days]
const AK = {}, AR = Object.fromEntries(AREAS.map(a => [a[0], a]));
function areaShare(p, s, ar) {
  const k = p.id + s.id + ar; if (AK[k]) return AK[k];
  const L = AREAS.filter(a => a[2] === AR[ar][2]), j = x => rng(hash(x))(), w0 = L.map(a => a[3] * (.85 + .3 * j(s.id + a[0]))), w1 = L.map((a, i) => w0[i] * (.78 + .44 * j(p.id + a[0]))), sum = a => a.reduce((x, y) => x + y, 0);
  L.forEach((a, i) => AK[p.id + s.id + a[0]] = [w0[i] / sum(w0), w1[i] / sum(w1)]); return AK[k];
}
// units on the shelf at the start of a day: enough until Monday's delivery plus four normal days, or running down to nothing before an empty spell
const STK = {};
for (const s of SKUS) { STK[s.id] = {}; for (const [c, , sh] of CH) { const H = HIST[s.id][c], o = OUT.find(x => x[0] === s.id && x[1] === c); STK[s.id][c] = H.map((_, d) => {
  if (isOut(s.id, c, d)) return 0; const run = o && d < o[2] && o[2] - d <= 7; let n = run ? 0 : Math.round(4 * s.base * sh), i = d;
  do n += H[i++]; while (i < ND && (run ? i < o[2] : dow(i) !== 1)); return n; }); } }
// normal sales: average of the same weekday over the last 28 clean days in the pre-promo dates
function baseline(p, s, c) {
  const k = p.id + s.id + c; if (BL[k]) return BL[k];
  const sum = Array(7).fill(0), n = Array(7).fill(0), days = cleanDays(s, win(p).ba, win(p).bz);
  for (const d of days) { sum[dow(d)] += HIST[s.id][c][d]; n[dow(d)]++; }
  const all = sum.reduce((a, b) => a + b, 0) / days.length, w = sum.map((x, i) => n[i] ? x / n[i] : all);
  const v = days.reduce((a, d) => a + (HIST[s.id][c][d] - w[dow(d)]) ** 2, 0) / Math.max(1, days.length - 7);
  return BL[k] = { at: d => w[dow(d)], v, n: days.length };
}
const inPromo = (p, s) => p.cats.includes(s.cat);
// another promo already covers this product that day, so it says nothing about this one
const taken = (p, s, d) => PROMOS.some(q => q !== p && inPromo(q, s) && d >= q.a && d <= q.z);
// one product in one channel; money in Rp thousand. Part of a promo carries its share, by days, of the dip and the promo cost.
function cell(p, s, c) {
  const k = p.id + s.id + c; if (RC[k]) return RC[k];
  const b = baseline(p, s, c), H = HIST[s.id][c], on = inPromo(p, s), W = win(p), N = W.z - W.a + 1, r = { u: 0, bu: 0, outD: 0, okU: 0, okB: 0, outB: 0 };
  for (let d = W.a; d <= W.z; d++) { const x = b.at(d); r.u += H[d]; r.bu += x; if (isOut(s.id, c, d)) { r.outD++; r.outB += x; } else { r.okU += H[d]; r.okB += x; } }
  let dip = 0; if (on) for (let d = p.z + 1; d <= Math.min(ND - 1, p.z + POST); d++) if (!taken(p, s, d)) dip += H[d] - b.at(d);
  const m = s.price - s.cost, disc = on ? p.disc : 0;
  r.rev = r.u * s.price * (1 - disc); r.brev = r.bu * s.price; r.v = b.v * (N + N * N / b.n);
  r.gain = on ? (r.u - r.bu) * m : 0; r.off = -r.u * s.price * disc; r.dip = dip * m * part(p); r.other = on ? 0 : (r.u - r.bu) * m;
  r.miss = r.outD ? Math.max(0, r.outB * (r.okU / r.okB) - (r.u - r.okU)) : 0; r.missP = r.miss * (s.price * (1 - disc) - s.cost);
  return RC[k] = r;
}
function inArea(p, s, r, ar) {
  const [a, b] = areaShare(p, s, ar), on = inPromo(p, s), k = on ? b : a, u = r.u * k, bu = r.bu * a;
  return { ...r, u, bu, rev: r.rev * k, brev: r.brev * a, v: r.v * a, gain: on ? (u - bu) * (s.price - s.cost) : 0, off: r.off * k, dip: r.dip * a, other: r.other * a, miss: r.miss * a, missP: r.missP * a };
}
const F = ['u', 'bu', 'rev', 'brev', 'v', 'gain', 'off', 'dip', 'other', 'miss', 'missP', 'outD'];
// scope: { cat, sku, ch, ar }. The promo cost is shared out by promo sales.
function result(p, sc = {}) {
  const t = Object.fromEntries(F.map(f => [f, 0])); let all = 0, mine = 0;
  for (const s of SKUS) for (const [c] of CH) { let r = cell(p, s, c); const on = inPromo(p, s), hit = (!sc.cat || s.cat === sc.cat) && (!sc.sku || s.id === sc.sku) && (!sc.ch || c === sc.ch) && (!sc.ar || AR[sc.ar][2] === c);
    if (on) all += r.rev; if (hit && sc.ar) r = inArea(p, s, r, sc.ar); if (on && hit) mine += r.rev;
    if (hit) for (const f of F) if (on || f === 'other') t[f] += r[f]; }
  t.spend = -p.spend * part(p) * mine / all; t.net = t.gain + t.off + t.dip + t.other + t.spend; t.x = t.u - t.bu; t.pm = 1.96 * Math.sqrt(t.v); t.up = t.bu ? t.x / t.bu * 100 : 0; t.srev = t.brev ? (t.rev / t.brev - 1) * 100 : 0;
  return t;
}
const verdict = r => Math.abs(r.net) < .05 * Math.abs(r.gain) ? 'even' : r.net > 0 ? 'win' : 'loss';
// sales value against normal: [this scope, other promo products, products not in the promo], each { b, r }
function attract(p, sc = {}) {
  const o = [0, 1, 2].map(() => ({ b: 0, r: 0 }));
  for (const s of SKUS) for (const [c] of CH) { if (sc.ch && c !== sc.ch || sc.ar && AR[sc.ar][2] !== c) continue; let r = cell(p, s, c); if (sc.ar) r = inArea(p, s, r, sc.ar);
    const t = o[!inPromo(p, s) ? 2 : (!sc.cat || s.cat === sc.cat) && (!sc.sku || s.id === sc.sku) ? 0 : 1]; t.b += r.brev; t.r += r.rev; }
  return o;
}
// daily totals for the charts, products in the promo only: units, normal units, value, normal value, stock, share of products in stock
function daily(p, sc = {}, from = Math.max(0, p.a - 21), to = Math.min(ND - 1, p.z + POST)) {
  const W = win(p), ss = SKUS.filter(s => inPromo(p, s) && (!sc.cat || s.cat === sc.cat) && (!sc.sku || s.id === sc.sku)), cs = CH.filter(c => (!sc.ch || c[0] === sc.ch) && (!sc.ar || AR[sc.ar][2] === c[0])), o = [];
  for (let d = from; d <= to; d++) { let u = 0, b = 0, v = 0, bv = 0, z = 0, st = 0; const on = d >= p.a && d <= p.z, av = {}, w = {};
    for (const s of ss) for (const [c] of cs) { const k = sc.ar ? areaShare(p, s, sc.ar) : [1, 1], x = HIST[s.id][c][d] * k[on ? 1 : 0], y = baseline(p, s, c).at(d) * k[0], out = isOut(s.id, c, d), g = c === 'online' ? 'on' : 'off';
      u += x; b += y; v += x * s.price * (on ? 1 - p.disc : 1); bv += y * s.price; z += out ? 1 : 0; st += STK[s.id][c][d] * k[0]; w[g] = (w[g] || 0) + y; av[g] = (av[g] || 0) + (out ? 0 : y); }
    o.push({ d, u, b, v, bv, z, st, off: w.off ? av.off / w.off * 100 : null, on: w.on ? av.on / w.on * 100 : null, k: ss.some(s => taken(p, s, d)) || on && (d < W.a || d > W.z) ? 'x' : d < p.a ? 'b' : on ? 'p' : 'a' }); }
  return o;
}
// what-if: extra sales, the dip and lost sales elsewhere all move in step with the discount
function whatif(p, disc, cats, fix) {
  const q = disc / p.disc; let net = -p.spend * part(p), u = 0, bu = 0;
  for (const s of SKUS) for (const [c] of CH) { const r = cell(p, s, c), m = s.price - s.cost;
    if (!inPromo(p, s)) { net += r.other * q; continue; } if (!cats.includes(s.cat)) continue;
    const x = (r.u - r.bu + (fix ? r.miss : 0)) * q, n = r.bu + x; net += x * m - n * s.price * disc + r.dip * q; u += n; bu += r.bu; }
  return { net, up: bu ? (u / bu - 1) * 100 : 0 };
}
const bestDisc = (p, cats, fix) => [5, 10, 15, 20, 25, 30, 35, 40, 45, 50].filter(d => d <= p.disc * 100 + 1e-9).map(d => [d, whatif(p, d / 100, cats, fix).net]).sort((a, b) => b[1] - a[1])[0];
