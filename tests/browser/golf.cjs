// Mini golf in the browser: to the hut and the first tee on foot, the look at a hole, the card with its nine boxes, a whole round, a menu in the middle, away in the middle, what it costs to draw.
// The rules, all 21 holes, made-up players and random keys are in tests/sim: golf, art, deck.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ save: { xp: 0 } }), t = suite('golf'), run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]), say = (r) => JSON.stringify(r).slice(0, 600);
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    [window.putt, window.course, window.greens, window.golfer] = await Promise.all(['putt', 'course', 'greens', 'golfer'].map(at));
    Object.assign(window, { P: sim.player, S: sim.store.data, G: sim.game, peek: () => sim.game.act?.peek?.() ?? null, label: () => sim.game.prompts.current?.label ?? '', tick: (n = 5) => new Promise((r) => setTimeout(r, n)) });
    /** Walk straight at a spot until close or until a prompt shows. Gives what is left in metres. */
    window.walk = (x, z, near = 0.4, stop = null) => { for (let i = 0; i < 500; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    /** Try strokes in the head and take the best one, as somebody who knows the hole. */
    window.think = () => {
      const q = peek(), h = course.HOLES[q.hole - 1], { to } = course.ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), rate = h.id === 3 ? 0.72 + Math.min(1, Math.hypot(...sim.stage.conditions.wind) / 14) * 0.65 : 1, now = greens.course.clock[h.id];
      let best = null;
      for (let f = 4; f <= 81; f += 7) for (let i = 0; i < 9; i++) { const s = f / 81, dir = d0 + (i / 4 - 1) * 0.16, c = { ...putt.ball(q.x, q.z), y: q.y }; putt.hit(c, dir, s); putt.play(h, c, now + (f / 60 + golfer.Golfer.fall(s)) * rate); const v = c.state === 'in' ? s * 0.1 : c.state === 'lost' ? 9 : 1 + course.ahead(h, c.x, c.z).left; if (!best || v < best[0]) best = [v, dir, f]; }
      return { yaw: h.a - best[1] - Math.PI / 2, frames: best[2] };
    };
    window.till = (f, most = 25) => { let c = 0; while (c < most && !f()) { sim.advance(1 / 30, 1 / 60); c += 1 / 30; } return f(); };
    window.stroke = (yaw, frames) => { P.yaw = yaw; sim.input.set('Space', true); sim.advance((frames - 0.5) / 60, 1 / 60); sim.input.set('Space', false); sim.advance(0.4, 1 / 60); till(() => { const q = peek(); return !q || q.phase === 'card' || (q.phase === 'aim' && q.state === 'rest'); }); };
    /** The hole that is on, to its card. */
    window.finish = () => { for (let n = 0; n < 8 && peek() && peek().phase !== 'card'; n++) { if (peek().phase === 'look') tap('Space'); till(() => peek()?.phase === 'aim', 3); const k = think(); stroke(k.yaw, k.frames); } return peek()?.phase === 'card'; };
    window.seen = (s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getBoundingClientRect().width > 0; };
    window.paper = () => { const c = document.querySelector('.result'), box = c.getBoundingClientRect(); return { title: c.querySelector('small').textContent, big: c.querySelector('strong').firstChild.textContent, boxes: [...c.querySelectorAll('.boxes b')].map((e) => e.textContent), fits: box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, text: c.textContent }; };
    /** Open a menu and close it again, with time for the browser to hand the mouse back and forth. */
    window.glance = async (tab) => { sim.menu.open(tab); await tick(120); sim.advance(0.3); sim.menu.close(); await tick(120); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.inHand = () => !!G.avatar.root.getObjectByName('lawn-putter');
    window.left = () => [G.act && 'a game', inHand() && 'the putter', seen('.result') && 'the card', document.body.classList.contains('playing') && 'an empty screen', sim.stage.zoom !== 0 && 'zoom', ...sim.stage.scene.children.filter((o) => /^lawn-(dots|line|ball)$/.test(o.name) && o.visible).map((o) => o.name)].filter(Boolean).join(', ');
    /** Triangles and meshes of a site. */
    window.cost = (id) => { let tri = 0, calls = 0; G.sites.live.get(id).root.traverse((o) => { if (o.isMesh) { calls++; tri += ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } }); return [tri, calls]; };
  });

  // From the footpath to the counter, a putter, and the first tee.
  await go(1243.6, -1523, 0);
  let r = await run(() => { sim.advance(0.5); walk(1245.6, -1530.5); const d = walk(1246.2, -1537.2, 0.3, /putter/); const a = label(); tap('KeyE'); sim.advance(0.1); return { d, a, s: said(), hand: inHand() }; });
  t.ok(r.a === 'Take a putter' && /par 24/.test(r.s) && r.hand, `walks in from the path to the hut: "${r.a}", "${r.s}"`);
  r = await run(() => { walk(1246.6, -1534.2, 0.25, /hole 1/); const a = label(); tap('KeyE'); const k = peek(), _ = sim.advance(0.5), title = seen('.arrive') ? document.querySelector('.arrive').textContent : ''; const c = sim.stage.camera.position.clone(); tap('Space'); sim.advance(0.2); const e = sim.stage.camera.position; return { a, look: k?.phase, name: title.includes(course.HOLES[0].name) && /Hole 1, par/.test(title), title, then: peek()?.phase, moved: Math.hypot(c.x - e.x, c.y - e.y, c.z - e.z) }; });
  t.ok(r.a === 'Play hole 1' && r.look === 'look' && r.name && r.then === 'aim' && r.moved > 1.5, `"${r.a}" begins with a look at the hole, "${r.title}"; Space skips it${r.name && r.moved > 1.5 ? '' : say(r)}`);

  // The card after a hole, on to the next tee with Space, on foot with E.
  r = await run(() => {
    const out = { ends: finish() }; out.one = paper(); tap('Space'); out.deaf = peek().phase === 'card'; sim.advance(0.7); tap('Space'); out.next = [peek()?.hole, peek()?.phase]; out.gone = !seen('.result');
    finish(); out.two = paper(); sim.advance(0.7); tap('KeyE'); sim.advance(0.3); out.hand = inHand(); out.act = !G.act;
    const h = course.HOLES[2], [x, z] = course.toWorld(h, -0.75, 0), [x1, z1] = course.toWorld(h, -2.4, 0.2); walk(x1, z1, 0.5, /hole 3$/); walk(x, z, 0.3, /hole 3$/); out.three = label(); tap('KeyE'); out.ends &&= finish(); out.last = paper(); return out;
  });
  const course0 = await run(() => course.HOLES[0].name);
  t.ok(r.ends && r.one.boxes.length === 9 && r.one.boxes[0] === r.one.big && !r.one.boxes[1] && r.one.title === course0 && r.one.fits, `the card after the first hole has nine boxes: "${r.one.text}"${r.one.title === course0 ? '' : say(r.one)}`);
  t.ok(r.deaf && r.next.join() === '2,look' && r.gone, 'it is deaf for a moment, then Space goes to the next tee');
  t.ok(r.act && r.hand && r.three === 'Play hole 3' && r.last.boxes.filter(Boolean).length === 3, `E walks: with the putter in the hand to "${r.three}", three boxes are filled`);

  // The last of nine: the other holes count as played.
  r = await run(() => {
    const out = {}; let guard = 0;
    while (guard++ < 9 && peek()) { sim.advance(0.7); tap('Space'); sim.advance(0.1); if (!finish()) break; if (S.counts['rounds:minigolf']) break; }
    const c = paper(); out.card = c; out.sum = c.boxes.reduce((a, v) => a + Number(v), 0); out.best = S.best.minigolf; out.rounds = S.counts['rounds:minigolf']; out.holes = guard;
    sim.advance(0.7); tap('KeyE'); sim.advance(0.3); out.left = left(); return out;
  });
  t.ok(r.rounds === 1 && r.best === r.sum && Number(r.card.big) === r.sum && r.card.boxes.every(Boolean) && r.card.fits && !r.left, `the ninth ends the round, the total is kept: "${r.card.text}"${r.left ? `, but ${r.left} stays` : ''}`);

  // Stop in the middle, go on later, and a map in the middle of a swing.
  r = await run(() => { const [x, z] = course.toWorld(course.HOLES[0], -0.75, 0); walk(1246.4, -1534.4, 0.3, /hole 1/); walk(x, z, 0.3, /hole 1/); tap('KeyE'); if (peek()?.phase === 'look') tap('Space'); sim.advance(0.1); sim.input.set('Space', true); sim.advance(0.5); sim.input.set('Space', false); sim.advance(0.6); const rolling = peek()?.state; said(); tap('KeyE'); sim.advance(0.1); const s = said(), over = !G.act, x0 = P.x, z0 = P.z; hold(['KeyS'], 0.6); const moved = Math.hypot(P.x - x0, P.z - z0); walk(x, z, 0.3, /hole 1/); const again = label(); tap('KeyE'); const back = peek()?.strokes; tap('KeyE'); return { rolling, s, over, moved, again, back }; });
  t.ok(r.rolling === 'roll' && r.over && /waits with 1 stroke/.test(r.s) && r.moved > 1 && r.again === 'Go on with hole 1' && r.back === 1, `E ends a hole while the ball rolls ("${r.s}"), later "${r.again}" with ${r.back} stroke${r.over ? '' : say(r)}`);
  r = await run(async () => { const h = course.HOLES[1], [x, z] = course.toWorld(h, -0.75, 0), [x1, z1] = course.toWorld(h, -2.4, 0.2); walk(x1, z1, 0.5, /hole 2/); walk(x, z, 0.3, /hole 2/); tap('KeyE'); if (peek()?.phase === 'look') tap('Space'); sim.advance(0.1); const q0 = peek()?.strokes; sim.input.set('Space', true); sim.advance(0.4); const on = await glance('map'), a = peek(); sim.input.set('Space', false); sim.advance(0.1); sim.input.set('Space', true); sim.advance(0.3); sim.input.set('Space', false); sim.advance(0.4); return { q0, n: a?.strokes, phase: a?.phase, on, then: peek()?.strokes }; });
  t.ok(r.on && r.q0 === 0 && r.n === 0 && r.phase === 'aim' && r.then === 1, `opening the map in the middle of a swing is not a stroke, the next swing is (${r.n}, ${r.then})${r.on ? '' : say(r)}`);
  await run(() => { sim.input.set('Space', true); sim.advance(0.5); sim.input.set('Space', false); sim.advance(0.5); G.goTo(1793, 214, { yaw: 0 }); });
  r = await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await tick(10); } while (!G.settled && performance.now() - t0 < 20000); sim.advance(1); return { left: left(), d: Math.hypot(P.x - 1793, P.z - 214) }; });
  t.ok(!r.left && r.d < 60, `teleporting away from a rolling ball leaves nothing behind${r.left ? `, but ${r.left}` : ''}`);

  // Floors, and what it costs to draw.
  await go(1278, -1546, 0);
  r = await run(() => {
    sim.advance(0.5); const c = greens.course;
    const lanes = course.HOLES.map((h) => { const [x, z] = course.toWorld(h, h.cup[0], h.cup[1]); P.place(x, z); P.y = c.base[h.id] + 1.2; P.vy = 0; P.grounded = false; sim.advance(1); return Math.abs(P.y - c.base[h.id] - (h.h(h.cup[0], h.cup[1], 0) ?? 0)); });
    return { lanes: Math.max(...lanes), mini: cost('minigolf'), range: cost('range') };
  });
  t.ok(r.lanes < 0.03, `the felt carries (${(r.lanes * 100).toFixed(1)} cm off at worst)`);
  // Besides the two sites: the keeper, the line on the felt, the ball close up and the club.
  t.ok([r.mini, r.range].every(([tri, calls]) => tri < 30000 && calls + 4 <= 12), `course and range: ${Math.round(r.mini[0])} and ${Math.round(r.range[0])} triangles in ${r.mini[1]} and ${r.range[1]} meshes`);
  r = await run(() => { delete S.best.minigolf; S.known = S.known.filter((k) => !/golfcap/.test(k)); said(); G.games.result('minigolf', 27); const no = said(); G.games.result('minigolf', 24); const yes = said(); G.games.result('minigolf', 23); const again = said(); S.look.hat = 'golfcap'; G.avatar.dress(S.look); sim.menu.open('look'); const row = [...document.querySelectorAll('.opts button')].find((e) => /Golf cap/.test(e.textContent)); const on = !!row && !row.disabled; sim.menu.close(); return { no, yes, again, on }; });
  t.ok(!/Golf cap/.test(r.no) && /New in Look: Golf cap/.test(r.yes) && !/Golf cap/.test(r.again) && r.on, 'the golf cap comes with nine holes in 24, is announced once and can be worn');

  t.end(errs);
  await b.close();
})();
