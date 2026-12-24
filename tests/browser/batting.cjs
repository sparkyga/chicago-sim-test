// What there is to do in the ballpark, with keys, as it is drawn: batting practice, a derby with full seats, the card at the end, the boards, the crowd, the scoreboard from inside.
// The flight of the ball, the odds and the rules are in tests/sim/batting.sim.mjs, atbat.sim.mjs and derby.sim.mjs.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, save: { tutorial: true } }), t = suite('batting');
  const run = (f, a) => p.evaluate(f, a);
  await run(async () => {
    const at = '/src/landmarks/wrigley/', [plan, sw, loft, out, crowd] = await Promise.all([import(at + 'plan.ts'), import('/src/landmarks/baseball/swing.ts'), import(at + 'game/loft.ts'), import(at + 'outfield.ts'), import(at + 'game/crowd.ts')]);
    Object.assign(window, { plan, sw, loft, out, crowd, P: sim.player, S: (k, s, y) => [...plan.at(k, s), y] });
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
    /** Wait for the next pitch and swing `late` seconds after the right moment, with the bat where a home run needs it. Gives the round when that ball is done. */
    window.swing = (late, dy = 0.03) => {
      const B = G.batting, Q = B.plate; let n = 0;
      while (!(Q.pitch && !Q.gone && !Q.asked) && n++ < 900) sim.advance(1 / 60);
      const q = Q.pitch, T = q.time - sw.SWING + 0.03 + late; Q.free = true; Q.want.x = Q.mark.x = q.r; Q.want.y = Q.mark.y = q.y - dy / (1 - Q.assist);
      while (Q.t < T - 1e-5) { const d = Math.min(1 / 60, T - Q.t); sim.advance(d, d); }
      B.button.fake = 0; sim.input.set('Space', true); sim.advance(1e-4, 1e-4); sim.input.set('Space', false);
      return B.round;
    };
    window.done = () => { let n = 0; while (!['ready', 'over'].includes(G.batting.peek().phase) && n++ < 1500) sim.advance(1 / 60); return G.batting.round; };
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
  r = await run(() => { tap('KeyE'); sim.advance(1.2); const s = said(); sim.draw(); const seen = (q) => [...document.querySelectorAll(q)].some((e) => e.offsetParent !== null); return { act: sim.game.act?.title, ride: document.querySelector('.ride').textContent, bat: !!sim.game.avatar.root.children.find((o) => o.name === 'bat'), said: s, over: ['.mini', '.xp', '.hintline'].filter(seen) }; });
  t.ok(r.act === 'Batting practice' && /Pitch 1 of 10/.test(r.ride) && /Swing/.test(r.ride) && /Leave/.test(r.ride) && r.bat && /ring closes/.test(r.said) && !r.over.length, `at bat: ${r.ride} "${r.said}"; map, XP and hints make room ${r.over}`);
  await run(() => { while (G.batting.peek().phase !== 'pitch') sim.advance(1 / 60); sim.advance(0.3); sim.draw(); });
  let c = await run(() => cost());
  t.ok(c.all < 220000 && c.calls <= 60, `with the player at bat ${c.seen} triangles in ${c.calls} draw calls (${c.mine} in ${c.own} are the game), ${c.all} in all`);
  r = await run(() => {
    const words = () => [...document.querySelectorAll('.hud > div')].filter((e) => e.offsetParent !== null && !e.children.length && Number(e.style.opacity || 1) > 0.3 && /^\d+ ft$|^Caught|^Off the ivy|^Home run$|^Flush|early|late|^On time/.test(e.textContent)).map((e) => e.textContent), seen = new Set();
    for (const l of [0, 0.02, -0.05]) { swing(l); for (let i = 0; i < 260 && G.batting.peek().phase !== 'ready'; i++) { sim.advance(1 / 20); if (i % 3 === 0) for (const w of words()) seen.add(w); } done(); }
    sim.draw(); const q = G.batting.round; return { marks: q.marks, hits: q.t.hits, homers: q.t.homers, ride: document.querySelector('.ridenote').textContent, words: [...seen] };
  });
  t.ok(r.marks.length === 3 && r.homers > 0 && /longest \d+ ft/.test(r.ride) && r.words.length > 2 && r.words.includes('Home run'), `three swings: ${r.marks.join(', ')}; "${r.ride}", ${r.words.join(', ')}`);
  // Through the batter's eyes: arms and a bat, no head, and the word about the swing in the lower half, clear of the panel.
  r = await run(() => {
    tap('KeyV'); sim.advance(0.3); sim.draw(); const B = G.batting, f = B.peek().first, y = sim.stage.camera.position.y - P.y, head = sim.game.avatar.hidden !== 'own'; swing(0.05, 0.02); sim.advance(0.14); sim.draw();
    const e = [...document.querySelectorAll('.hud > div')].find((q) => q.offsetParent !== null && /late|early|time|Flush/.test(q.textContent) && !q.children.length), a = e?.getBoundingClientRect(), b = document.querySelector('.ride').getBoundingClientRect(); const o = { f, y, head, text: e?.textContent, clear: a && (a.bottom < b.top || a.right < b.left), at: a && a.top / innerHeight };
    done(); tap('KeyV'); sim.advance(0.3); sim.draw(); return { ...o, foot: sim.store.data.camera.foot };
  });
  t.ok(r.f && r.y > 1.2 && r.y < 1.8 && !r.head && r.text && r.clear && r.at > 0.5, `V looks through the batter's eyes (${r.y.toFixed(2)} m up); "${r.text}" stands clear of the panel${r.f && !r.head && r.clear && r.at > 0.5 ? '' : JSON.stringify(r)}`);
  // The card at the end: number, medal, a dot for every ball, and what one can do next.
  r = await run(() => {
    const B = G.batting; for (let i = 0; i < 12 && B.peek().phase !== 'over'; i++) { swing(i % 2 ? 0.17 : 0); done(); }
    sim.advance(1); sim.draw(); const e = document.querySelector('.result'), k = e.querySelector('canvas'), d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data, col = new Set(); for (let i = 0; i < d.length; i += 16) col.add((d[i] >> 5) * 64 + (d[i + 1] >> 5) * 8 + (d[i + 2] >> 5));
    const b = e.getBoundingClientRect(); return { on: !e.hidden && e.offsetParent !== null, text: e.textContent, big: e.querySelector('strong').textContent, best: sim.store.data.best.homer, medal: !!e.querySelector('.medal'), colors: col.size, inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, acts: sim.game.act.keys.map((q) => q.label), out: getComputedStyle(document.querySelector('.ride')).visibility };
  });
  t.ok(r.on && r.big === `${r.best}ft` && r.medal && r.colors > 5 && r.inside && r.acts.join() === 'Again,Derby,Nine,Leave', `the card: ${r.text}; then ${r.acts.join(', ')}${r.inside && r.colors > 5 && r.medal ? '' : JSON.stringify(r)}`);
  // A derby with full seats, and what that costs.
  r = await run(() => { tap('Digit2'); sim.advance(4); let n = 0; while (!G.batting.plate.pitch && n++ < 500) sim.advance(1 / 60); swing(0); sim.advance(1.2); sim.draw(); return { mode: G.batting.round?.mode, stands: G.stands.count, ride: document.querySelector('.ride').textContent, ...cost() }; });
  t.ok(r.mode === 'derby' && r.stands >= 600 && r.all < 220000 + 1800 * 28 && r.calls <= 60, `a derby in front of ${r.stands} people: ${r.seen} triangles in ${r.calls} draw calls, ${r.all} in all`);
  r = await run(() => { tap('KeyE'); sim.advance(0.3); sim.draw(); const seen = (q) => [...document.querySelectorAll(q)].some((e) => e.offsetParent !== null); return { act: sim.game.act, zoom: sim.stage.zoom, ride: document.querySelector('.ride').hidden, left: sim.stage.scene.children.filter((q) => ['batting', 'plate'].includes(q.name) && q.visible).length, bat: sim.game.avatar.root.children.some((o) => o.name === 'bat'), words: [...document.querySelectorAll('.hud > div')].some((e) => e.offsetParent !== null && /^\d+ ft$|\blate$|early$/.test(e.textContent)), mini: seen('.mini') }; });
  t.ok(!r.act && Math.abs(r.zoom) < 1 && r.ride && !r.left && !r.bat && !r.words && r.mini, `E puts bat, ball, words, camera and map back ${JSON.stringify(r)}`);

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
