// An hour of mixed play in the real page, in about 20 minutes: node .v2/tools/bugs/hour.cjs SEED MINUTES [ROUNDS [same]]. Eight times it goes back to the same
// corner and counts: memory, objects, sound nodes, timers, listeners. With `same` every round plays the same moves, so that caches are full after the first
// ones and only a leak goes on growing.
const { open } = require('../../../tests/browser/lib.cjs');
const seed = Number(process.argv[2] || 1), MIN = Number(process.argv[3] || 60), LEGS = Number(process.argv[4] || 8), SAME = process.argv[5] === 'same';
(async () => {
  const { b, p, errs, ctx } = await open({ w: 480, h: 270, save: { xp: 1e5, door: true, tutorial: true }, settings: { life: 2, auto: true, volume: 0.5 }, before: async (_c, p) => p.addInitScript(() => {
    // Count sound nodes that are still alive, and timers and listeners that pile up.
    const live = (window.__nodes = { all: new Set(), made: 0 });
    for (const n of ['createGain', 'createOscillator', 'createBufferSource', 'createBiquadFilter', 'createStereoPanner', 'createPanner', 'createDelay', 'createWaveShaper', 'createDynamicsCompressor', 'createConvolver']) { const f = BaseAudioContext.prototype[n]; if (f) BaseAudioContext.prototype[n] = function (...a) { const q = f.apply(this, a); live.made++; live.all.add(new WeakRef(q)); return q; }; }
    const run = (window.__run = { on: 0 }), s0 = AudioScheduledSourceNode.prototype.start; AudioScheduledSourceNode.prototype.start = function (...a) { run.on++; this.addEventListener('ended', () => run.on--, { once: true }); return s0.apply(this, a); };
    const iv = (window.__iv = new Set()), si = window.setInterval, ci = window.clearInterval; window.setInterval = (...a) => { const i = si(...a); iv.add(i); return i; }; window.clearInterval = (i) => { iv.delete(i); ci(i); };
  }) });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
  await p.mouse.click(200, 200);
  await p.evaluate((seed) => {
    let q = seed * 7919 + 1; window.reseed = () => { q = seed * 7919 + 1; }; const rnd = (window.rnd = () => (q = (q * 16807) % 2147483647) / 2147483647), pick = (l) => l[Math.floor(rnd() * l.length)], g = sim.game, P = sim.player, I = sim.input;
    window.T = 0; window.did = {}; window.odd = [];
    const go = (window.goTo = async (x, z) => { const [a, b] = sim.world.clampToPlay(x, z); await sim.teleport(a, b); });
    const step = (window.step = (s) => { for (let t = 0; t < s; t += 0.5) { sim.advance(Math.min(0.5, s - t), 1 / 30); } T += s; if (![P.x, P.y, P.z].every(Number.isFinite)) throw new Error('nan'); });
    const key = (window.key = (code, k = code.replace(/^Key|^Digit/, '').toLowerCase()) => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code, key: k, bubbles: true, cancelable: true })); });
    const KEYS = ['KeyW', 'KeyW', 'KeyW', 'KeyA', 'KeyD', 'KeyS', 'Space', 'KeyE', 'KeyE', 'ShiftLeft', 'KeyV', 'KeyT', 'KeyH', 'KeyF', 'KeyX', 'KeyC', 'Digit1', 'Digit2', 'Digit3', 'Backspace', 'Mouse0'];
    const THINGS = [['ball', -2647.2, -2839.9, 5.75], ['bags', -2499.8, -1837.2, 5.1], ['tennis', -2528.3, -1808.8, 4.93], ['fish', -2809.3, -1536.5, 3.07], ['stone', -2787.3, -1534.3, 2.58], ['swing', -1552.2, 661.8, 4.51], ['movie', -1137.91, -3316.08, 7.43], ['bat', -485, -3100.2, 5.87], ['order', -490.19, -3053.75, 5.55], ['sit', 500.4, -1123.51, 7.51], ['hotdog', 515.8, -1127.91, 7.61], ['slalom', 1292.6, -2405.6, 3.05], ['range', 1230.2, -1568.2, 3.06], ['putter', 1247.4, -1538.4, 3.37], ['hole', 1247.4, -1534, 3.39], ['carousel', 1453.6, -169.2, 7.3], ['rings', 1475.2, 269.8, 4.08], ['towel', 2148.2, 658.2, 2.2], ['chair', 2205.4, 664.8, 0.78], ['chess', 2074.2, 958.8, 4.51], ['sprint', 2189.2, 1886.7, 3.44]];
    window.turn = async () => {
      const r = rnd(), what = r < 0.3 ? 'thing' : r < 0.55 ? 'place' : r < 0.7 ? 'vehicle' : r < 0.85 ? 'menu' : r < 0.9 ? 'weather' : r < 0.95 ? 'hidden' : 'walk'; did[what] = (did[what] ?? 0) + 1;
      if (what === 'thing') { const t = pick(THINGS); await go(t[1], t[2]); g.arrive(t[1], t[2], rnd() * 6); P.y = t[3]; P.eyeY = t[3] + 1.66; P.grounded = true; step(1.4); tap('KeyE'); if (g.asking) { tap('Digit' + (1 + Math.floor(rnd() * 3))); } step(1); did[g.act?.title ?? '-'] = (did[g.act?.title ?? '-'] ?? 0) + 1; }
      else if (what === 'place') { await go(-3000 + rnd() * 5000, -3800 + rnd() * 6000); }
      else if (what === 'vehicle') { tap(pick(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'])); step(0.4); }
      else if (what === 'menu') { key(pick(['KeyM', 'KeyJ', 'KeyO', 'Escape', 'KeyM'])); await new Promise((r) => setTimeout(r, 30)); sim.draw(); await new Promise((r) => setTimeout(r, 30)); for (const b of [...document.querySelectorAll('.menu button, .tabs button')].sort(() => rnd() - 0.5).slice(0, 2)) if (!/reset|erase|new game|delete|load|import|code/i.test(b.textContent)) b.click?.(); step(0.3); window.sim.play(); }
      else if (what === 'weather') { sim.set?.({ weather: pick(['clear', 'rain', 'snow', 'storm', 'fog']), time: pick(['noon', 'night', 'sunset', 'morning']) }); }
      else if (what === 'hidden') { window.dispatchEvent(new Event('blur')); step(0.3); window.dispatchEvent(new Event('focus')); sim.play(); }
      for (let k = 0; k < 9; k++) { const a = pick(KEYS), c = pick(KEYS); I.set(a, true); if (rnd() < 0.4) I.set(c, true); step(rnd() * 2); I.set(a, false); I.set(c, false); step(0.1); }
      sim.draw(); await new Promise((r) => setTimeout(r, 0));
    };
  }, seed);
  const measure = async () => {
    await p.evaluate(async () => { const g = sim.game; if (g.act) g.leaveAct(); sim.garage.forget(); sim.input.clear(); sim.play(); await sim.teleport(-459, -3018); sim.advance(3); for (let i = 0; i < 6; i++) { sim.draw(); await new Promise((r) => setTimeout(r, 60)); } });
    for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((q) => [q.name, q.value]));
    const e = await p.evaluate(() => { let n = 0; sim.stage.scene.traverse(() => n++); const i = sim.stage.renderer.info; let alive = 0; for (const r of [...__nodes.all]) if (r.deref()) alive++; else __nodes.all.delete(r); return { objects: n, geo: i.memory.geometries, tex: i.memory.textures, prog: i.programs.length, sound: alive, made: __nodes.made, on: __run.on, iv: __iv.size, save: JSON.stringify(localStorage).length, each: sim.game.each.length, solids: sim.world.collision.count, dom: document.querySelectorAll('*').length }; });
    return { heap: +(m.JSHeapUsedSize / 1048576).toFixed(1), nodes: m.Nodes, listeners: m.JSEventListeners, ...e };
  };
  const t0 = Date.now(); console.log(0, JSON.stringify(await measure()));
  for (let l = 1; l <= LEGS; l++) {
    if (SAME) await p.evaluate(() => reseed());
    for (;;) { const T = await p.evaluate(async (to) => { const t = performance.now(); while (T < to && performance.now() - t < 4000) await turn(); return T; }, (l * MIN * 60) / LEGS); if (T >= (l * MIN * 60) / LEGS) break; }
    console.log(((l * MIN) / LEGS).toFixed(0), JSON.stringify(await measure()), `${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  console.log('did', JSON.stringify(await p.evaluate(() => did))); console.log('errors', errs.length, [...new Set(errs)].slice(0, 8).join('\n   ')); await b.close();
})().catch((e) => { console.log('FAILED', e.stack); process.exit(1); });
