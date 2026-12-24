// Plays the real page and puts pictures on one sheet. Used by the scripts beside it.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium, devices } = require('playwright');
const { writeFileSync, mkdirSync } = require('fs');
mkdirSync('/tmp/v2out/play', { recursive: true });
exports.start = async (o = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let dev; if (o.phone) { const { defaultBrowserType, ...d } = devices[o.phone === true ? 'iPhone 14 Pro' : o.phone]; dev = { ...d, viewport: o.size ? { width: o.size[0], height: o.size[1] } : d.viewport, deviceScaleFactor: 1 }; }
  const ctx = await b.newContext(dev ?? { viewport: { width: o.size?.[0] ?? 1280, height: o.size?.[1] ?? 720 } }), p = await ctx.newPage(), errs = [];
  p.setDefaultTimeout(90000);
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|ERR_FAILED/.test(m.text())) errs.push(`${m.type()}: ${m.text().slice(0, 400)}`); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + (e.stack || e.message).slice(0, 600)));
  if (!o.live) await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
  await p.addInitScript(([save, settings, parallel]) => {
    window.hold = (keys, s, dt = 1 / 30) => { for (const k of keys) sim.input.set(k, true); sim.advance(s, dt); for (const k of keys) sim.input.set(k, false); };
    window.tap = (k) => { sim.input.set(k, true); sim.advance(1 / 60); sim.input.set(k, false); sim.advance(1 / 60); };
    window.notes = () => [...document.querySelectorAll('.notes .note'), ...sim.hud.waiting.map((w) => w.n)].map((e) => e.textContent);
    if (parallel) { const G = WebGL2RenderingContext.prototype, { getExtension, getProgramParameter, linkProgram } = G, since = new WeakMap(), now = performance.now.bind(performance); G.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 0x91b1 } : getExtension.call(this, n); }; G.linkProgram = function (q) { since.set(q, now()); linkProgram.call(this, q); }; G.getProgramParameter = function (q, n) { return n === 0x91b1 ? now() - (since.get(q) ?? 0) > 120 : getProgramParameter.call(this, q, n); }; }
    if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1');
    if (save) localStorage.setItem('chicago-sim.save', JSON.stringify(save));
    if (settings) localStorage.setItem('chicago-sim.settings', JSON.stringify(settings));
  }, [o.save ?? null, o.settings ?? null, o.parallel !== false]);
  const t0 = Date.now(); await p.goto(o.url || process.env.URL || 'http://localhost:5173/');
  await p.waitForFunction(() => document.querySelector('.go')?.textContent === 'Could not load' || (window.sim && !document.querySelector('.go').disabled), null, { timeout: 90000 });
  const loaded = Date.now() - t0, shots = [];
  const rig = {
    b, p, ctx, errs, loaded, shots,
    run: (f, a) => p.evaluate(f, a),
    snap: async (name, clip) => { const v = p.viewportSize(); shots.push([name, (await p.screenshot(clip ? { clip } : {})).toString('base64'), clip?.width ?? v.width, clip?.height ?? v.height]); },
    /** Step the game, draw it once and take the picture. */
    frame: async (name, seconds = 0) => { await p.evaluate((s) => { if (s) sim.advance(s, 1 / 30); sim.draw(); }, seconds); await p.waitForTimeout(60); await rig.snap(name); },
    pause: () => p.evaluate(() => { sim.paused = true; }), go: () => p.evaluate(() => { sim.paused = false; }),
    sheet: async (out, cols = 3, scale = 0.6) => {
      const W = Math.round(Math.max(...shots.map((q) => q[2])) * scale), H = Math.round(Math.max(...shots.map((q) => q[3])) * scale), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: Math.min(cols, shots.length) * (W + 6), height: rows * (H + 6) } });
      await q.setContent(`<style>body{margin:0;background:#888;display:grid;grid-template-columns:repeat(${Math.min(cols, shots.length)},${W + 6}px);font:600 13px sans-serif}div{position:relative;width:${W + 6}px;height:${H + 6}px}img{display:block}span{position:absolute;left:0;bottom:6px;background:#000c;color:#fff;padding:1px 6px}</style>${shots.map(([n, d, w, h]) => `<div><img style="width:${Math.round(w * scale)}px;height:${Math.round(h * scale)}px" src="data:image/png;base64,${d}"><span>${n}</span></div>`).join('')}`);
      writeFileSync(out, await q.screenshot()); await q.close(); console.log(out, `${shots.length} pictures`, errs.length ? `\nERRORS\n${errs.slice(0, 12).join('\n')}` : 'no console errors'); shots.length = 0;
    },
    end: async () => { await b.close(); },
  };
  return rig;
};
