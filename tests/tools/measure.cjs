// What the game costs, to compare two versions: every view with its triangles, draw calls and milliseconds, then loading. One to three minutes a part; at night and in snow every third view.
//   URL=http://localhost:5173/ node tests/tools/measure.cjs out.json [noon night snow phone few load hitch]      one or more parts, results are added to out.json
//   node tests/tools/measure.cjs --table before.json after.json [third.json]                                   the same as a table
// `load`: downloads and seconds until one can walk, the same after ten minutes on foot, how long blocks take to build, and how long until a new place stands.
// `few`: six of the views, for a quick look at the milliseconds.   `hitch`: half a minute (SECS=30) on foot, on a bicycle and in the air, in real time, with the longest frames.
// Nothing is painted: the time of a frame is what the game, three.js and the browser do before the graphics card has its turn. Triangles and calls are counted all the same.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const fs = require('fs'), args = process.argv.slice(2);
// x, z, way one looks. Streets, parks, water, stations, landmarks, each from where a player comes.
const VIEWS = [['Beach, start', 2067, 655, -2.95], ['Wrigley plaza', -530, -3085, -1.2], ['Wrigley, inside', -477, -3104, 0.6], ['Clark and Addison', -459, -3018, 0.3], ['Belmont and Clark', -51, -2226, 0.9], ['Belmont station', -30, -2200, 1.57], ['Milwaukee and Damen', -2230, 1065, 0.6], ['Bloomingdale trail', -2100, 660, 1.6], ['Old Town, Wells', 1190, 900, 0], ['Armitage', 330, 260, 1.57], ['Zoo, main walk', 1300, -480, 0], ['Zoo, farm', 1190, 60, 0.4], ['South Pond', 1230, 270, 2.6], ['Reeds of South Pond', 1240, 330, 0.3], ['Conservatory', 1100, -560, 0], ['North Pond', 960, -900, 0.3], ['Harbor, Diversey', 1330, -1250, -0.6], ['Belmont Harbor', 1080, -2300, -0.8], ['Lakefront trail', 1750, -200, 0.2], ['North Avenue', 1500, 1000, 1.57], ['Oak Street beach', 2230, 1880, 3.14], ['Goose Island', -500, 1500, 0.8], ['River, Webster', -1300, 0, 0.5], ['Side street, west', -1500, -1500, 0], ['Side street, Lake View', -700, -2600, 1.57], ['Side street, Lincoln Park', 300, -900, 0], ['Alley', -905, -2580, 0], ['Lincoln Square way', -2400, -2300, 0.8], ['Lathrop', -1750, -900, 0.6], ['North edge', 200, -4300, 0.2]];
const PHONE = [0, 3, 8, 12, 24], FEW = [3, 6, 10, 13, 16, 24], SECS = Number(process.env.SECS ?? 30), COND = { noon: { time: 'noon', weather: 'clear', season: 'summer' }, night: { time: 'night', weather: 'clear', season: 'summer' }, snow: { time: 'noon', weather: 'snow', season: 'winter' }, few: { time: 'noon', weather: 'clear', season: 'summer' }, phone: { time: 'noon', weather: 'clear', season: 'summer', viewRadius: 320, renderScale: 0.8 } };
if (args[0] === '--table') {
  const F = args.slice(1).map((f) => JSON.parse(fs.readFileSync(f))), out = [];
  const pct = (a, b) => (a ? `${b >= a ? '+' : ''}${Math.round((b / a - 1) * 100)} %` : '');
  for (const part of Object.keys(COND)) if (F.every((f) => f[part])) {
    out.push(`\n**${part}**\n`, `| view | ${F.map((_, i) => `k triangles ${i + 1} | calls ${i + 1} | ms ${i + 1}`).join(' | ')} | triangles, last to first | calls |`, `|---|${'---|'.repeat(F.length * 3 + 2)}`);
    const row = (n, R) => out.push(`| ${n} | ${R.map((r) => `${Math.round(r.tris)} | ${Math.round(r.calls)} | ${r.ms.toFixed(1)}`).join(' | ')} | ${pct(R[0].tris, R.at(-1).tris)} | ${pct(R[0].calls, R.at(-1).calls)} |`);
    F[0][part].rows.forEach((r, i) => row(r.n, F.map((f) => f[part].rows[i])));
    row('mean', F.map((f) => { const R = f[part].rows, m = (k) => R.reduce((s, r) => s + r[k], 0) / R.length; return { tris: m('tris'), calls: m('calls'), ms: m('ms') }; }));
    out.push('', `Memory at the end: ${F.map((f) => `${f[part].geometries} geometries, ${f[part].textures} textures, ${f[part].programs} programs, heap ${f[part].heap} MB`).join('; ')}`);
  }
  for (const part of ['load', 'hitch']) if (F.some((f) => f[part])) { out.push(`\n**${part}**\n`, `| | ${F.map((_, i) => i + 1).join(' | ')} |`, `|---|${'---|'.repeat(F.length)}`); for (const k of Object.keys(F.find((f) => f[part])[part])) out.push(`| ${k} | ${F.map((f) => f[part]?.[k] ?? '').join(' | ')} |`); }
  console.log(out.join('\n')); process.exit(0);
}
const { chromium } = require('playwright');
(async () => {
  const file = args.shift(), parts = args.length ? args : ['noon', 'night', 'snow', 'phone', 'load', 'hitch'], res = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {}, url = process.env.URL || 'http://localhost:5173/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const began = Date.now(), start = async (set, phone) => {
    const { devices } = require('playwright'), ctx = await b.newContext(phone ? { ...devices['Pixel 7'], deviceScaleFactor: 1 } : { viewport: { width: 640, height: 360 } }), p = await ctx.newPage(), got = { n: 0, bytes: 0 }; p.setDefaultTimeout(120000);
    p.on('pageerror', (e) => console.log('page error', e.message)); p.on('response', async (r) => { try { const u = new URL(r.url()); if (/^http/.test(u.protocol) && /^\/data\//.test(u.pathname)) { const n = (await r.body()).length; got.n++; got.bytes += n; } } catch { /* gone */ } });
    await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
    await p.addInitScript((s) => { localStorage.setItem('chicago-sim.settings', JSON.stringify({ viewRadius: 560, shadows: true, renderScale: 1, auto: false, life: 1, ...s })); localStorage.setItem('chicago-sim.save', JSON.stringify({ v: 1, tutorial: true })); }, set);
    await p.addInitScript(() => { const G = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) G[k] = () => {}; const get = G.getExtension; G.getExtension = function (n) { const e = get.call(this, n); if (e && n === 'WEBGL_multi_draw') for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL', 'multiDrawElementsInstancedWEBGL', 'multiDrawArraysInstancedWEBGL']) e[k] = () => {}; return e; }; });
    const t0 = Date.now(); await p.goto(url); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled); const ready = (Date.now() - t0) / 1000;
    await p.evaluate(() => { sim.paused = true; sim.play(); sim.game.tutorial.stop(false); }); return { ctx, p, got, ready };
  };
  for (const part of parts) {
    if (COND[part]) {
      const { ctx, p } = await start(COND[part], part === 'phone');
      res[part] = await p.evaluate(async (views) => {
        const R = sim.stage.renderer, info = R.info, rows = [], wait = (ms) => new Promise((r) => setTimeout(r, ms)), mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
        for (const [n, x, z, yaw] of views) {
          await sim.teleport(x, z, yaw); for (let i = 0; i < 60 && (sim.world.pending || (sim.game.street && !sim.game.street.ready)); i++) { sim.advance(1 / 60); await wait(50); }
          sim.advance(1, 1 / 30); for (let i = 0; i < 45; i++) { sim.advance(1 / 60); sim.draw(); if (i % 15 === 0) await wait(8); } // signs are painted and ways looked up a little at a time after a jump
          info.autoReset = false; const C = [], T = [], M = [];
          for (let i = 0; i < 15; i++) { const t = performance.now(); sim.advance(1 / 60); info.reset(); sim.draw(); M.push(performance.now() - t); C.push(info.render.calls); T.push(info.render.triangles / 1000); }
          info.autoReset = true; rows.push({ n, calls: mid(C), tris: +mid(T).toFixed(1), ms: +mid(M).toFixed(1) });
        }
        gc(); return { rows, geometries: info.memory.geometries, textures: info.memory.textures, programs: info.programs.length, heap: Math.round(performance.memory.usedJSHeapSize / 1e6) };
      }, part === 'phone' ? PHONE.map((i) => VIEWS[i]) : part === 'noon' ? VIEWS : part === 'few' ? FEW.map((i) => VIEWS[i]) : VIEWS.filter((_, i) => i % 3 === 0));
      await ctx.close();
    } else if (part === 'load') {
      const { ctx, p, got, ready } = await start(COND.noon), first = { ...got };
      const r = await p.evaluate(async () => {
        const post = Worker.prototype.postMessage, sent = new Map(), took = [], wait = (ms) => new Promise((r) => setTimeout(r, ms)), jumps = [];
        for (let i = 0; i < 200 && sim.world.pending; i++) { sim.advance(1 / 60); await wait(20); }
        const s0 = { ...sim.world.stats }, all = sim.world.pool.all; Worker.prototype.postMessage = function (m, ...q) { if (m.type === 'near') sent.set(m.id, performance.now()); return post.call(this, m, ...q); };
        for (const w of all) { const f = w.onmessage; w.onmessage = (e) => { const t = sent.get(e.data.id); if (t) { took.push(performance.now() - t); sent.delete(e.data.id); } f(e); }; }
        for (const [x, z] of [[-1296, -2287], [1190, 900], [-2230, 1065], [300, -900], [-51, -2226], [1190, 60], [-1500, -1500], [-700, -2600]]) {
          const t = performance.now(); sim.player.x = x; sim.player.z = z; let near = 0;
          for (let i = 0; i < 6000; i++) { sim.world.update(x, z); if (!near && sim.world.isReady(x, z, 60)) near = performance.now() - t; if (near && sim.world.isReady(x, z, 400)) break; await wait(4); }
          jumps.push([near, performance.now() - t]); await wait(300);
        }
        took.sort((a, b) => a - b); const mid = (k) => jumps.map((j) => j[k]).sort((a, b) => a - b);
        return { 'work for a block, mean, ms': Math.round((sim.world.stats.buildMs - s0.buildMs) / (sim.world.stats.built - s0.built)), 'from asking to having it, middle, ms': Math.round(took[took.length >> 1]), 'the same, worst, ms': Math.round(took.at(-1)), 'new place stands within 60 m, middle, s': +(mid(0)[4] / 1000).toFixed(2), 'worst, s': +(mid(0).at(-1) / 1000).toFixed(2), 'new place stands within 400 m, middle, s': +(mid(1)[4] / 1000).toFixed(2), 'worst of those, s': +(mid(1).at(-1) / 1000).toFixed(2) };
      });
      const s2 = await start(COND.noon), b0 = s2.got.bytes, walk = await s2.p.evaluate(async () => { // ten minutes at a walk, along a line through the city
        const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let x = 1190, z = 900; for (let t = 0; t < 600; t += 5) { x -= 5.5; z -= 5; sim.player.x = x; sim.player.z = z; sim.world.update(x, z); await wait(30); for (let i = 0; i < 100 && sim.world.pending; i++) { sim.world.update(x, z); await wait(10); } } return [x, z]; }); void walk;
      res.load = { 'seconds until one can walk': +Math.min(ready, s2.ready).toFixed(1), 'map data until then, MB': +(first.bytes / 1e6).toFixed(2), 'map data after ten minutes on foot, MB': +((s2.got.bytes) / 1e6).toFixed(2), ...r }; void b0;
      await ctx.close(); await s2.ctx.close();
    } else if (part === 'hitch') {
      const { ctx, p } = await start(COND.noon); res.hitch = {};
      for (const [how, v, secs] of [['on foot', 1.6, SECS], ['on a bicycle', 7, SECS], ['in the air', 45, SECS]]) {
        const r = await p.evaluate(async ([v, secs, up]) => {
          const wait = (ms) => new Promise((r) => setTimeout(r, ms)); await sim.teleport(1190, 900, 0); for (let i = 0; i < 100 && sim.world.pending; i++) { sim.advance(1 / 60); await wait(20); }
          const F = [], g = sim.game, P = sim.player, t0 = performance.now(); let was = t0, x = P.x, z = P.z;
          while (performance.now() - t0 < secs * 1000) { const now = performance.now(), dt = Math.min(0.1, (now - was) / 1000); was = now; x -= v * dt * 0.6; z -= v * dt * 0.8; P.x = x; P.z = z; if (up) P.y = 60; const a = performance.now(); sim.advance(1 / 60); sim.draw(); F.push(performance.now() - a); await wait(0); }
          void g; const S = [...F].sort((a, b) => a - b); return { mid: S[S.length >> 1], long: F.filter((f) => f > 3 * S[S.length >> 1]).length, worst: S.at(-1), n: F.length };
        }, [v, secs, how === 'in the air']);
        res.hitch[`${how}: middle frame, ms`] = +r.mid.toFixed(1); res.hitch[`${how}: frames over three times that`] = `${r.long} of ${r.n}`; res.hitch[`${how}: longest, ms`] = Math.round(r.worst);
      }
      await ctx.close();
    }
    fs.writeFileSync(file, JSON.stringify(res, null, 1)); console.log(part, 'done after', Math.round((Date.now() - began) / 1000), 's');
  }
  await b.close();
})();
