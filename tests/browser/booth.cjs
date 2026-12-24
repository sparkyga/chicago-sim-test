// The photo booth with real pictures: four of them on the paper, him only in the last, the group with a gap and without, and what it costs. And the other one, drawn once and lit like everybody.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 1000, h: 640, settings: { time: 'night', weather: 'clear', season: 'summer' }, save: { tutorial: true, xp: 0 } }), t = suite('booth');
  await p.evaluate(async () => {
    window.B = (await import('/src/landmarks/booth.ts')).booths.at(-1); window.D = (await import('/src/landmarks/double.ts')).doubles.at(-1); sim.store.data.camera.foot = 'first';
    /** Mean and spread of one picture on the paper. */
    window.look = (i) => { const c = B.paper.getContext('2d'), d = c.getImageData(60, 60 + i * 369, 400, 260).data; let s = 0, q = 0, n = 0; for (let k = 0; k < d.length; k += 16) { s += d[k]; q += d[k] ** 2; n++; } return [s / n, Math.sqrt(q / n - (s / n) ** 2)]; };
    window.differ = (a, b) => { let s = 0; for (let k = 0; k < a.length; k += 16) s += Math.abs(a[k] - b[k]); return s / (a.length / 16); };
    await sim.teleport(-2268.6, 1913.4, 1.57, -0.1); sim.advance(0.5);
  });
  const run = () => p.evaluate(async () => { const t = []; tap('KeyE'); sim.advance(1.4); for (let i = 0; i < 4; i++) { sim.advance(0.3); tap('Space'); sim.advance(i < 3 ? 0.9 : 1.4); } for (let i = 0; i < 900 && B.phase !== 'strip'; i++) { const a = performance.now(); sim.game.frame(1 / 30); t.push(performance.now() - a); sim.input.endFrame(); } sim.advance(5); sim.draw(); return { phase: B.phase, four: [0, 1, 2, 3].map(look), him: B.strip.him, worst: Math.max(...t), n: t.length }; });
  const a = await run(); t.ok(a.phase === 'strip' && a.four.every(([m, s]) => m > 40 && m < 200 && s > 20), `four pictures with light and shadow: ${a.four.map(([m, s]) => `${m.toFixed(0)}±${s.toFixed(0)}`).join(', ')}`); t.ok(a.him === 'oh', 'and he is in the last one');
  t.ok(a.worst < 400, `developed in ${a.n} pictures of the game, the slowest took ${a.worst.toFixed(0)} ms on this machine`);
  t.ok(await p.evaluate(() => { const r = document.querySelector('.pbooth .paper canvas').getBoundingClientRect(), y = r.top + r.height * (15 + 3 * 369 + 180) / 1503; return y > innerHeight * 0.25 && y < innerHeight * 0.7 && r.left >= 0 && r.right <= innerWidth; }), 'the fourth picture stands in the middle of the screen');
  await p.evaluate(() => { tap('KeyE'); sim.advance(0.3); for (let i = 0; i < 1500 && B.dark.busy; i++) B.dark.run(40); window.wall = () => { const e = B.wall.map.image, c = e.getContext('2d'); return c.getImageData(200, 1000, 840, 300).data.slice(); }; window.w0 = wall(); });
  const g = await p.evaluate(() => { sim.store.data.counts['booth:at'] = 7; B.known(); for (let i = 0; i < 3000 && B.dark.busy; i++) B.dark.run(40); return [differ(w0, wall()), B.gap?.top]; }); t.ok(g[0] > 2 && g[1], `in the group somebody stands in the gap now (${g[0].toFixed(1)})`);
  const d = await p.evaluate(async () => { await sim.teleport(-541, -3530, 0, 0); sim.advance(1.5); sim.draw(); let n = 0, tri = 0; D.him.root.traverse((o) => { if (o.isMesh && o.visible) { n++; tri += (o.geometry.index?.count ?? 0) / 3; } }); const m = D.him.root.children.find((o) => o.isMesh).material; return { there: D.there, mode: D.mode, n, tri, solid: m.opacity }; });
  t.ok(d.there === 1 && d.mode === 'same' && d.solid === 1 && d.n <= 2 && d.tri < 8000, `the other one: ${d.n} meshes, ${d.tri} triangles`);
  await p.evaluate(async () => { await sim.teleport(-459, -3018, 0, 0); sim.advance(0.6); sim.draw(); }); t.ok(await p.evaluate(() => !D.him.root.visible && D.there === 0), 'and nobody anywhere else');
  await b.close(); t.end(errs.filter((e) => !/willReadFrequently/.test(e))); // this suite reads the paper again and again, the game does not
})();
