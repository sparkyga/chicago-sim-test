// What the game holds in memory on a phone, and who holds it.   URL=… node .v2/tools/weight/mem.cjs out.json [start walk jump rooms]   SNAP=1 also reads the heap: arrays by the way to them.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const fs = require('fs'), [file, ...parts] = process.argv.slice(2), { chromium, devices } = require('playwright'), url = process.env.URL, desk = !!process.env.DESK;
const init = () => {
  const G = WebGL2RenderingContext.prototype, M = (window.MEM = { buf: new Map(), tex: new Map(), rb: new Map(), lis: new Map(), iv: new Map(), canv: [], bodies: null }), bound = new WeakMap();
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) G[k] = () => {};
  const get = G.getExtension; G.getExtension = function (n) { const e = get.call(this, n); if (e && n === 'WEBGL_multi_draw') for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL', 'multiDrawElementsInstancedWEBGL', 'multiDrawArraysInstancedWEBGL']) Object.defineProperty(e, k, { value: () => {}, configurable: true }); return e; };
  const at = () => new Error().stack.split('\n').slice(2).filter((l) => !/node_modules|three|mem\.cjs|<anonymous>:\d/.test(l)).slice(0, 2).map((l) => l.replace(/.*\/src\//, '').replace(/\?.*?:/, ':').replace(/\)$/, '')).join(' < ');
  const wrap = (k, f) => { const o = G[k]; if (o) G[k] = function (...a) { const r = o.apply(this, a); f(this, a, r); return r; }; };
  const cur = {}; wrap('bindBuffer', (g, [t, b]) => { cur[t] = b; });
  wrap('bufferData', (g, [t, d]) => { const b = cur[t]; if (b) M.buf.set(b, typeof d === 'number' ? d : d.byteLength); }); wrap('deleteBuffer', (g, [b]) => M.buf.delete(b));
  let unit = 0; const tx = {}; wrap('activeTexture', (g, [u]) => { unit = u; }); wrap('bindTexture', (g, [t, b]) => { tx[unit + '/' + t] = b; }); wrap('deleteTexture', (g, [b]) => M.tex.delete(b));
  const tex = (t) => tx[unit + '/' + (t >= 0x8515 && t <= 0x851a ? 0x8513 : t)], bpp = (f) => ({ 0x8d7c: 4, 0x8c43: 4, 0x8058: 4, 0x881a: 8, 0x8814: 16, 0x8229: 1, 0x822b: 2, 0x81a6: 4, 0x8cac: 4, 0x88f0: 4, 0x8cad: 8, 0x8c3a: 4 })[f] ?? 4;
  const set = (t, w, h, d, f, lv, mip) => { const b = tex(t); if (!b) return; const n = w * h * d * bpp(f) * (mip ? 4 / 3 : 1), e = M.tex.get(b); if (e && lv) return; M.tex.set(b, { n: t >= 0x8515 && t <= 0x851a ? n * 6 : n, w, h, d, f, s: at() }); };
  wrap('texStorage2D', (g, [t, l, f, w, h]) => set(t === 0x8513 ? 0x8513 : t, w, h, t === 0x8513 ? 6 : 1, f, 0, l > 1)); wrap('texStorage3D', (g, [t, l, f, w, h, d]) => set(t, w, h, d, f, 0, l > 1));
  wrap('texImage2D', (g, a) => { const s = a[5], src = a.length === 6 ? s : null; set(a[0], src ? src.width ?? 0 : a[3], src ? src.height ?? 0 : a[4], 1, a[2], a[1]); }); wrap('texImage3D', (g, a) => set(a[0], a[3], a[4], a[5], a[2], a[1]));
  let rb = null; wrap('bindRenderbuffer', (g, [, b]) => { rb = b; }); wrap('renderbufferStorage', (g, [, f, w, h]) => M.rb.set(rb, w * h * 4)); wrap('renderbufferStorageMultisample', (g, [, s, f, w, h]) => M.rb.set(rb, w * h * 4 * s)); wrap('deleteRenderbuffer', (g, [b]) => M.rb.delete(b));
  const ce = document.createElement; document.createElement = function (n, ...a) { const e = ce.call(this, n, ...a); if (/^canvas$/i.test(n)) M.canv.push([new WeakRef(e), at()]); return e; };
  if (window.OffscreenCanvas) { const O = OffscreenCanvas; window.OffscreenCanvas = new Proxy(O, { construct(T, a) { const e = new T(...a); M.canv.push([new WeakRef(e), at()]); return e; } }); }
  const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener, K = (e, t) => `${e === window ? 'window' : e === document ? 'document' : ''}:${t}`;
  EventTarget.prototype.addEventListener = function (t, f, o) { if (this === window || this === document) { const k = K(this, t); let s = M.lis.get(k); if (!s) M.lis.set(k, (s = new Set())); s.add(f); } return add.call(this, t, f, o); };
  EventTarget.prototype.removeEventListener = function (t, f, o) { if (this === window || this === document) M.lis.get(K(this, t))?.delete(f); return rem.call(this, t, f, o); };
  const si = window.setInterval, ci = window.clearInterval; window.setInterval = (f, ...a) => { const i = si(f, ...a); M.iv.set(i, at()); return i; }; window.clearInterval = (i) => { M.iv.delete(i); ci(i); };
};
const look = () => {
  gc(); gc(); const sum = (m, f = (v) => v) => { let s = 0; for (const v of m.values()) s += f(v); return s; }, mb = (n) => +(n / 1e6).toFixed(1), R = sim.stage.renderer.info, C = sim.world.collision, by = {}, cv = {}; let cn = 0, cb = 0;
  for (const [r, s] of MEM.canv) { const e = r.deref(); if (!e || !e.width) continue; const n = e.width * e.height * 4; cn++; cb += n; const q = (cv[s] ??= [0, 0]); q[0]++; q[1] += n; }
  for (const t of MEM.tex.values()) { const q = (by[`${t.w}x${t.h}x${t.d}/${t.f.toString(16)} ${t.s}`] ??= [0, 0]); q[0]++; q[1] += t.n; }
  const top = (o, n = 14) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1][1] - a[1][1]).slice(0, n).map(([k, [a, b]]) => [k, `${a}: ${mb(b)}`]));
  let nodes = 0; const names = {}; sim.stage.scene.traverse((o) => { nodes++; if (!o.geometry) return; let q = o, w = ''; while (q && q !== sim.stage.scene) { if (q.name) w = q.name + '/' + w; if (q.parent === sim.stage.scene) w = '#' + sim.stage.scene.children.indexOf(q) + ' ' + w; q = q.parent; } names[w] = (names[w] ?? 0) + 1; }); const cs = {}; for (const [k, v] of Object.entries(C)) cs[k] = v?.size ?? v?.length;
  return { names, heap: mb(performance.memory.usedJSHeapSize), gpuBuf: mb(sum(MEM.buf)), gpuTex: mb(sum(MEM.tex, (t) => t.n)), rb: mb(sum(MEM.rb)), canvas: mb(cb), canvases: cn, geo: R.memory.geometries, tex: R.memory.textures, prog: R.programs.length, chunks: sim.world.chunks.size, live: sim.game.sites.live?.size, nodes, dom: document.getElementsByTagName('*').length, col: JSON.stringify(cs), lis: [...MEM.lis.values()].reduce((s, v) => s + v.size, 0), iv: MEM.iv.size, texBy: top(by), canvBy: top(cv) };
};
/** Reads a snapshot: every array buffer goes to the shortest way that leads to it. */
const snap = async (p, name) => {
  const c = await p.context().newCDPSession(p), S = []; c.on('HeapProfiler.addHeapSnapshotChunk', (e) => S.push(e.chunk)); await c.send('HeapProfiler.enable'); await c.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false }); await c.detach();
  const f = `${process.env.OUT}/${name}.heapsnapshot`; fs.writeFileSync(f, ''); for (const s of S) fs.appendFileSync(f, s); return f;
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const ctx = await b.newContext(desk ? { viewport: { width: 1280, height: 720 } } : { ...devices['Pixel 7'], deviceScaleFactor: 1 }), p = await ctx.newPage(); p.setDefaultTimeout(280000);
  p.on('pageerror', (e) => console.log('page error', e.message)); await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
  await p.addInitScript((d) => { localStorage.setItem('chicago-sim.settings', JSON.stringify({ time: 'noon', weather: 'clear', season: 'summer', auto: false, life: 1, viewRadius: d ? 560 : 320, renderScale: 1, shadows: true })); localStorage.setItem('chicago-sim.save', JSON.stringify({ v: 1, tutorial: true })); }, desk);
  await p.addInitScript(init); await p.goto(url); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled);
  await p.evaluate(() => { sim.paused = true; sim.play(); sim.game.tutorial.stop?.(false); window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
    window.rest = async (n = 60) => { for (let i = 0; i < 160 && (sim.world.pending || (sim.world.beyond?.settled && !sim.world.beyond.settled()) || (sim.game.street && !sim.game.street.ready)); i++) { sim.advance(1 / 60); await wait(25); } for (let i = 0; i < n; i++) { sim.advance(1 / 30, 1 / 30); if (i % 6 === 0) { sim.draw(); await wait(4); } } };
    window.spots = [[-1296, -2287], [1190, 900], [-2230, 1065], [300, -900], [-51, -2226], [1190, 60], [-1500, -1500], [-700, -2600], [-459, -3018], [1382, -158]]; });
  const out = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {}, note = async (k) => { out[k] = await p.evaluate(look); const { texBy, canvBy, col, names, ...r } = out[k]; console.log(k, JSON.stringify(r)); fs.writeFileSync(file, JSON.stringify(out, null, 1)); if (process.env.SNAP) console.log(await snap(p, k)); };
  const home = () => p.evaluate(async () => { await sim.teleport(2067, 655, -2.95); await rest(); });
  await home(); await note('start');
  if (parts.includes('walk')) { await p.evaluate(async () => { let x = 1190, z = 900; for (let t = 0; t < 600; t += 4) { x -= 4.4; z -= 4; const P = sim.player; P.x = x; P.z = z; P.y = sim.world.groundAt?.(x, z) ?? P.y; sim.advance(0.2, 1 / 20); if (t % 12 === 0) sim.draw(); await wait(15); } await rest(20); }); await note('walked'); await home(); await note('walked, home'); }
  if (parts.includes('jump')) { await p.evaluate(async (n) => { for (let i = 0; i < n; i++) { const [x, z] = spots[i % 10]; await sim.teleport(x + (i / 10 | 0) * 40, z, i); await rest(12); } }, +(process.env.JUMPS ?? 30)); await note('jumped'); await home(); await note('jumped, home'); }
  if (parts.includes('rooms')) { const list = await p.evaluate(async () => { const S = [...(sim.game.sites.all ?? sim.game.sites.list ?? [])], seen = []; for (const s of S.filter((s) => /hall|room|shop|loft|lobby|arcade|machine|house$|ride$|conserv/.test(s.id) && !/^ext:/.test(s.id))) { if (seen.some((q) => Math.hypot(q.x - s.x, q.z - s.z) < 60)) continue; seen.push(s); if (seen.length > 13) break; } for (const s of seen) { await sim.teleport(s.x, s.z, 0); await rest(16); } return seen.map((s) => s.id); }); console.log('rooms', list.join(' ')); await note('rooms'); await home(); await note('rooms, home'); }
  await b.close();
})();
