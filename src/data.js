// Fictional fashion retailer. Daily unit sales are generated from fixed seeds, so the demo is the same every time.
'use strict';
const D0 = Date.UTC(2026, 6, 1), DAY = 864e5, ND = 153; // 1 Jul to 30 Nov 2026
const di = (m, d) => (Date.UTC(2026, m - 1, d) - D0) / DAY;
const CH = [['java', 'Java stores', .46], ['outer', 'Stores outside Java', .24], ['online', 'Online', .3]];
// id, name, [product, price in Rp thousand, margin share, units a day, extra sales at a 30% discount]
const CATS = [
  ['tops', 'Tops', [['Linen shirt', 289, .56, 62, .8], ['Boxy tee', 149, .58, 118, .75], ['Rib tank', 119, .55, 84, .6], ['Oxford shirt', 329, .54, 41, .7], ['Batik blouse', 389, .6, 36, .9], ['Knit polo', 259, .52, 47, .65]]],
  ['bottoms', 'Bottoms', [['Straight jeans', 429, .52, 58, .65], ['Pleated trousers', 389, .54, 39, .7], ['Cargo pants', 359, .5, 44, .75], ['Midi skirt', 299, .57, 35, .85], ['Drawstring shorts', 199, .55, 66, .6]]],
  ['dresses', 'Dresses', [['Wrap dress', 499, .55, 48, 2.1], ['Shirt dress', 449, .53, 37, 1.1], ['Slip dress', 429, .54, 29, 1.0], ['Kebaya dress', 799, .6, 17, .7]]],
  ['outer', 'Outerwear', [['Light bomber', 599, .5, 24, .45], ['Denim jacket', 549, .52, 31, .5], ['Rain parka', 649, .48, 19, .4], ['Cardigan', 349, .55, 42, .7]]],
  ['shoes', 'Shoes', [['Canvas sneaker', 399, .54, 56, 2.0], ['Loafer', 549, .56, 27, 1.7], ['Block heel', 499, .57, 25, 1.8], ['Slide sandal', 179, .6, 71, 1.5]]],
  ['bags', 'Bags', [['Tote bag', 299, .62, 45, 1.9], ['Crossbody bag', 349, .61, 38, 2.0], ['Backpack', 429, .55, 26, 1.4]]],
  ['acc', 'Accessories', [['Leather belt', 189, .64, 43, .7], ['Cap', 129, .66, 57, .8], ['Silk scarf', 159, .65, 33, .9], ['Sock pack', 79, .6, 96, .5]]]
];
// disc = share off the price, spend = ads and store material in Rp thousand, budget = what was planned for it
const PROMOS = [
  { id: 'p1', n: 'Independence Week', a: di(8, 10), z: di(8, 23), disc: .2, spend: 38000, budget: 40000, cats: ['tops', 'bottoms', 'acc'], dip: .1 },
  { id: 'p2', n: 'Shoe and Bag Festival', a: di(9, 14), z: di(9, 27), disc: .15, spend: 26000, budget: 30000, cats: ['shoes', 'bags'], dip: .04 },
  { id: 'p3', n: '10.10 Online Rush', a: di(10, 8), z: di(10, 14), disc: .35, spend: 96000, budget: 80000, cats: CATS.map(c => c[0]), dip: .14, ch: { java: .35, outer: .3, online: 1.9 } },
  { id: 'p4', n: 'November Big Sale', a: di(11, 2), z: di(11, 15), disc: .3, spend: 64000, budget: 70000, cats: ['tops', 'dresses', 'outer', 'bags'], dip: .1 }
];
// product, channel, first and last day without stock
const OUT = [['dresses-0', 'java', di(11, 7), di(11, 15)], ['dresses-0', 'outer', di(11, 9), di(11, 15)], ['bags-1', 'online', di(11, 12), di(11, 15)], ['shoes-0', 'online', di(9, 25), di(9, 27)], ['tops-1', 'online', di(10, 12), di(10, 14)]];

// invented store areas: id, name, channel, share of that channel, position on the map
const AREAS = [['jkt', 'Jakarta', 'java', .5, 270, 302], ['smg', 'Semarang', 'java', .2, 345, 319], ['sby', 'Surabaya', 'java', .3, 394, 325], ['mdn', 'Medan', 'outer', .3, 98, 97], ['plm', 'Palembang', 'outer', .2, 226, 235], ['bpn', 'Balikpapan', 'outer', .14, 480, 198], ['mks', 'Makassar', 'outer', .2, 534, 280], ['dps', 'Denpasar', 'outer', .16, 445, 354]];
