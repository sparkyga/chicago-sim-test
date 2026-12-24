// Trees alone, in seconds: node .v2/tools/green/bench.cjs out/ [view,view…] [cond,cond…]     Needs `serve`. Views and conditions are below.
const { chromium } = require('playwright'), { mkdirSync } = require('fs');
const [out, views = 'row', conds = 'summer,snow'] = process.argv.slice(2);
const T = { summer: ['2026-07-01T13:30:00-05:00'], fall: ['2026-10-22T14:00:00-05:00'], late: ['2026-11-04T14:00:00-06:00'], spring: ['2026-05-04T13:00:00-05:00'], april: ['2026-04-16T13:00:00-05:00'], winter: ['2026-01-20T12:30:00-06:00'], snow: ['2026-01-20T12:30:00-06:00', { snowCover: 0.9 }], xmas: ['2026-12-24T16:30:00-06:00', { snowCover: 0.6 }] };
const H = [18, 15, 16, 14, 11, 14, 21, 12, 5.5, 6, 13, 14], R = [7, 5.5, 7.5, 6, 3.2, 3.8, 7.5, 6, 2.9, 3.1, 3, 3.6];
const row = (a, b, step) => Array.from({ length: b - a }, (_, i) => [a + i, (i - (b - a - 1) / 2) * step, 0, R[a + i], H[a + i], i]);
const line = (k) => Array.from({ length: 40 }, (_, i) => [k ?? i % 12, i % 2 ? 7 : -7, -8 - Math.floor(i / 2) * 11, R[k ?? i % 12], H[k ?? i % 12], i * 1.7]);
const V = { row: [row(0, 6, 15), [0, 1.7, 33, 0, 0.13]], row2: [row(6, 12, 13), [0, 1.7, 30, 0, 0.12]], street: [line(), [0, 1.7, 0, 0, 0.1]], elms: [line(0), [0, 1.7, 0, 0, 0.15]], locusts: [line(3), [0, 1.7, 0, 0, 0.12]], under: [[[2, 0, -4, 7.5, 16]], [1, 1.7, 0, 0, 0.9]], under2: [[[0, 0, -5, 7, 18]], [1, 1.7, 0, 0, 0.8]],
  mid: [row(0, 12, 14).map((t, i) => [t[0], t[1], -100, ...t.slice(3)]), [0, 1.7, 0, 0, 0.05]], far: [row(0, 12, 14).map((t) => [t[0], t[1] * 1.7, -200, ...t.slice(3)]), [0, 1.7, 0, 0, 0.03]], air: [Array.from({ length: 150 }, (_, i) => [i % 12, (i % 15) * 13 - 90, -Math.floor(i / 15) * 13 - 10, R[i % 12], H[i % 12], i]), [0, 45, 20, 0, -0.6]] };
(async () => {
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1100, height: 520 } });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels|GL Driver/.test(m.text())) console.log(m.text().slice(0, 1500)); }); p.on('pageerror', (e) => console.log(e.stack));
  await p.goto(`${process.env.URL}.v2/tools/green/bench.html`); await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
  for (const v of views.split(',')) for (const c of conds.split(',')) { const r = await p.evaluate(([v, t]) => window.show(v[0], v[1], ...t), [V[v], T[c]]); await p.screenshot({ path: `${out}/${v}_${c}.png` }); console.log(v, c, ...r); }
  await b.close();
})();
