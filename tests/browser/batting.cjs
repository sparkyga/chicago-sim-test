// What there is to do in the ballpark, with keys, as it is drawn: batting practice, the boards, the crowd, the scoreboard from inside.
// The flight of the ball, the odds and the rules are in tests/sim/batting.sim.mjs.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, save: { tutorial: true } }), t = suite('batting');
  const run = (f, a) => p.evaluate(f, a);
  await run(async () => {
    const at = '/src/landmarks/wrigley/', [plan, stance, loft, out, crowd] = await Promise.all([import(at + 'plan.ts'), import(at + 'game/stance.ts'), import(at + 'game/loft.ts'), import(at + 'outfield.ts'), import(at + 'game/crowd.ts')]);
    Object.assign(window, { plan, stance, loft, out, crowd, P: sim.player, S: (k, s, y) => [...plan.at(k, s), y] });
    /** Walk through points: look at the next one, hold W. Gives 'ok' or where it went wrong. */
    window.trip = (pts) => {
      const done = (s) => { sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false); return s; };
      sim.input.set('KeyW', true);
      for (const [i, [x, z]] of pts.entries()) for (let best = 1e9, still = 0; ;) {
        const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
        if (d < 0.5) break;
        if (d < best - 0.03) { best = d; still = 0; } else if ((still += 1 / 30) > 1.6) return done(`stuck before point ${i} at ${P.x.toFixed(1)} ${P.y.toFixed(2)} ${P.z.toFixed(1)}`);
        P.yaw = Math.atan2(-dx, -dz); sim.input.set('ShiftLeft', d > 6); sim.advance(1 / 30, 1 / 30);
      }
      return done('ok');
    };
    /** Wait for the next pitch and swing `late` seconds after the right moment. Gives the score when it is over. */
    window.swing = (late) => {
      let n = 0; const B = G.batting;
      while (B.peek().phase !== 'pitch' && n++ < 500) sim.advance(1 / 60);
      const q = B.peek(), k = q.n; n = 0;
      while (B.peek().t < q.pitch.time - stance.SWING + 0.02 + late - 1 / 240 && n++ < 400) sim.advance(1 / 120, 1 / 120);
      sim.input.set('Space', true); sim.advance(1 / 120, 1 / 120); sim.input.set('Space', false); n = 0;
      while (B.peek().n === k && n++ < 1500) sim.advance(1 / 60);
      return B.peek().score;
    };
    /** What is being drawn: meshes of the park and of what happens in it. */
    window.cost = () => {
      const r = { park: 0, all: 0, seen: 0, calls: 0, own: 0, mine: 0 }, on = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      const add = (root, mine) => root.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, k = Math.min(g.index ? g.index.count : g.getAttribute('position').count, g.drawRange.count), n = g.isInstancedBufferGeometry ? g.instanceCount : 1, f = ((g.index ? g.index.count : g.getAttribute('position').count) / 3) * n; r.all += f; if (on(o)) { r.seen += (k / 3) * n; r.calls++; if (mine) { r.own++; r.mine += (k / 3) * n; } } });
      for (const [id, s] of sim.game.sites.live) if (id.startsWith('wrigley') && s.root) add(s.root, id === 'wrigley:loft' || id === 'wrigley:flag');
      for (const c of sim.stage.scene.children) if (c.name === 'ballgame' || c.name === 'batting') add(c, true);
      return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v)]));
    };
  });

  // From the main gate to the plate, as anyone would walk.
  await run(async () => { const g = plan.GATES.main; await sim.teleport(g.x, g.z, g.yaw); for (let i = 0; i < 80 && !sim.game.sites.ready(P.x, P.z); i++) sim.advance(1 / 30, 1 / 30); sim.advance(0.5); window.G = sim.stage.scene.children.find((c) => c.name === 'ballgame').userData; });
  let r = await run(() => trip([S(26.35, 31.5), S(26.35, 20), S(26.5, 5), S(26.5, -9.6), S(34.5, -9.6), S(34.5, plan.wallAt(34.5) + 1), S(34.5, plan.wallAt(34.5) - 1.5), plan.fromHome(-1.2, 1.5)]));
  await run(() => sim.advance(0.3));
  const label = await run(() => document.querySelector('.prompt span')?.textContent);
  t.ok(r === 'ok' && label === 'Step up to the plate', `from the main gate to the plate (${r}), where it says "${label}"`);
  t.ok(await run(() => G.crowd.fans.length > 10 && G.crowd.fans.length <= crowd.MOST), `${await run(() => G.crowd.fans.length)} people in the seats`);

  // Batting.
  r = await run(() => { tap('KeyE'); sim.advance(1.2); const s = said(); sim.draw(); return { act: sim.game.act?.title, ride: document.querySelector('.ride').textContent, bat: !!sim.game.avatar.root.children.find((o) => o.name === 'bat'), said: s }; });
  t.ok(r.act === 'Batting practice' && /Pitch 1 of 10/.test(r.ride) && /Swing/.test(r.ride) && /Leave/.test(r.ride) && r.bat && /ring closes/.test(r.said), `at bat: ${r.ride} "${r.said}"`);
  await run(() => { while (G.batting.peek().phase !== 'pitch') sim.advance(1 / 60); sim.advance(0.3); sim.draw(); });
  const c = await run(() => cost());
  t.ok(c.all < 220000 && c.calls <= 60, `with the player at bat ${c.seen} triangles in ${c.calls} draw calls (${c.mine} in ${c.own} are the game), ${c.all} in all`);
  r = await run(() => { const s = [0, 0.02, -0.03].map((l) => swing(l)); sim.draw(); return { s: s.at(-1), ride: document.querySelector('.ridenote').textContent, words: [...document.querySelectorAll('.hud > div')].filter((e) => /^\d+ ft$|^Caught|^Off the ivy|^Foul$|\bearly$|\blate$|on it$/.test(e.textContent)).map((e) => e.textContent) }; });
  t.ok(r.s.marks.length === 3 && r.s.hits + r.s.homers > 0 && /longest \d+ ft/.test(r.ride) && r.words.length > 1, `three swings: ${r.s.marks.join(', ')}; "${r.ride}", ${r.words.join(', ')}`);
  r = await run(() => { tap('KeyV'); sim.advance(0.3); sim.draw(); const f = G.batting.peek().first, y = sim.stage.camera.position.y - P.y; tap('KeyV'); sim.advance(0.3); sim.draw(); return { f, y, foot: sim.store.data.camera.foot }; });
  t.ok(r.f && r.y > 1.3 && r.y < 1.8, `V looks through the batter's eyes (${r.y.toFixed(2)} m up)`);
  // Through the batter's eyes the word about the swing stands in the middle, not at a plate out of sight.
  r = await run(() => { tap('KeyV'); sim.advance(0.2); let n = 0; while (G.batting.peek().phase !== 'pitch' && n++ < 900) sim.advance(1 / 60); const q = G.batting.peek().pitch; while (G.batting.peek().t < q.time - stance.SWING + 0.05) sim.advance(1 / 120, 1 / 120); sim.input.set('Space', true); sim.advance(1 / 120, 1 / 120); sim.input.set('Space', false); sim.advance(0.5); sim.draw(); const e = [...document.querySelectorAll('.hud > div')].find((k) => !k.hidden && /early$|late$|on it$/.test(k.textContent) && k.getBoundingClientRect().width < 300 && !k.classList.length), b = e?.getBoundingClientRect(); tap('KeyV'); return b && { text: e.textContent, x: (b.x + b.width / 2) / innerWidth, y: (b.y + b.height / 2) / innerHeight }; });
  t.ok(r && Math.abs(r.x - 0.5) < 0.05 && r.y > 0.25 && r.y < 0.5, `in first person "${r?.text}" stands at ${(100 * r?.x).toFixed(0)}/${(100 * r?.y).toFixed(0)}% of the screen`);
  r = await run(() => { const before = sim.stage.zoom; tap('KeyE'); sim.advance(0.3); sim.draw(); return { before, act: sim.game.act, zoom: sim.stage.zoom, ride: document.querySelector('.ride').hidden, left: sim.stage.scene.children.find((q) => q.name === 'batting').visible, bat: sim.game.avatar.root.children.some((o) => o.name === 'bat'), words: [...document.querySelectorAll('.hud > div')].filter((e) => / ft$|\bearly$|\blate$/.test(e.textContent) && !e.hidden).length }; });
  t.ok(r.before < -5 && !r.act && Math.abs(r.zoom) < 1 && r.ride && !r.left && !r.bat && !r.words, `E puts bat, ball, words and camera back ${JSON.stringify(r)}`);

  // Boards and flag follow the news.
  r = await run(async () => {
    const faces = await import('/src/landmarks/wrigley/faces.ts'), flag = () => sim.game.sites.live.get('wrigley:flag')?.root?.children.length ?? 0, none = flag(), wait = () => { for (let i = 0; i < 90; i++) sim.advance(1 / 30, 1 / 30); };
    sim.live.data.cubs = { text: 'Cubs beat Cardinals 5–3, Sep 27', flag: 'W' }; wait(); const w = flag(), line = faces.NEWS.line;
    sim.live.data.cubs = { text: 'Cubs vs Brewers in 98 days', flag: 'L' }; wait(); const l = flag();
    sim.live.data.cubs = null; wait(); return { none, w, l, off: flag(), line, last: faces.NEWS.line };
  });
  t.ok(r.none === 0 && r.w === 1 && r.l === 2 && r.off === 0 && r.line === 'CUBS BEAT CARDINALS 5–3, SEP 27' && r.last === '', `W, L and no flag; the boards say "${r.line}"`);

  // Three in the morning, and rain.
  r = await run(() => {
    let k = sim.stage.conditions; const at = (time, o = {}) => { k = { ...k, rain: 0, snow: 0, ...o, time: new Date(time) }; }, was = Object.getOwnPropertyDescriptor(sim.stage, 'conditions');
    Object.defineProperty(sim.stage, 'conditions', { configurable: true, get: () => k, set: () => {} });
    at('2026-06-21T20:00:00Z'); const day = G.crowd.size; at('2026-06-21T20:00:00Z', { rain: 0.6 }); const rain = G.crowd.size; at('2026-06-21T20:00:00Z', { snow: 0.6 }); const snow = G.crowd.size; at('2026-06-22T08:00:00Z'); const night = G.crowd.size;
    Object.defineProperty(sim.stage, 'conditions', was); return { day, rain, snow, night };
  });
  t.ok(r.day > 20 && r.day <= 40 && r.rain < r.day / 2 && r.snow < r.day / 2 && r.night === 0, `people in the seats: ${r.day} by day, ${r.rain} in rain, ${r.snow} in snow, ${r.night} at 3 in the morning`);

  // Up into the scoreboard and what it costs in there.
  await run(async () => { await sim.teleport(...out.boardAt(3.7, -2.3), 0); P.y = plan.DECK_Y; sim.advance(0.6); });
  r = await run(() => { const l = document.querySelector('.prompt span')?.textContent; tap('KeyE'); sim.advance(6); sim.draw(); const o = { l, y: P.y - loft.LOFT.floor, act: sim.game.act }; Object.assign(o, cost()); return o; });
  t.ok(r.l === 'Climb into the scoreboard' && Math.abs(r.y) < 0.1 && !r.act && r.all < 220000 && r.calls <= 60, `up the ladder into the scoreboard: ${r.seen} triangles in ${r.calls} draw calls, ${r.all} in all`);
  r = await run(() => { const start = [P.x, P.z]; let far = 0, out_ = false; for (let i = 0; i < 8; i++) { P.x = start[0]; P.z = start[1]; P.yaw = (i * Math.PI) / 4; hold(['KeyW', 'ShiftLeft', 'Space'], 1.6); far = Math.max(far, Math.hypot(P.x - start[0], P.z - start[1])); if (Math.abs(P.y - loft.LOFT.floor) > 1) out_ = true; } return { far, out_ }; });
  t.ok(!r.out_ && r.far > 2 && r.far < 8, `its walls hold (${r.far.toFixed(1)} m of room)`);

  // Away: nobody and nothing stays.
  r = await run(async () => { await sim.teleport(400, 600, 0); sim.advance(2, 1 / 30); return { people: sim.stage.scene.children.find((q) => q.name === 'ballgame').visible, fans: G.crowd.fans.length, loft: sim.game.sites.live.has('wrigley:loft') }; });
  t.ok(!r.people && !r.fans && !r.loft, 'everybody goes home when the player leaves');
  t.end(errs);
  await b.close();
})();
