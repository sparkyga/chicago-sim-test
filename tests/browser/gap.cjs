// The gap in a real browser: the bridge up, the cab over it, what it costs, and the buttons and the card on a phone, upright and sideways.
const { open, suite } = require('./lib.cjs');
const SETUP = async () => {
  const G = sim.game; await sim.teleport(-1238, 371, 1.2, 0); G.gap.known(); sim.advance(0.4, 1 / 30); const D = G.gap.drive, [x, z] = D.car.forward(0.2, -1.7); Object.assign(G.player, { x, z }); sim.advance(12, 1 / 30);
  Object.assign(window, { G, D, mine: () => sim.stage.scene.children.filter((o) => !/^ext:/.test(o.name)), // the sites around come and go by themselves
     to: (f) => { for (let i = 0; i < 4000 && !f(); i++) sim.advance(1 / 60, 1 / 60); }, seen: (q) => { const e = document.querySelector(q), r = e?.getBoundingClientRect(); return !!r && !e.hidden && r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; } });
};
(async () => {
  const t = suite('gap'), all = [];
  { const { b, p, errs } = await open({ w: 1280, h: 720, save: { tutorial: true } }); await p.evaluate(SETUP);
    let r = await p.evaluate(async () => { const l = G.prompts.current?.label, fov = sim.stage.camera.fov; window.was = { kids: mine().length, fov }; tap('KeyE'); await new Promise((f) => setTimeout(f, 20)); sim.advance(1.2, 1 / 30); return { l, on: !!D.act, tip: document.querySelector('.gaptip').textContent, map: getComputedStyle(document.querySelector('.mini')).display }; });
    t.ok(r.l === 'Get in' && r.on && /rings the bell/.test(r.tip) && r.map === 'none', `"${r.l}", and the picture belongs to the bridge: "${r.tip}"`);
    r = await p.evaluate(() => { tap('Space'); to(() => D.T > 11); sim.draw(); const n = document.querySelector('.gapfeet b').textContent, live = G.sites.live.get('ext:cortland').root; let tri = 0, calls = 0; live.traverseVisible((o) => { if (o.isMesh) { calls++; tri += (o.geometry.index ?? o.geometry.attributes.position).count / 3; } }); return { n, tri, calls, shown: seen('.gapfeet') }; });
    t.ok(+r.n > 8 && r.shown, `after eleven seconds it says ${r.n} ft`); t.ok(r.tri < 40000 && r.calls <= 12, `the open bridge has ${Math.round(r.tri)} triangles in ${r.calls} draw calls`);
    r = await p.evaluate(() => { tap('Space'); to(() => D.leap.part === 'air' && D.leap.air > 0.6); sim.draw(); const c = sim.stage.camera, v = D.car.model.root.position.clone().project(c), t0 = performance.now(); for (let i = 0; i < 120; i++) D.move(1e-5, 0, 0); return { x: v.x, y: v.y, ms: (performance.now() - t0) / 120 }; });
    t.ok(Math.abs(r.x) < 0.7 && Math.abs(r.y) < 0.8 && r.ms < 1, `the camera has the flying cab in the picture (${r.x.toFixed(2)}, ${r.y.toFixed(2)}), ${r.ms.toFixed(2)} ms a frame`);
    r = await p.evaluate(async () => { to(() => D.phase === 'over'); await new Promise((f) => setTimeout(f, 350)); const c = document.querySelector('.result'); const o = { card: c.textContent, ok: seen('.result') }; tap('KeyE'); to(() => G.span.a === 0 && G.span.gate[1] === 0); sim.draw(); return { ...o, act: !!G.act, cls: document.body.className, fov: Math.abs(sim.stage.camera.fov - was.fov), kids: mine().length - was.kids }; });
    t.ok(/Feet of air/.test(r.card) && r.ok, `the card: ${r.card}`); t.ok(!r.act && !/gapping|playing/.test(r.cls) && r.fov < 4 && r.kids <= 0, `out again, and everything is as before${r.kids > 0 ? `, but ${r.kids} things more` : ''}`); all.push(...errs); await b.close(); }
  for (const [name, w, h] of [['upright', 390, 844], ['sideways', 844, 390]]) {
    const { b, p, errs } = await open({ device: { viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, save: { tutorial: true } }); await p.evaluate(SETUP);
    const r = await p.evaluate(async () => { await G.gap.board(); sim.advance(1, 1 / 30); const keys = () => D.act.keys.map((k) => k.label).join(', '), a = keys(); D.press(0); to(() => D.T > 9); const b = seen('.gapfeet') && seen('.gaptip'), k = keys(); D.press(0); to(() => D.phase === 'over'); await new Promise((f) => setTimeout(f, 350)); return { a, k, b, card: seen('.result'), end: D.outcome.end, last: keys() }; });
    t.ok(/Ring/.test(r.a) && /Go/.test(r.k) && /Again/.test(r.last) && r.b && r.card && /clean|rough/.test(r.end), `${name}: ${r.a}; ${r.k}; ${r.last}. With the button alone it lands, ${r.end}`); all.push(...errs); await b.close(); }
  t.end(all);
})();
