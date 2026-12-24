// Skipping stones in the browser: find a pile on foot, ten stones with the keys, the card, what it costs to draw, away in the middle.
// The throw, made-up players, all nine piles, wall, ducks and ice are in tests/sim: stones, lawn.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 260 } }), t = suite('stones'), run = (f, a) => p.evaluate(f, a), say = (r) => JSON.stringify(r).slice(0, 700);
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    Object.assign(window, { L: await at('piles'), P: sim.player, S: sim.store.data, G: sim.game, peek: () => sim.game.act?.peek?.() ?? null, label: () => sim.game.prompts.current?.label ?? '', tick: (n = 5) => new Promise((r) => setTimeout(r, n)) });
    window.pile = (id) => L.PILES.find((q) => q.id === id);
    window.walk = ([x, z], near = 0.4, stop = null) => { for (let i = 0; i < 400; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    window.glance = async (tab) => { sim.menu.open(tab); await tick(120); sim.advance(0.3); sim.menu.close(); await tick(120); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.seen = (s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getBoundingClientRect().width > 0; };
    window.mine = () => sim.stage.scene.children.filter((o) => /^lawn-(marks|stones|trail|waves|rings)$/.test(o.name));
    window.clean = () => !G.act && !seen('.result') && !document.body.classList.contains('playing') && mine().every((o) => o.name === 'lawn-rings') && sim.stage.zoom === 0;
    window.till = (f, most = 30) => { let c = 0; while (c < most && !f()) { sim.advance(1 / 30, 1 / 60); c += 1 / 30; } return f(); };
    /** One stone: hold, let go, tap as the arm comes through. */
    window.skip = (power = 0.88, off = 0) => { for (let i = 0; i < 900 && peek() && !/aim|over/.test(peek().phase); i++) { if (/pick|end|last/.test(peek().phase) && i % 8 === 7) tap('Space'); else sim.advance(1 / 30, 1 / 60); } if (peek()?.phase !== 'aim') return false; while (peek().lean > 0.385) { sim.input.set('KeyS', true); sim.advance(1 / 60); } sim.input.set('KeyS', false); sim.input.set('Space', true); sim.advance(power * 0.9 + 1 / 60); sim.input.set('Space', false); sim.advance(0.2 + off); tap('Space'); return true; };
    window.cost = (list) => { const I = sim.stage.renderer.info.render, one = () => { sim.stage.renderer.info.reset(); sim.stage.render(0, 2); return [I.triangles, I.calls]; }, all = one(), was = list.map((o) => o.visible); list.forEach((o) => { o.visible = false; }); const none = one(); list.forEach((o, i) => { o.visible = was[i]; }); return { tri: all[0] - none[0], calls: all[1] - none[1] }; };
    window.words = () => [...document.querySelectorAll('.hud > div')].filter((e) => !e.hidden && /^\d+( skips?(, and a duck)?|, off the wall)?$/.test(e.textContent)).map((e) => e.textContent);
  });

  let r = await run(async () => {
    const q = pile('lagoon'); await sim.teleport(...L.at(q, -7, 1), q.a - Math.PI / 2); sim.advance(0.6); const far = label(); walk(L.heap(q), 0.6, /Skip a stone/); const [x, z] = L.heap(q), out = { far, near: label(), at: Math.hypot(P.x - x, P.z - z) };
    tap('KeyE'); sim.advance(0.4); out.title = G.act?.title; out.note = document.querySelector('.ridenote').textContent; out.keys = document.querySelector('.ride').textContent; skip(); out.word = ''; till(() => { out.word ||= words()[0] ?? ''; return peek().phase === 'end'; }); sim.advance(0.1); out.words = words(); out.after = document.querySelector('.ridenote').textContent; return out;
  });
  t.ok(r.far === '' && r.near === 'Skip a stone' && r.at < 3 && r.title === 'Skipping stones' && /Hold Space/.test(r.note) && /Another stone/.test(r.keys), `offered ${r.at.toFixed(1)} m from the pile: "${r.note}"`);
  t.ok(/^1/.test(r.word) && /^\d+ skips$/.test(r.words[0] ?? '') && r.after.startsWith(r.words[0]), `the count stands over the rings, from "${r.word}" to "${r.words[0]}"; the panel says "${r.after}"`);

  r = await run(async () => {
    let n = 1; while (n < 14 && skip(0.7 + 0.03 * (n % 8), 0.03 * (n % 3))) n++;
    till(() => peek().phase === 'over'); sim.advance(0.2); tap('Space'); const deaf = peek().phase === 'over', c = document.querySelector('.result'), rows = [...c.querySelectorAll('.dots > div')].map((e) => e.querySelectorAll('i:not(.none)').length), q = peek(), wide = Math.max(...[...c.querySelectorAll('.dots > div')].map((e) => e.lastElementChild.getBoundingClientRect().right)) <= c.getBoundingClientRect().right;
    const out = { n, deaf, rows, want: q.rows, wide, text: c.textContent, big: Number(c.querySelector('strong').firstChild.textContent), best: S.best.skips, rounds: S.counts['rounds:skips'] };
    sim.advance(0.7); tap('Space'); sim.advance(0.3); out.again = peek().phase !== 'over' && !seen('.result'); tap('KeyE'); sim.advance(0.3); out.clean = clean(); return out;
  });
  t.ok(r.rows.join() === r.want.join() && r.rows.length === 10 && r.big === Math.max(...r.rows) && r.best === r.big && r.rounds === 1 && r.wide, `ten stones, the card shows every skip: ${r.rows.join(' ')}`);
  t.ok(r.deaf && r.again && r.clean, `the card is deaf for a moment, Space begins again, E leaves nothing behind${r.deaf && r.again && r.clean ? '' : say(r)}`);

  // The dearest place: the beach, with waves, a stone in the air, rings and its trail. And the pond, with ducks.
  r = await run(async () => {
    const out = {}; for (const id of ['beach', 'south']) { const q = pile(id); await sim.teleport(q.x, q.z, q.a - Math.PI / 2); sim.advance(0.6); walk(L.heap(q), 0.7, /Skip a stone/); tap('KeyE'); sim.advance(0.3); if (!peek()) { out[id] = label(); continue; } skip(); sim.advance(0.9); out[id] = { ...cost([...mine(), G.sites.live.get(`stones:${id}`).root]), phase: peek().phase, names: mine().filter((o) => o.visible).map((o) => o.name.slice(5)) }; if (id === 'beach') tap('KeyE'); sim.advance(0.2); }
    return out;
  });
  t.ok(['beach', 'south'].every((id) => r[id].calls <= 10 && r[id].tri < 30000 && r[id].tri > 500), `drawing a stone in flight: ${['beach', 'south'].map((id) => `${id} ${r[id].tri} triangles in ${r[id].calls} draw calls (${r[id].names})`).join(', ')}`);

  // The own view, a menu with the arm back, a teleport in flight.
  r = await run(async () => {
    till(() => peek().phase === 'aim'); sim.menu.open('journal'); await tick(150); const m = document.querySelector('.menu')?.textContent ?? '', chips = [...document.querySelectorAll('.spots')].map((e) => e.children.length); sim.menu.close(); await tick(120); sim.advance(0.5); till(() => peek().phase === 'aim'); tap('KeyV'); sim.advance(0.5); const eye = sim.stage.camera.position.y - P.y, foot = S.camera.foot; tap('KeyV'); sim.input.set('Space', true); sim.advance(0.6); const held = peek().phase, on = await glance('map'), n = peek().n; sim.input.set('Space', false); sim.advance(0.3); const still = peek().phase; skip(); sim.advance(0.5); const air = peek().phase; G.goTo(1793, 214, { yaw: 0 }); return { listed: /Skipping stones/.test(m) && /South Pond/.test(m) && /Wild Mile/.test(m) && chips.includes(9), eye, foot, held, on, n, still, air };
  });
  const after = await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await tick(10); } while (!G.settled && performance.now() - t0 < 20000); sim.advance(0.5); return { clean: clean(), words: words() }; });
  t.ok(r.listed, 'the journal, opened in the game, lists it with all nine places');
  t.ok(r.eye > 1.2 && r.eye < 2 && r.foot === 'first' && r.held === 'hold' && r.on && r.still === 'aim', `V changes the view in the game only; the map opened with the arm back does not throw${r.still === 'aim' ? '' : say(r)}`);
  t.ok(r.air === 'fly' && after.clean && !after.words.length, `teleporting away from a stone in the air leaves nothing behind${after.clean ? '' : say([r, after])}`);
  t.end(errs);
  await b.close();
})();
