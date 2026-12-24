// Bags in the browser: up to the boards on foot, the question, the board from above, a turn with the keys, twenty bags and the card, away in the middle.
// The throw, the players, the nine regulars and all lanes are in tests/sim: bags, bagsladder, lawn.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 260 } }), t = suite('lawn'), run = (f, a) => p.evaluate(f, a), say = (r) => JSON.stringify(r).slice(0, 700);
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    Object.assign(window, { L: await at('lanes'), P: sim.player, S: sim.store.data, G: sim.game, peek: () => sim.game.act?.peek?.() ?? null, label: () => sim.game.prompts.current?.label ?? '', tick: (n = 5) => new Promise((r) => setTimeout(r, n)) });
    window.lane = L.LANES[0]; window.spot = (u, w) => L.at(lane, u, w);
    window.walk = ([x, z], near = 0.4, stop = null) => { for (let i = 0; i < 400; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    /** Open a menu and close it again, with time for the browser to hand the mouse back and forth. */
    window.glance = async (tab) => { sim.menu.open(tab); await tick(120); sim.advance(0.3); sim.menu.close(); await tick(120); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.seen = (s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getBoundingClientRect().width > 0; };
    window.clean = () => !G.act && !seen('.sight') && !seen('.result') && !document.body.classList.contains('playing') && !sim.stage.scene.children.some((o) => o.name === 'lawn-marks') && sim.stage.zoom === 0;
    window.till = (f, most = 30) => { let c = 0; while (c < most && !f()) { sim.advance(1 / 30, 1 / 60); c += 1 / 30; } return f(); };
    /** One bag at the middle of the board. Waiting is skipped with Space. */
    window.toss = (u = 0.7) => { for (let i = 0; i < 900 && peek() && peek().phase !== 'aim' && peek().phase !== 'over'; i++) { if (/fly|them|count/.test(peek().phase) && i % 8 === 7) tap('Space'); else sim.advance(1 / 30, 1 / 60); } if (peek()?.phase !== 'aim') return false; P.yaw -= (0.03 - peek().aim) / 1.43; sim.advance(1 / 60); sim.input.set('Space', true); sim.advance(0.3 + (u + 1.2) / 3 + 1 / 60); sim.input.set('Space', false); sim.advance(1 / 60); return true; };
    /** What the game adds to a picture. */
    window.cost = (mine) => { const I = sim.stage.renderer.info.render, one = () => { sim.stage.renderer.info.reset(); sim.stage.render(0, 2); return [I.triangles, I.calls]; }, all = one(), was = mine.map((o) => o.visible); mine.forEach((o) => { o.visible = false; }); const none = one(); mine.forEach((o, i) => { o.visible = was[i]; }); return { tri: all[0] - none[0], calls: all[1] - none[1] }; };
  });

  let r = await run(async () => {
    await sim.teleport(...spot(-2, 9), 0); sim.advance(0.6); const far = label(); walk(spot(-5.6, 1.4), 0.5, /bags/); const near = label();
    tap('KeyE'); await tick(); const ask = document.querySelector('.ask').textContent; tap('Digit1'); await tick(); sim.advance(0.5); till(() => peek()?.phase === 'aim');
    const c = document.querySelector('.sight canvas'), px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, kinds = new Set(); for (let i = 0; i < px.length; i += 4 * 97) kinds.add((px[i] >> 4) * 256 + (px[i + 1] >> 4) * 16 + (px[i + 2] >> 4));
    const box = c.getBoundingClientRect(), site = G.sites.live.get('bags:beach').root, bags = sim.stage.scene.children.find((o) => o.isInstancedMesh && o.geometry.attributes.tile), marks = sim.stage.scene.children.find((o) => o.name === 'lawn-marks');
    return { far, near, ask, title: G.act?.title, note: document.querySelector('.ridenote').textContent, size: [Math.round(box.width), Math.round(box.height)], colours: kinds.size, cost: cost([site, bags, marks]) };
  });
  t.ok(r.far === '' && r.near === 'Play bags with Ray' && /First to 21/.test(r.ask) && /Play a game/.test(r.ask) && /Twenty bags alone/.test(r.ask) && r.title === 'Bags with Ray', `up to the boards on foot: "${r.near}", and a question: "${r.ask}"`);
  t.ok(r.size[0] > 120 && r.size[1] > r.size[0] * 1.6 && r.colours > 8, `the board from above, ${r.size.join(' × ')} pixels with ${r.colours} colours`);
  t.ok(r.cost.calls <= 10 && r.cost.tri < 30000, `boards, lights, chairs, bags and marks: ${r.cost.tri} triangles in ${r.cost.calls} draw calls`);

  r = await run(async () => {
    const x = P.x, z = P.z; let n = 0; while (peek() && peek().turn === 1 && n < 12) { if (!toss()) break; n++; till(() => peek().phase !== 'swing', 2); if (n === 1) window.first = peek().thrown.length; }
    till(() => peek().phase === 'aim' || peek().phase === 'them'); const turn = peek(), note = document.querySelector('.ridenote').textContent, far = Math.hypot(P.x - x, P.z - z);
    // The own view, and a menu while the arm is back.
    till(() => peek().phase === 'aim'); tap('KeyV'); sim.advance(0.6); const eye = sim.stage.camera.position.y - P.y; tap('KeyV'); const foot = S.camera.foot, had = peek().thrown.filter((q) => q.mine).length; sim.input.set('Space', true); sim.advance(0.6); const held = peek().phase, on = await glance('journal'), after = peek().phase; sim.input.set('Space', false); sim.advance(0.2); const has = peek().thrown.filter((q) => q.mine).length;
    tap('KeyE'); sim.advance(0.3); return { turn: turn.turn, them: turn.turns.length, note, far, eye, foot, held, after, on, kept: had === has, clean: clean(), rounds: S.counts['rounds:bags5'] };
  });
  t.ok(r.turn === 2 && /You \d+, Ray \d+. Turn 2 of 8/.test(r.note) && r.far > 8, `after a turn from the other end, without a walk: "${r.note}"`);
  t.ok(r.eye > 1.2 && r.eye < 2 && r.foot === 'first' && r.held === 'hold' && r.after === 'aim' && r.on && r.kept, `V changes the view in the game only; the journal opened with the arm back does not throw${r.kept ? '' : say(r)}`);
  t.ok(r.clean && r.rounds === 1, `E ends it, the round counts once${r.clean ? '' : say(r)}`);

  r = await run(async () => {
    walk(spot(-5.6, 1.4), 0.5, /bags/); tap('KeyE'); await tick(); tap('Digit2'); await tick(); sim.advance(0.3); let n = 0; while (n < 25 && toss(0.66 + 0.02 * (n % 5))) n++;
    till(() => peek().phase === 'over'); sim.advance(0.2); tap('Space'); const deaf = peek().phase === 'over', card = document.querySelector('.result'), rows = [...card.querySelectorAll('.dots > div')].map((e) => e.children.length), text = card.textContent, big = card.querySelector('strong').firstChild.textContent, five = peek().five;
    sim.advance(0.7); tap('Space'); sim.advance(0.2); const again = peek().phase !== 'over' && !seen('.result'); tap('KeyE'); sim.advance(0.3);
    return { n, rows, text, big, five, deaf, again, clean: clean(), best: S.best.bags5, rounds: S.counts['rounds:bags5'] };
  });
  t.ok(r.n === 20 && r.rows.join() === '4,4,4,4,4' && Number(r.big) === r.five && r.best >= r.five && /Twenty bags/.test(r.text) && r.rounds === 2, `twenty bags alone: ${r.big} points, five rows of dots, "${r.text}"`);
  t.ok(r.deaf && r.again && r.clean, `the card is deaf for a moment, then Space begins again and E leaves nothing behind${r.deaf && r.again && r.clean ? '' : say(r)}`);

  r = await run(async () => {
    const got = {}; sim.menu.open('journal'); await tick(150); got.journal = document.querySelector('.menu')?.textContent ?? ''; sim.menu.close(); await tick(100); sim.advance(0.4);
    walk(spot(-5.6, 1.4), 0.5, /bags/); tap('KeyE'); await tick(); got.open = seen('.ask'); for (let i = 0; i < 12; i++) { P.yaw = 1.2; hold(['KeyW'], 0.2); } got.closed = !seen('.ask') && !G.act;
    walk(spot(-5.6, 1.4), 0.5, /bags/); tap('KeyE'); await tick(); tap('Digit1'); await tick(); toss(); till(() => peek().thrown.some((q) => q.at === 'air'), 2); got.air = peek().thrown.some((q) => q.at === 'air'); G.goTo(1500, 300); return got;
  });
  const away = await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await tick(10); } while (!G.settled && performance.now() - t0 < 20000); sim.advance(0.5); return clean(); });
  t.ok(/Bags/.test(r.journal) && /in five turns/.test(r.journal) && /Oz Park/.test(r.journal), 'the journal lists the game with its best and the other lanes');
  t.ok(r.open && r.closed, 'walking away from the question closes it');
  t.ok(r.air && away, `teleporting away while a bag is in the air leaves nothing behind${r.air && away ? '' : say([r.air, away])}`);
  r = await run(() => { delete S.best.bags; S.known = S.known.filter((k) => k !== 'top:bags'); said(); S.best.bags = 11; G.progress.check(); const no = said(); S.best.bags = 12; G.progress.check(); return { no, yes: said() }; });
  t.ok(!/Bags tee/.test(r.no) && /New in Look: Bags tee/.test(r.yes), 'four in the hole earns the bags tee, once');

  t.end(errs);
  await b.close();
})();
