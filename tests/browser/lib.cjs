// Shared helpers for the browser tests. Needs a dev server on :5173 and Playwright.
const { chromium } = require('playwright');

exports.open = async (o = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: o.w || 960, height: o.h || 540 }, deviceScaleFactor: o.dsf || 1 });
  const errs = [];
  const noise = /GPU stall due to ReadPixels|GL Driver Message/;
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !noise.test(m.text())) errs.push(`${m.type()}: ${m.text().slice(0, 600)}`); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + (e.stack || e.message).slice(0, 800)));
  p.on('requestfailed', (r) => errs.push(`requestfailed: ${r.url()} ${(r.failure() || {}).errorText}`));
  await p.goto((process.env.URL || 'http://localhost:5173/') + (o.q || ''));
  await p.waitForFunction(() => document.querySelector('.go')?.textContent === 'Could not load' || (window.sim && !document.querySelector('.go').disabled), null, { timeout: 30000 });
  if (!(await p.evaluate(() => !!window.sim))) { console.log('FAIL page did not load:', await p.evaluate(() => document.querySelector('.card p').textContent)); await b.close(); process.exit(1); }
  await p.evaluate(() => { sim.paused = true; });
  return { b, p, errs };
};

exports.suite = (name) => {
  let fail = 0, n = 0;
  return {
    ok(cond, msg) { n++; if (!cond) fail++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); },
    end(errs) { this.ok(errs.length === 0, `no console errors${errs.length ? ':\n' + errs.join('\n') : ''}`); console.log(`${name}: ${n - fail}/${n} passed`); process.exitCode = fail ? 1 : 0; },
  };
};
