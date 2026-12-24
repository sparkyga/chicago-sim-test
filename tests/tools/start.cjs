// How long the start takes on a production build, as if by a graphics chip that makes four programs at a time, KHR milliseconds each, and lets whoever needs an unfinished one wait.
// Nothing is painted: this is about loading and waiting, not about drawing. Whatever serves the build has to pack it as a real host does.
//   URL=http://localhost:4183/ [KHR=400] [RUNS=3] node tests/tools/start.cjs
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright'), T = Number(process.env.KHR ?? 400);
(async () => {
  for (let run = 0; run < Number(process.env.RUNS ?? 1); run++) {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await b.newContext({ viewport: { width: 640, height: 360 } }), p = await ctx.newPage(); let bytes = 0;
    p.setDefaultTimeout(100000); p.on('pageerror', (e) => console.log('page error', e.message)); p.on('response', (r) => { bytes += Number(r.headers()['content-length'] ?? 0); });
    await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
    await p.addInitScript((T) => {
      const G = WebGL2RenderingContext.prototype, { getExtension, linkProgram, getProgramParameter, getProgramInfoLog } = G, lanes = [0, 0, 0, 0], done = new WeakMap(); window.wait = { links: 0, held: 0, long: 0 };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) wait.long += e.duration; }).observe({ type: 'longtask', buffered: true });
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) G[k] = () => {};
      G.getExtension = function (n) { if (n === 'KHR_parallel_shader_compile') return { COMPLETION_STATUS_KHR: 0x91b1 }; const e = getExtension.call(this, n); if (e && n === 'WEBGL_multi_draw') for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL', 'multiDrawElementsInstancedWEBGL', 'multiDrawArraysInstancedWEBGL']) e[k] = () => {}; return e; };
      G.linkProgram = function (q) { wait.links++; const k = lanes.indexOf(Math.min(...lanes)); done.set(q, lanes[k] = Math.max(lanes[k], performance.now()) + T); linkProgram.call(this, q); };
      const hold = (q) => { const t = performance.now(), e = done.get(q) ?? 0; if (e > t) { while (performance.now() < e); wait.held += e - t; } };
      G.getProgramParameter = function (q, n) { if (n === 0x91b1) return performance.now() > (done.get(q) ?? 0); hold(q); return getProgramParameter.call(this, q, n); };
      G.getProgramInfoLog = function (q) { hold(q); return getProgramInfoLog.call(this, q); };
    }, T);
    const t0 = Date.now(); await p.goto(process.env.URL); await p.waitForFunction(() => document.querySelector('.go') && !document.querySelector('.go').disabled, null, { polling: 20 });
    const ms = Date.now() - t0, w = await p.evaluate(() => wait); console.log(`start button after ${(ms / 1000).toFixed(1)} s and ${(bytes / 1e6).toFixed(1)} MB; ${w.links} programs, the page stood still for them ${(w.held / 1000).toFixed(1)} s; all long tasks ${(w.long / 1000).toFixed(1)} s`); await b.close();
  }
})();
