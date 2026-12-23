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
const BL = {};
// normal sales: average of the same weekday over the last 28 clean days before the promo
function baseline(p, s, c) {
  const k = p.id + s.id + c; if (BL[k]) return BL[k];
  const sum = Array(7).fill(0), n = Array(7).fill(0), days = [];
  for (let d = p.a - 1; d >= 0 && days.length < PRE; d--) if (clean(s, d)) { days.push(d); sum[dow(d)] += HIST[s.id][c][d]; n[dow(d)]++; }
  const all = sum.reduce((a, b) => a + b, 0) / days.length, w = sum.map((x, i) => n[i] ? x / n[i] : all);
  const v = days.reduce((a, d) => a + (HIST[s.id][c][d] - w[dow(d)]) ** 2, 0) / Math.max(1, days.length - 7);
  return BL[k] = { at: d => w[dow(d)], v, n: days.length };
}
const inPromo = (p, s) => p.cats.includes(s.cat);
// another promo already covers this product that day, so it says nothing about this one
const taken = (p, s, d) => PROMOS.some(q => q !== p && inPromo(q, s) && d >= q.a && d <= q.z);
const RC = {};
// one product in one channel; money in Rp thousand
function cell(p, s, c) {
  const k = p.id + s.id + c; if (RC[k]) return RC[k];
  const b = baseline(p, s, c), H = HIST[s.id][c], on = inPromo(p, s), N = p.z - p.a + 1, r = { u: 0, bu: 0, outD: 0, okU: 0, okB: 0, outB: 0 };
  for (let d = p.a; d <= p.z; d++) { const x = b.at(d); r.u += H[d]; r.bu += x; if (isOut(s.id, c, d)) { r.outD++; r.outB += x; } else { r.okU += H[d]; r.okB += x; } }
  let dip = 0; if (on) for (let d = p.z + 1; d <= Math.min(ND - 1, p.z + POST); d++) if (!taken(p, s, d)) dip += H[d] - b.at(d);
  const m = s.price - s.cost, disc = on ? p.disc : 0;
  r.rev = r.u * s.price * (1 - disc); r.brev = r.bu * s.price; r.v = b.v * (N + N * N / b.n);
  r.gain = on ? (r.u - r.bu) * m : 0; r.off = -r.u * s.price * disc; r.dip = dip * m; r.other = on ? 0 : (r.u - r.bu) * m;
  r.miss = r.outD ? Math.max(0, r.outB * (r.okU / r.okB) - (r.u - r.okU)) : 0; r.missP = r.miss * (s.price * (1 - disc) - s.cost);
  return RC[k] = r;
}
const F = ['u', 'bu', 'rev', 'brev', 'v', 'gain', 'off', 'dip', 'other', 'miss', 'missP', 'outD'];
// scope: { cat, sku, ch }. The promo cost is shared out by promo sales.
function result(p, sc = {}) {
  const t = Object.fromEntries(F.map(f => [f, 0])); let all = 0, mine = 0;
  for (const s of SKUS) for (const [c] of CH) { const r = cell(p, s, c), on = inPromo(p, s), hit = (!sc.cat || s.cat === sc.cat) && (!sc.sku || s.id === sc.sku) && (!sc.ch || c === sc.ch);
    if (on) { all += r.rev; if (hit) mine += r.rev; }
    if (hit) for (const f of F) if (on || f === 'other') t[f] += r[f]; }
  t.spend = -p.spend * mine / all; t.net = t.gain + t.off + t.dip + t.other + t.spend; t.x = t.u - t.bu; t.pm = 1.96 * Math.sqrt(t.v); t.up = t.bu ? t.x / t.bu * 100 : 0; t.srev = t.brev ? (t.rev / t.brev - 1) * 100 : 0;
  return t;
}
const verdict = r => Math.abs(r.net) < .05 * Math.abs(r.gain) ? 'even' : r.net > 0 ? 'win' : 'loss';
// daily totals for the chart: products in the promo only
function daily(p, sc = {}, val) {
  const ss = SKUS.filter(s => inPromo(p, s) && (!sc.cat || s.cat === sc.cat) && (!sc.sku || s.id === sc.sku)), cs = CH.filter(c => !sc.ch || c[0] === sc.ch), o = [];
  for (let d = Math.max(0, p.a - 21); d <= Math.min(ND - 1, p.z + POST); d++) { let u = 0, b = 0, z = 0; const on = d >= p.a && d <= p.z;
    for (const s of ss) for (const [c] of cs) { const k = val ? s.price : 1; u += HIST[s.id][c][d] * k * (val && on ? 1 - p.disc : 1); b += baseline(p, s, c).at(d) * k; z += isOut(s.id, c, d) ? 1 : 0; }
    o.push({ d, u, b, z, k: ss.some(s => taken(p, s, d)) ? 'x' : d < p.a ? 'b' : on ? 'p' : 'a' }); }
  return o;
}
// what-if: extra sales, the dip and lost sales elsewhere all move in step with the discount
function whatif(p, disc, cats, fix) {
  const q = disc / p.disc; let net = -p.spend, u = 0, bu = 0;
  for (const s of SKUS) for (const [c] of CH) { const r = cell(p, s, c), m = s.price - s.cost;
    if (!inPromo(p, s)) { net += r.other * q; continue; } if (!cats.includes(s.cat)) continue;
    const x = (r.u - r.bu + (fix ? r.miss : 0)) * q, n = r.bu + x; net += x * m - n * s.price * disc + r.dip * q; u += n; bu += r.bu; }
  return { net, up: bu ? (u / bu - 1) * 100 : 0 };
}
const bestDisc = (p, cats, fix) => [5, 10, 15, 20, 25, 30, 35, 40, 45, 50].filter(d => d <= p.disc * 100 + 1e-9).map(d => [d, whatif(p, d / 100, cats, fix).net]).sort((a, b) => b[1] - a[1])[0];
