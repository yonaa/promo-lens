// node smoke.js  (JSDOM_PATH: folder of an installed jsdom)
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom'), html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); }, sleep = (ms = 15) => new Promise(r => setTimeout(r, ms));
(async () => {
  const errs = [], w = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/', pretendToBeVisual: true, beforeParse(w) { w.scrollTo = () => {}; w.matchMedia = () => ({ matches: true }); w.addEventListener('error', e => errs.push(e.message)); } }).window, d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)], E = x => w.eval(x), near = (a, b) => Math.abs(a - b) < 1;
  const click = async s => { const e = $(s); if (!e) throw Error('missing ' + s); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); await sleep(); }, go = async h => { w.location.hash = h; await sleep(); }, set = async (s, v, ev) => { $(s).value = v; $(s).dispatchEvent(new w.Event(ev, { bubbles: true })); await sleep(); };
  await sleep(); ok($$('.gan button').length === 4 && $$('.tbl tbody tr').length === 4, 'home');
  // maths: parts add up at every level, and the what-if starts from the real result
  for (const p of ['p1', 'p2', 'p3', 'p4']) {
    const n = E(`result(PR.${p}).net`);
    ok(near(n, E(`CH.reduce((a,c)=>a+result(PR.${p},{ch:c[0]}).net,0)`)), p + ' channels add up');
    ok(near(n, E(`CATS.reduce((a,c)=>a+result(PR.${p},{cat:c[0]}).net,0)`)), p + ' categories add up');
    ok(near(n, E(`SKUS.reduce((a,s)=>a+result(PR.${p},{sku:s.id}).net,0)`)), p + ' products add up');
    ok(near(n, E(`whatif(PR.${p},PR.${p}.disc,PR.${p}.cats,false).net`)), p + ' what-if matches');
  }
  // independent recount of one product straight from the sales history
  ok(near(E(`result(PR.p4,{sku:'dresses-0',ch:'java'}).u`), E(`HIST['dresses-0'].java.slice(PR.p4.a,PR.p4.z+1).reduce((a,b)=>a+b,0)`)), 'units recount');
  ok(E(`result(PR.p2).dip`) < 0, 'dip ignores days inside another promo'); ok(E(`PROMOS.map(p=>verdict(result(p))).join()`) === 'loss,win,loss,loss', 'verdicts');
  const pages = ['promos', 'nope', 'p9', 'p4-hats', 'p2-tops', ...['p1', 'p2', 'p3', 'p4'].flatMap(p => [p, p + '-next', ...E(`PR.${p}.cats`).map(c => p + '-' + c), ...E(`SKUS.filter(s=>PR.${p}.cats.includes(s.cat)).map(s=>s.id)`).map(s => p + '-' + s)])];
  for (const h of pages) { await go(h); ok($('h1') && !/NaN|undefined|Infinity/.test($('#view').textContent + $('#view').innerHTML), 'page ' + h); }
  await go('p4'); await click('#chan'); ok(!$('#chan').nextElementSibling.hidden, 'menu opens'); await click('[data-dd=chan][data-v=online]'); ok(/Online/.test($('#chan').textContent), 'channel filter'); await click('[data-dd=chan][data-v=""]');
  await click('[data-seg=lv][data-v=sku]'); const all = $$('#rk tbody tr').length; await set('#q', 'dress', 'input'); ok(all === 17 && $$('#rk tbody tr').length === 4, 'product search ' + all); await set('#q', '<img src=x>', 'input'); ok(!$('#rk img') && /No product/.test($('#rk').textContent), 'search escaped');
  await click('[data-seg=val][data-v="1"]'); ok($('#ch path'), 'value chart'); await click('[data-dd=sort][data-v=up]'); const u = $$('#rk tbody tr td:nth-child(2)').map(x => parseInt(x.textContent.slice(1))); ok(u.every((v, i) => !i || u[i - 1] >= v), 'sorted by uplift');
  await go('p4-next'); const a = $('.big').textContent; await set('#pd', '15', 'input'); ok($('.big').textContent !== a, 'slider moves result'); $('#pc-tops').checked = false; $('#pc-tops').dispatchEvent(new w.Event('change', { bubbles: true })); await click('#best'); await click('#reset'); ok($('.big').textContent === a, 'reset');
  ok(d.documentElement.classList.contains('compact'), 'compact by default with a mouse'); await click('[data-seg=dens][data-v=comfort]'); ok(!d.documentElement.classList.contains('compact'), 'comfort'); await click('#thm'); ok(d.documentElement.classList.contains('light'), 'light');
  ok(!errs.length, 'no errors ' + errs[0]); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
