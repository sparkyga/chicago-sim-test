// The driving range in the browser: five long drives from the lower deck, the stairs, ten balls at the flags from the upper tier, the nets, a menu in the middle of a swing, the ball picker, away in the middle, the card.
// The swing itself, wind, made-up players, slow and fast screens and random keys are in tests/sim: swing.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ save: { xp: 0, best: { drive: 201 } } }), t = suite('range'), run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]), say = (r) => JSON.stringify(r).slice(0, 600);
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    [window.range, window.drive] = await Promise.all(['range', 'drive'].map(at));
    Object.assign(window, { P: sim.player, S: sim.store.data, G: sim.game, peek: () => sim.game.act?.peek?.() ?? null, label: () => sim.game.prompts.current?.label ?? '', tick: (n = 5) => new Promise((r) => setTimeout(r, n)) });
    window.walk = (x, z, near = 0.4, stop = null) => { for (let i = 0; i < 500; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    window.till = (f, most = 12) => { let c = 0; while (c < most && !f()) { sim.advance(1 / 30, 1 / 60); c += 1 / 30; } return f(); };
    /** Swing back for a share of a full one, let go, and tap when the ring closes; `late` in seconds, null for no tap. */
    window.swing = (share = 1, late = 0) => { sim.input.set('Space', true); sim.advance(Math.round(drive.holdFor(share) * 60) / 60, 1 / 60); sim.input.set('Space', false); sim.advance(1 / 60, 1 / 60); if (late === null) return; sim.advance(Math.round((0.34 + late) * 60 - 1) / 60, 1 / 60); sim.input.set('Space', true); sim.advance(1 / 60, 1 / 60); sim.input.set('Space', false); };
    window.seen = (s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getBoundingClientRect().width > 0; };
    window.paper = () => { const c = document.querySelector('.result'), box = c.getBoundingClientRect(); return { big: c.querySelector('strong').firstChild.textContent, boxes: [...c.querySelectorAll('.boxes b')].map((e) => Number(e.textContent)), fits: box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, text: c.textContent }; };
    window.glance = async (tab) => { sim.menu.open(tab); await tick(120); sim.advance(0.3); sim.menu.close(); await tick(120); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.left = () => [G.act && 'a game', G.avatar.root.getObjectByName('lawn-club') && 'a club', seen('.result') && 'the card', document.body.classList.contains('playing') && 'an empty screen', sim.stage.zoom !== 0 && 'zoom', ...sim.stage.scene.children.filter((o) => /^(lawn-(dots|swing|yards|golfball|line|ball)|trail)$/.test(o.name) && o.visible).map((o) => o.name)].filter(Boolean).join(', ');
  });

  // Five balls as far as they go.
  await go(1235, -1553, 0);
  let r = await run(() => {
    sim.advance(0.4); walk(1231, -1564, 0.4); walk(1231.2, -1566.2, 0.2, /drive/); const a = label(); if (!a) return { a: `nothing at ${P.x.toFixed(1)}, ${P.y.toFixed(2)}, ${P.z.toFixed(1)}` }; tap('KeyE'); sim.advance(0.5);
    const got = [], x0 = P.x, z0 = P.z, note = document.querySelector('.ridenote').textContent; let feet = 0;
    for (const [share, late] of [[1, 0], [1, -0.06], [1, 0.06], [0.6, 0], [1, 0.02]]) { till(() => peek().phase === 'aim'); swing(share, late); sim.advance(0.1); feet = Math.max(feet, Math.hypot(P.x - x0, P.z - z0)); till(() => peek().phase === 'told'); got.push(peek().yards); till(() => peek().phase !== 'told', 3); }
    const card = paper(); tap('Space'); const deaf = peek()?.phase === 'card'; sim.advance(0.7); tap('Space'); const again = peek()?.left; tap('KeyE'); sim.advance(0.4);
    return { a, note, got, feet, card, deaf, again, best: S.best.drive, rounds: S.counts['rounds:drive'], left: left() };
  });
  if (!r.got) { t.ok(false, `cannot get to a bay: ${r.a}`); t.end(errs); await b.close(); return; }
  t.ok(r.a === 'Long drive, five balls' && r.got[0] > 225 && r.got[0] < 242 && r.got[1] < r.got[0] && r.got[2] < r.got[0] && r.got[3] < r.got[0] * 0.75, `"${r.a}": clean ${r.got[0]} yards, a little early ${r.got[1]}, a little late ${r.got[2]}, with six tenths ${r.got[3]}`);
  t.ok(r.best === Math.max(...r.got) && r.rounds === 1 && r.card.big === String(r.best) && r.card.fits && r.deaf && r.again === 5 && !r.left && r.feet < 0.02, `the card has the longest one, is deaf for a moment, Space begins again and E leaves nothing behind: "${r.card.text}"${r.left || !r.deaf ? say(r) : ''}`);

  // Up the stairs, over the rail, along the nets, and home through the bays.
  r = await run(() => { walk(1239.4, -1552.5, 0.4); walk(1239.33, -1554.4, 0.3); walk(1238.46, -1562.9, 0.3); const up = P.y; walk(1238, -1566.6, 0.3, /flags/); const a = label(); P.yaw = 0; hold(['KeyW', 'ShiftLeft'], 1.5); return { up, a, held: P.y }; });
  t.ok(r.up > 6.7 && r.a === 'Ten balls at the flags' && r.held > 6.7, `the mapped steps lead to the upper tier at ${r.up.toFixed(2)} m, which has a rail and a game of its own: "${r.a}"`);
  r = await run(() => {
    walk(1238, -1566.4, 0.5, /flags/); tap('KeyE'); const waits = [], pins = new Set(); sim.advance(0.4); const note = document.querySelector('.ridenote').textContent;
    for (let n = 0; n < 10 && peek(); n++) { till(() => peek().phase === 'aim'); const q = peek(); pins.add(Math.round(q.yards)); swing(Math.min(1.05, q.yards / q.full)); sim.advance(0.05); let c = 0; while (c < 12 && /fly|told/.test(peek()?.phase)) { sim.advance(1 / 30, 1 / 60); c += 1 / 30; } waits.push(c); }
    const q = peek(), card = paper(); sim.advance(0.7); tap('KeyE'); sim.advance(0.4); return { note, waits, pins: pins.size, points: q?.points, card, best: S.best.pins, rounds: S.counts['rounds:pins'], left: left() };
  });
  t.ok(r.pins === 5 && r.points > 25 && r.card.boxes.length === 10 && r.card.boxes.reduce((x, y) => x + y, 0) === r.points && r.card.big === String(r.points) && r.card.fits && r.best === r.points && r.rounds === 1 && !r.left, `ten balls at five flags, ${r.points} of 100 without reading the wind: "${r.card.text}"${r.left ? `, but ${r.left} stays` : ''}`);
  t.ok(Math.max(...r.waits) < 6.1, `${Math.min(...r.waits).toFixed(1)} to ${Math.max(...r.waits).toFixed(1)} seconds from hit to next ball`);
  r = await run(() => {
    const W = sim.world, out = [], ring = range.RANGE.net, inside = (x, z) => ring.reduce((on, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !on : on; }, false); let through = 0;
    for (const [x, z, yaw] of [[1175, -1650, 1.57], [1290, -1700, -1.2], [1220, -1785, 0], [1200, -1595, 1.3]]) { P.place(x, z, yaw); const x0 = P.x, z0 = P.z; hold(['KeyW', 'ShiftLeft'], 4); if (!inside(x0, z0) || !inside(P.x, P.z)) through++; out.push(Math.hypot(P.x - x0, P.z - z0).toFixed(0)); }
    P.place(1232, -1590, Math.PI); hold(['KeyW'], 9); return { through, out, home: [P.x, P.y, P.z], floor: W.surface(P.x, P.z).y };
  });
  t.ok(!r.through, `the nets hold (stopped after ${r.out.join(', ')} m)`);
  t.ok(r.home[2] > -1562, 'whoever landed on the grass walks out through the bays');

  // A look at the map with the club in the air.
  r = await run(async () => { walk(1231, -1564, 0.4); walk(1231.2, -1566.2, 0.2, /drive/); tap('KeyE'); sim.advance(0.3); sim.input.set('Space', true); sim.advance(0.8); const on = await glance('map'), a = peek()?.left; sim.input.set('Space', false); sim.advance(0.2); const b = peek(); swing(); sim.advance(0.5); const c = peek()?.phase; till(() => peek().phase === 'told'); const n = peek().left; tap('KeyE'); sim.advance(0.3); return { on, a, b: b?.left, phase: b?.phase, c, n, left: left() }; });
  t.ok(r.on && r.a === 5 && r.b === 5 && r.phase === 'aim' && r.c === 'fly' && r.n === 4 && !r.left, `opening the map in the middle of a swing hits nothing, the next swing does (${r.a}, ${r.b}, ${r.n})${r.left ? `, but ${r.left} stays` : ''}`);

  // The ball picker.
  r = await run(() => {
    walk(1231, -1564, 0.4); walk(1231.2, -1566.2, 0.2, /drive/); tap('KeyE'); const q = range.RANGE, b0 = q.bays.reduce((m, v) => (Math.hypot(v.x - P.x, v.z - P.z) < Math.hypot(m.x - P.x, m.z - P.z) ? v : m)), [cx, cz] = q.out(b0, 8, 0), c = G.sites.live.get('range').root.userData.cart, xp = S.xp;
    let hits = 0; for (let k = 0; k < 2; k++) { till(() => peek().phase === 'aim'); sim.input.set('Space', true); for (let i = 0; i < 57; i++) { c.x = cx; c.z = cz; c.hold = true; sim.advance(1 / 60, 1 / 60); } sim.input.set('Space', false); for (let i = 0; i < 400; i++) { c.x = cx; c.z = cz; c.hold = true; sim.advance(1 / 60, 1 / 60); if (peek()?.phase === 'told') break; } hits += S.counts.clank ?? 0; } c.hold = false;
    tap('KeyE'); sim.advance(0.2); return { hits, xp: S.xp - xp, gains: document.querySelector('.gains').textContent };
  });
  t.ok(r.hits === 2 && /ball picker/.test(r.gains), `hitting the ball picker pays once (+${r.xp} XP)${r.hits === 2 ? '' : say(r)}`);

  // Away while the ball is in the air.
  await run(() => { walk(1231, -1564, 0.4); walk(1231.2, -1566.2, 0.2, /drive/); tap('KeyE'); sim.advance(0.3); swing(); sim.advance(1); G.goTo(1793, 214, { yaw: 0 }); });
  r = await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await tick(10); } while (!G.settled && performance.now() - t0 < 20000); sim.advance(1); return { left: left(), d: Math.hypot(P.x - 1793, P.z - 214) }; });
  t.ok(!r.left && r.d < 60, `teleporting away with the ball in the air leaves nothing behind${r.left ? `, but ${r.left}` : ''}`);

  t.end(errs);
  await b.close();
})();
