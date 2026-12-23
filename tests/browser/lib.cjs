// Shared helpers for the browser tests. Needs a dev server (URL, default :5173) and Playwright.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'; // the test browser lives inside node_modules, not in the user's cache folder
const { chromium } = require('playwright');
const fs = require('fs');
const { execFileSync } = require('child_process');

/** Same light, weather and season in every run, whatever it is like in Chicago right now. */
const FIXED = { time: 'noon', weather: 'clear', season: 'summer', auto: false };
/** People, cars and animals turn up by chance, and the first look at an animal gives XP. Only the suites about them have them. */
FIXED.life = /^(animals|batting|courts|tennis|trains|wrigley)/.test(require('path').basename(process.argv[1] ?? '')) ? 1 : 0;

/** Several worktrees tested at once would fight over the processor. If .git/sim-slots exists,
 *  only as many browsers run at a time as the file `max` in it says. SIM_NOWAIT=1 skips the queue. */
async function slot() {
  if (process.env.SIM_NOWAIT) return;
  let dir;
  try { dir = require('path').resolve(__dirname, execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: __dirname, encoding: 'utf8' }).trim(), 'sim-slots'); } catch { return; }
  if (!fs.existsSync(dir)) return;
  const max = Number(fs.readFileSync(`${dir}/max`, 'utf8')) || 3;
  for (;;) {
    for (let i = 0; i < max; i++) {
      const f = `${dir}/${i}`;
      try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); process.on('exit', () => { try { fs.unlinkSync(f); } catch { /* gone already */ } }); return; } catch { /* taken */ }
      try { process.kill(Number(fs.readFileSync(f, 'utf8')), 0); } catch (e) { if (e.code === 'ESRCH') try { fs.unlinkSync(f); } catch { /* someone else was faster */ } }
    }
    await new Promise((r) => setTimeout(r, 300));
  }
}

/** Open the page with fixed settings, no outside requests and the loop paused.
 *  o: w, h, dsf, settings, save (parts of the save file), device (Playwright context options), live (allow outside requests), start (press Start),
 *  before (called with the context and page before the page loads). */
exports.open = async (o = {}) => {
  const url = process.env.URL || 'http://localhost:5173/';
  await (slot.mine ??= slot()); // one per process, however many browsers it opens in turn
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(o.device ?? { viewport: { width: o.w || 960, height: o.h || 540 }, deviceScaleFactor: o.dsf || 1 }), p = await ctx.newPage(), errs = [];
  p.setDefaultTimeout(90000); // slow only when the machine is busy
  const noise = /GPU stall due to ReadPixels|GL Driver Message/;
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !noise.test(m.text()) && !/ERR_FAILED/.test(m.text())) errs.push(`${m.type()}: ${m.text().slice(0, 600)}`); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + (e.stack || e.message).slice(0, 800)));
  p.on('requestfailed', (r) => { if (r.url().startsWith(url)) errs.push(`requestfailed: ${r.url()} ${(r.failure() || {}).errorText}`); });
  if (!o.live) await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
  if (o.before) await o.before(ctx, p);
  await p.addInitScript(([s, save]) => {
    // Handy in tests: hold keys for some seconds, tap a key, read and clear the messages.
    window.hold = (keys, s) => { for (const k of keys) sim.input.set(k, true); sim.advance(s); for (const k of keys) sim.input.set(k, false); };
    window.tap = (k) => { sim.input.set(k, true); sim.advance(1 / 60); sim.input.set(k, false); sim.advance(1 / 60); };
    window.said = () => { const n = [...document.querySelectorAll('.notes .note'), ...sim.hud.waiting.splice(0).map((w) => w.n)].map((e) => e.textContent).join(' | '); document.querySelector('.notes').replaceChildren(); return n; };
    // The browser here cannot compile shaders in the background. Real ones can, so this one pretends to, and takes a moment.
    const G = WebGL2RenderingContext.prototype, { getExtension, getProgramParameter, linkProgram } = G, since = new WeakMap(), now = performance.now.bind(performance);
    G.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 0x91b1 } : getExtension.call(this, n); };
    G.linkProgram = function (p) { since.set(p, now()); linkProgram.call(this, p); };
    G.getProgramParameter = function (p, n) { return n === 0x91b1 ? now() - (since.get(p) ?? 0) > 120 : getProgramParameter.call(this, p, n); };
    if (sessionStorage.getItem('seeded')) return; // reloads keep what the test did
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('chicago-sim.settings', JSON.stringify(s));
    if (save) localStorage.setItem('chicago-sim.save', JSON.stringify({ v: 1, ...save }));
  }, [{ ...FIXED, ...(o.settings || {}) }, o.save ?? null]);
  try {
    await p.goto(url + (o.q || ''));
    await p.waitForFunction(() => document.querySelector('.go')?.textContent === 'Could not load' || (window.sim && !document.querySelector('.go').disabled), null, { timeout: 90000 });
  } catch (e) { await b.close(); throw e; } // or the browser would go on at full speed
  if (!(await p.evaluate(() => !!window.sim))) { console.log('FAIL page did not load:', await p.evaluate(() => document.querySelector('.card p').textContent)); await b.close(); process.exit(1); }
  await p.evaluate((start) => {
    sim.paused = true;
    if (start) { sim.play(); sim.game.tutorial.stop(false); sim.store.data.tutorial = true; }
  }, o.start !== false);
  return { b, p, errs, ctx };
};

exports.suite = (name) => {
  let fail = 0, n = 0;
  return {
    ok(cond, msg) { n++; if (!cond) fail++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); },
    end(errs) { this.ok(errs.length === 0, `no console errors${errs.length ? ':\n' + errs.join('\n') : ''}`); console.log(`${name}: ${n - fail}/${n} passed`); process.exitCode = fail ? 1 : 0; },
  };
};
