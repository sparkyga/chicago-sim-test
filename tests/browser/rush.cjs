// The night shift behind the counter in a real browser: what stands where in the picture, fingers and keys with the real clock, what it costs, how it sounds.
const { open, suite } = require('./lib.cjs');
const SETUP = async () => {
  const W = await import('/src/landmarks/wieners.ts'), P = await import('/src/landmarks/wieners/rush/place.ts'), R = W.night.on, G = sim.game; R.patient = true;
  let q = 7; R.rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const [X, , Z] = P.HUT.world(1.4, 0, -9); await sim.teleport(X, Z, P.HUT.yaw(-1, 0)); for (let i = 0; i < 600 && !R.scene; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 3)); }
  Object.assign(window, { R, G, PL: P, done: new Set(), of: null });
  /** One picture, with somebody who presses where it was ordered. */
  window.step = (dt = 1 / 60) => { const c = R.shift, T = R.T + dt; let hit = false; if (c !== of) { of = c; done.clear(); } if (c && !c.over) for (const b of [c.now, c.then]) if (b?.job) for (let i = 0; i < 7; i++) { const w = b.at + i * b.beat, k = `${b.at}:${i}`; if (w <= T && w > T - 0.2 && !done.has(k)) { done.add(k); if (b.job.order.line[i] === 'x') hit = true; } } if (hit) { sim.input.set('Space', true); R.button.fake = 0; } sim.advance(dt, dt); if (hit) sim.input.set('Space', false); };
  window.until = (f, most = 6000) => { for (let i = 0; i < most && !f(); i++) step(); };
  /** Go to beat `u` of the dog on the counter, exactly. */
  window.beat = (n, u) => { until(() => [R.shift.now, R.shift.then].some((b) => b?.n === n)); const b = [R.shift.now, R.shift.then].find((q) => q?.n === n), t = b.at + u * b.beat; while (R.T < t - 1e-9) step(Math.min(1 / 60, t - R.T)); return b; };
  /** Where something is on the screen, in points. */
  window.px = (o) => { const c = sim.stage.camera; c.updateMatrixWorld(); o.updateWorldMatrix(true, false); const v = o.position.clone().setFromMatrixPosition(o.matrixWorld).project(c); return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]; };
};
(async () => {
  const t = suite('rush'), all = [];
  {
    const { b, p, errs } = await open({ w: 1280, h: 720, settings: { time: 'night', weather: 'snow', season: 'winter', viewRadius: 320 }, save: { tutorial: true, counts: { 'rounds:rush': 3 } } }), run = (f, a) => p.evaluate(f, a);
    await run(SETUP);
    let r = await run(() => { sim.advance(0.3); const label = G.prompts.current?.label; const before = { children: sim.stage.scene.children.length, fov: sim.stage.camera.fov }; tap('KeyE'); sim.advance(0.4); sim.draw(); const vis = (q) => { const e = document.querySelector(q); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; }; Object.assign(window, { before }); return { label, on: R.on, says: document.querySelector('.rocalls').innerText.replace(/\s+/g, ' '), map: vis('.mini'), sign: vis('.corner.tl') }; });
    t.ok(r.label === 'Put on the paper hat' && r.on && /Wash your hands/.test(r.says) && !r.map && !r.sign, `the hat on the shelf begins it, and the picture belongs to the counter: "${r.says}"`);
    r = await run(() => { let worst = 0; const x = []; for (let i = 0; i < 7; i++) { beat(1, i); G.view(0, false); const d = px(R.scene.served.find((s) => s.bar?.n === 1).dog.group), c = px(R.scene.kitchen.tubs[i].fill); const lean = d[0] - c[0]; x.push(+lean.toFixed(1)); } const m = x[3]; for (let i = 1; i < 7; i++) worst = Math.max(worst, Math.abs(x[i] - x[i - 1] - (x[6] - x[0]) / 6)); return { x, worst, m }; });
    t.ok(r.worst < 2 && Math.abs(r.m) < 12, `on every beat the dog lies in front of its tub: ${r.x.join(', ')} points beside it, which is the slant of the picture, and never more than ${r.worst.toFixed(1)} from an even one`);
    r = await run(() => { beat(2, 3.5); sim.draw(); const own = { t: 0, c: 0 }, seen = new Set(), add = (o) => o.traverseVisible((m) => { if (!(m.isMesh || m.isPoints) || seen.has(m)) return; seen.add(m); own.c++; const g = m.geometry, k = g.index ? g.index.count : g.attributes.position.count; own.t += m.isPoints ? 0 : (Math.min(k, g.drawRange.count) / 3) * (g.isInstancedBufferGeometry ? g.instanceCount : m.isInstancedMesh ? m.count : 1); }); add(R.scene.root); add(R.scene.crowd.people.root); const t0 = performance.now(); for (let i = 0; i < 300; i++) { R.scene.update(1 / 60, R.T, R.bars); R.scene.crowd.update(1 / 60, R.T); } return { ...own, ms: (performance.now() - t0) / 300 }; });
    t.ok(r.t < 60000 && r.c <= 75 && r.ms < 1, `${Math.round(r.t).toLocaleString('en-US')} triangles more with the whole line there, ${r.c} draw calls, ${r.ms.toFixed(2)} ms a picture`);
    r = await run(async () => { const n = R.shift.served; sim.menu.open('help'); sim.advance(1); const T = R.T; sim.advance(1); const still = R.T === T; sim.menu.close(); sim.input.active = true; sim.advance(0.1); const says = document.querySelector('.rocalls').innerText.replace(/\s+/g, ' '); until(() => R.shift.served >= n + 2); return { still, says, back: R.shift.back }; });
    t.ok(r.still && /Wait/.test(r.says) && !r.back, `the menu stops everything, Ro says "${r.says}", and it goes on without a loss`);
    r = await run(() => { tap('KeyE'); sim.advance(0.3); sim.draw(); return { on: R.on, act: !!G.act, cls: document.body.className, fov: Math.abs(sim.stage.camera.fov - before.fov), n: sim.stage.scene.children.length - before.children, ui: ['.rocalls', '.rushtip', '.rushkey'].every((q) => document.querySelector(q).hidden), hatch: G.sites.live.get('wieners').root.getObjectByName('hatch').position.y }; });
    t.ok(!r.on && !r.act && !/rush|playing/.test(r.cls) && r.fov < 1 && r.n <= 0 && r.ui && r.hatch === 0, 'E leaves, and screen, lens and window are as before');
    // The real loop with real key events: exactly on the beat, and always 60 ms late. Nothing is drawn, or this computer would be too slow.
    r = await run(async () => {
      const off = []; const hear = R.hear.bind(R); R.hear = (e) => { if (e.what === 'put') off.push(e.off); hear(e); }; const draw = sim.stage.render; sim.stage.render = () => {}; R.ear = new R.ear.constructor(); R.begin(); sim.paused = false; const set = new Set(), t0 = performance.now(), key = (k) => dispatchEvent(new KeyboardEvent(k, { code: 'Space', key: ' ' }));
      await new Promise((ok) => { const f = (t) => { const s = R.shift; if (off.length >= 12 || performance.now() - t0 > 45000 || !s) return ok(); for (const q of [s.now, s.then]) if (q?.job) for (let i = 0; i < 7; i++) { const w = q.at + i * q.beat, k = `${q.at}:${i}`; if (q.job.order.line[i] === 'x' && w - R.T < 0.3 && w > R.T - 0.05 && !set.has(k)) { set.add(k); setTimeout(() => { key('keydown'); setTimeout(() => key('keyup'), 40); }, Math.max(0, (w - R.T) * 1000 - (performance.now() - t) + 90)); } } requestAnimationFrame(f); }; requestAnimationFrame(f); });
      sim.paused = true; sim.stage.render = draw; const mid = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }; const n = off.length, back = R.shift?.back; tap('KeyE'); return { n, back, first: mid(off.slice(0, 7)), then: mid(off.slice(8)) };
    });
    t.ok(r.n >= 9 && !r.back && r.first > 0.1 && Math.abs(r.then) < 0.08, `real keys, 60 ms late every time: ${r.n} counted, first ${r.first?.toFixed(2)} of the window off, ${r.then?.toFixed(2)} once the judge knows the machine`);
    all.push(...errs); await b.close();
  }
  for (const [name, w, h] of [['upright', 390, 844], ['sideways', 844, 390]]) {
    const { b, p, errs } = await open({ settings: { time: 'night', weather: 'clear', season: 'winter', viewRadius: 320, shadows: false }, save: { tutorial: true }, device: { viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } }), run = (f, a) => p.evaluate(f, a);
    await run(SETUP);
    const r = await run(async () => {
      sim.input.touch = true; sim.input.onTouch(true); R.begin(); sim.advance(0.5); const tip = document.querySelector('.rushtip').innerText; beat(0, 2.5);
      const b = R.shift.now, C = sim.stage.renderer.domElement; const w = b.at + 3 * b.beat; while (R.T < w - 1e-9) sim.advance(Math.min(1 / 60, w - R.T), 1 / 60); const had = b.put[3];
      C.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', pointerId: 5, clientX: 40, clientY: innerHeight * 0.6, bubbles: true })); sim.advance(1 / 60); const tapped = had === null && b.put[3] !== null; dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', pointerId: 5 }));
      for (let i = 0; i < 7; i++) done.add(`${b.at}:${i}`); beat(1, 5); G.view(0, false); sim.draw();
      const box = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; });
      const keys = box('.pads button'), out = []; for (let i = 0; i < 7; i++) { beat(2, i); G.view(0, false); const [x, y] = px(R.scene.served.find((s) => s.bar?.n === 2).dog.group); for (const k of keys) if (x > k.x0 - 26 && x < k.x1 + 26 && y > k.y0 - 6 && y < k.y1 + 6) out.push(`${i} under ${k.t}`); if (x < 40 || x > innerWidth - 40 || y > innerHeight - 20) out.push(`${i} at ${x.toFixed(0)}, ${y.toFixed(0)}`); }
      const says = box('.rocalls')[0]; return { tip, tapped, keys: keys.map((k) => k.t).join(), out, stick: getComputedStyle(document.querySelector('.stick')).display, says: says && says.x0 >= 0 && says.x1 <= innerWidth && says.y1 < innerHeight * 0.2 };
    });
    t.ok(/^Tap when/.test(r.tip) && r.tapped && r.keys === 'Drop it,Leave' && r.stick === 'none', `a phone ${name}: "${r.tip}" A tap anywhere counts, buttons ${r.keys}`);
    t.ok(!r.out.length && r.says, `a phone ${name}: no dog under a button or outside the picture, and the call fits ${r.out.join('; ')}`);
    all.push(...errs); await b.close();
  }
  t.end(all);
})();
