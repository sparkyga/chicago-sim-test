// Fishing the way a player does it: the offer, a round from cast to splash, every way of leaving in the middle,
// boats, rods, clothes, the journal, and what it costs to draw.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 320 }, save: { tutorial: true, hoods: ['The lakefront', 'Lake Michigan'] } }), t = suite('fishing');
  const run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => run((a) => { if (sim.menu.isOpen) sim.menu.close(); sim.input.active = true; return sim.teleport(...a); }, [x, z, yaw]); // letting go of the mouse may have opened a menu
  await run(async () => {
    const K = await import('/src/landmarks/fishing/kinds.ts'), F = sim.game.fishing;
    Object.assign(window, { K, F, A: () => F.angler, L: () => sim.store.data.fish, P: sim.player, G: sim.garage });
    window.until = (f, max = 30) => { let s = 0; while (s < max && !f()) { sim.advance(1 / 60); s += 1 / 60; } return s; };
    /** What is offered after standing still. After packing up it takes a little longer than the second it takes at first. */
    window.offered = (s = 2.7) => { sim.advance(s); return sim.game.prompts.current?.label ?? ''; };
    /** Everything fishing may put into the world, the hands or the screen. */
    window.traces = () => ({ scene: sim.stage.scene.children.length, hands: sim.game.avatar.root.children.length, act: !!sim.game.act, rod: !!A(), arc: !document.querySelector('.fishing').hidden, near: sim.stage.camera.position.distanceTo({ x: P.x, y: P.eyeY, z: P.z }) < 6 });
    window.clean = (a, b) => a.scene === b.scene && a.hands === b.hands && !b.act && !b.rod && !b.arc && b.near;
    window.cast = (power = 0.6) => { sim.input.set('Space', true); until(() => A().phase === 'load' && A().power >= power, 3); sim.input.set('Space', false); until(() => A().phase === 'wait', 4); return A().dist; };
    /** Put a certain fish on the hook, biting in `at` seconds. */
    window.hooked = (id, at = 1) => { const q = K.kind(id); A().plan = { what: { kind: q, junk: null, len: q.len[1], lb: q.lb }, at: A().t + at, nibbles: [], window: q.window, again: false }; };
    window.strike = () => { until(() => A().biting, 9); sim.advance(0.25); sim.input.set('Space', true); sim.advance(0.1); return A().phase; };
    /** Let go when the line gets tight, lean against the fish, give line when it jumps. */
    window.fight = (stop = () => false, max = 90) => { let s = 0; while (s < max && A()?.phase === 'fight' && !stop(A())) { const a = A(), f = a.fish; sim.input.set('Space', a.tension < a.limit * 0.84 && f.move.name !== 'jump'); sim.input.set('KeyA', f.dir > 0); sim.input.set('KeyD', f.dir < 0); sim.advance(1 / 60); s += 1 / 60; } for (const k of ['Space', 'KeyA', 'KeyD']) sim.input.set(k, false); return A()?.phase; };
    window.leftovers = () => said();
  });
  const PIER = [1893, 214, -1.57]; // stone groyne at North Avenue Beach, looking out

  // ---------------------------------------------------------------- the offer --
  await go(...PIER);
  let r = await run(() => { const early = offered(0.5); return { early, later: offered(1) }; });
  t.ok(r.early === '' && r.later === 'Fish here', 'standing still by the water for a second brings up "Fish here"');
  r = await run(() => { sim.input.set('KeyA', true); sim.advance(0.6); const moving = sim.game.prompts.current?.label ?? ''; sim.input.set('KeyA', false); return moving; });
  t.ok(r === '', 'nothing is offered while walking');
  await go(1893, 214, 1.57); t.ok((await run(() => offered())) === '', 'nor with the back to the water');
  for (const [name, x, z, yaw] of [['the swan pond in the zoo', 1330, -62, 0], ['the sea lion pool', 1294, -152, 0], ['the lily pool', 1318, -492, 0], ['a street', -1700, 1047, 0]]) { await go(x, z, yaw); const l = await run(() => { let s = ''; for (let i = 0; i < 8; i++) { P.yaw = i * 0.785; s += offered(1.2); } return s; }); t.ok(!/Fish/.test(l), `no fishing at ${name}`); }
  await go(2020, 214, -1.57); t.ok((await run(() => { const w = P.swimming || (sim.advance(1), P.swimming); return [w, offered()]; })).join() === 'true,', 'no fishing while swimming');
  for (const [name, x, z, yaw, want] of [['harbor', 1279.6, -1060, -1.19, 'harbor'], ['river, from the North Avenue bridge', -560, 1012.5, 0, 'river'], ['lagoon', 1652.8, 117.8, -1.4, 'lagoon'], ['South Pond', 1409.5, 330, -1.57, 'pond']]) { await go(x, z, yaw); const w = await run(() => { const l = offered(); tap('KeyE'); const q = F.water; if (A()) tap('KeyE'); return [l, q]; }); t.ok(w[0] === 'Fish here' && w[1] === want, `fishing in the ${name} (${w})`); }
  r = await run(async () => { await sim.teleport(1893, 214, -1.57); tap('Digit1'); tap('KeyE'); sim.advance(0.5); P.yaw = -1.57; P.vx = P.vz = 0; return offered(2); });
  t.ok(r === 'Ride the bike', 'anything else within reach comes first');

  // ------------------------------------------------------- one round, cast to splash --
  await go(...PIER);
  r = await run(() => { offered(); const before = (window.zero = traces()); tap('KeyE'); sim.advance(0.5); const g = sim.game, k = g.act.keys.map((q) => q.code); return { title: g.act.title, note: g.act.note, k, before, hands: traces().hands, view: sim.stage.camera.position.distanceTo(g.avatar.root.position) }; });
  t.ok(r.title === 'Fishing' && r.k.includes('Space') && r.k.includes('KeyE') && r.k.includes('KeyV') && r.hands === r.before.hands + 1 && r.view > 2, `E takes out the rod and steps back for a look (${r.note}; ${r.k.join(' ')})`);
  r = await run(() => { const near = cast(0.1), w = sim.world; until(() => A().phase === 'ready' || (sim.input.set('Space', true), false), 12); sim.input.set('Space', false); sim.advance(0.2); const far = cast(0.95), [x, z] = F.place(A().dist, A().side); return { near, far, wet: w.surface(x, z).water, casts: L().casts, float: F.float.visible && Math.abs(F.float.position.x - x) < 0.3 }; });
  t.ok(r.near < 7 && r.far > 11 && r.wet && r.casts === 2 && r.float, `the longer the hold, the longer the cast (${r.near.toFixed(1)} m, ${r.far.toFixed(1)} m); the bobber floats there`);
  r = await run(() => { hooked('perch', 2); sim.advance(1.5); const up = F.float.position.y; until(() => A().biting, 3); sim.advance(0.2); const down = F.float.position.y; const ph = strike(); return { up, down, ph, arc: document.querySelector('.fishing').classList.contains('arc'), keys: sim.game.act.keys[0].label }; });
  t.ok(r.down < r.up - 0.2 && r.ph === 'fight' && r.arc && r.keys === 'Reel', 'the bobber goes under, Space sets the hook, and the arc appears');
  r = await run(() => { const xp = sim.store.data.xp, ph = fight(); sim.advance(1.6); const f = F.fish, card = document.querySelector('.catch').innerText, up = f?.visible && f.position.y - P.y, same = sim.store.data.xp === xp; sim.advance(3.6); const e = L().kinds.perch; return { ph, card, up, same, got: sim.store.data.xp - xp, e, phase: A().phase, quest: sim.game.quests.has('fish1'), landed: L().landed, gone: !F.fish }; });
  t.ok(r.ph === 'land' && r.up > 0.7 && r.up < 1.6 && /Yellow perch/.test(r.card) && /8\.5 in, 0\.28 lb/.test(r.card) && /First one/.test(r.card) && /\+18 XP/.test(r.card), `a perch is held up: ${r.card.replace(/\n+/g, ' | ')}`);
  t.ok(r.same && r.got === 68 && r.quest && r.landed === 1 && r.e.n === 1 && r.e.len === 8.5 && r.phase === 'ready', `then it goes back, 18 XP and the quest are paid (${r.got} XP), and the rod is ready again`);
  r = await run(() => { leftovers(); cast(); hooked('smallmouth', 1); strike(); fight(); until(() => A().phase === 'ready', 8); const n = L().landed; cast(); hooked('goby', 0.8); until(() => A().phase === 'back' || A().phase === 'ready', 9); return { n, still: L().landed, lost: L().lost, word: document.querySelector('.fishing p').textContent }; });
  t.ok(r.n === 2 && r.still === 2 && r.lost === 0 && r.word === 'Too late', 'a bite nobody answers costs nothing: "Too late"');

  // ------------------------------------------------------------- leaving halfway --
  const again = async () => { await go(...PIER); const why = await run(() => { for (const k of ['Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD']) sim.input.set(k, false); leftovers(); const l = offered(); tap('KeyE'); sim.advance(0.3); return A() ? '' : JSON.stringify([l, F.still, F.found, P.x, P.y, P.z, P.vx, P.vz, P.grounded, P.swimming, sim.input.active, sim.game.settled, !!sim.game.act, !!sim.game.emote, G.walking]); }); if (why) throw new Error(`could not start fishing: ${why}`); };
  await again(); r = await run(() => { cast(); sim.advance(1); tap('KeyE'); sim.advance(0.2); return traces(); }); t.ok(await run((r) => clean(zero, r), r), 'E while waiting: nothing left behind');
  await again(); r = await run(() => { const lost = L().lost; cast(); hooked('coho', 0.5); strike(); sim.advance(1); sim.input.set('Space', false); tap('KeyE'); sim.advance(0.2); return [traces(), L().lost - lost, sim.stage.scene.children.length]; }); t.ok(r[1] === 1 && (await run((r) => clean(zero, r), r[0])), 'E in the middle of a fight: the fish is free, nothing left behind');
  await again(); r = await run(async () => { cast(); hooked('carp', 0.5); strike(); sim.advance(0.5); sim.game.goTo(-1700, 1047); const at = traces(); for (let i = 0; i < 400 && !sim.game.settled; i++) { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 10)); } sim.advance(0.5); return [at.rod, traces(), Math.round(P.x)]; }); t.ok(!r[0] && r[2] < -1600 && (await run((r) => !r.act && !r.rod && !r.arc && r.hands === zero.hands, r[1])), 'a teleport in the middle of a fight takes nothing along');
  await again(); r = await run(() => { const x = P.x, z = P.z; sim.advance(0.3); sim.input.set('KeyS', true); sim.advance(1.6); sim.input.set('KeyS', false); return [traces(), Math.hypot(P.x - x, P.z - z)]; }); t.ok(r[1] > 1.5 && !r[0].rod && !r[0].act, `walking off packs up by itself (${r[1].toFixed(1)} m away)`);
  await again(); r = await run(() => { cast(); hooked('drum', 0.5); strike(); fight((a) => a.fish.age > 1.5); const a = A(), d = a.dist, s = a.t; tap('KeyJ'); const menu = sim.menu.isOpen; sim.advance(2); const held = A() === a && a.t === s && a.dist === d; sim.menu.close(); sim.advance(0.1); const on = A()?.phase; tap('KeyE'); sim.advance(0.2); return [menu, held, on, traces()]; }); t.ok(r[0] && r[1] && r[2] === 'fight' && !r[3].rod, 'the journal pauses a fight, and it goes on afterwards');
  await again(); r = await run(() => { const v = sim.store.data.camera.foot; leftovers(); tap('Digit1'); const say = said(), bike = !!G.current; tap('KeyV'); sim.advance(0.3); const first = sim.stage.camera.position.distanceTo({ x: P.x, y: P.y + 1.6, z: P.z }) < 0.4, own = L().view, head = () => { let on = true; sim.game.avatar.parts.head.traverse((o) => { if (o.isMesh && !o.material.colorWrite) on = false; }); return on; }, inside = head(); tap('KeyE'); sim.advance(0.1); sim.game.avatar.ghost('none'); const back = head(); L().view = 'third'; return [say, bike, first, own, sim.store.data.camera.foot === v, inside, back]; }); t.ok(/Pack up the rod first/.test(r[0]) && !r[1], 'no bike falls from the sky while fishing'); t.ok(r[2] && r[3] === 'first' && r[4] && !r[5] && r[6], 'V changes the view for fishing, leaves the walking view alone, and the head comes back');

  // -------------------------------------------------------------------- a boat --
  r = await run(async () => { await sim.teleport(1893, 214, -1.57); leftovers(); tap('Digit3'); hold(['KeyW'], 3); const moving = offered(0.2); hold(['Space'], 3); const l = offered(2.5), k = sim.game.prompts.current?.key; if (!G.riding) return [l]; tap('KeyC'); sim.advance(0.3); const on = A()?.phase, x = P.x, z = P.z; const d = cast(0.5); hooked('goby', 0.6); strike(); const ph = fight(); sim.advance(1); const y = F.fish?.position.y; tap('KeyE'); sim.advance(0.3); return [moving, l, k, on, d, ph, y, G.riding, Math.hypot(P.x - x, P.z - z), !!A(), G.current?.def.id]; });
  t.ok(r[0] === '' && r[1] === 'Fish here' && r[2] === 'KeyC' && r[3] === 'ready' && r[5] === 'land' && r[6] > 0.6 && r[7] && !r[9] && r[8] < 1.5, `a boat at rest offers it on C; E packs up and stays aboard the ${r[10]} (drifted ${Number(r[8]).toFixed(1)} m)`);

  // ------------------------------------------------------------- rods and clothes --
  await again();
  r = await run(() => { const f = L(); const one = sim.game.act.keys.some((k) => k.code === 'KeyC'); f.got = {}; tap('KeyC'); const same = f.rod; f.landed = 4; leftovers(); cast(); hooked('goby', 0.6); strike(); fight(); until(() => A().phase === 'ready', 8); const news = said(); tap('KeyC'); const next = f.rod, label = sim.game.act.note; sim.advance(0.3); tap('KeyC'); return { one, same, news, next, label, round: f.rod, keys: sim.game.act.keys.map((k) => k.label) }; });
  t.ok(r.same === 'cane' && /New rod: Spinning rod/.test(r.news) && r.next === 'spin' && r.round === 'cane' && r.keys.includes('Rod'), `five fish bring the spinning rod, C swaps them (${r.label})`);
  t.ok(/New in Look: Bucket hat/.test(r.news), 'and a hat on the way');
  r = await run(() => { cast(); hooked('goby', 0.6); strike(); fight(); until(() => A().phase === 'ready', 8); const twice = /Bucket hat|Spinning/.test(said()); tap('KeyE'); sim.menu.open('look'); const btn = (n) => [...document.querySelectorAll('.opts button')].find((e) => e.textContent.startsWith(n)); const hat = btn('Bucket hat'), vest = btn('Fishing vest'), out = { twice, hat: !hat.disabled, vest: vest.disabled, hint: vest.textContent, all: ['Perch shirt', 'Goby tee', 'Golden shirt', 'Waders', 'Burbot beanie', 'Turtle cap'].every((n) => btn(n)?.disabled) }; hat.click(); out.worn = sim.store.data.look.hat; sim.menu.close(); return out; });
  t.ok(!r.twice && r.hat && r.worn === 'bucket' && r.vest && /10 different kinds/.test(r.hint) && r.all, `the hat can be worn, the rest shows what it needs (${r.hint})`);
  r = await run(() => { for (const [slot, ids] of Object.entries({ top: ['perch', 'goby', 'vest', 'gold'], bottom: ['waders'], hat: ['bucket', 'burbot', 'turtle'] })) for (const id of ids) { sim.store.data.look[slot] = id; sim.game.avatar.dress(sim.store.data.look); } let n = 0; sim.game.avatar.root.traverse((o) => { if (o.isMesh) n += o.geometry.index.count / 3; }); sim.store.data.look = { ...sim.store.data.look, top: 'red', bottom: 'jeans', hat: 'none' }; sim.game.avatar.dress(sim.store.data.look); return n; });
  t.ok(r > 2000 && r < 12000, `every piece can be put on (${r} triangles with vest and waders)`);

  // ------------------------------------------------------------------ the journal --
  r = await run(() => { const f = L(); f.kinds.golden = { n: 1, len: 24, lb: 7.5, at: Date.UTC(2026, 11, 23, 13) }; f.junk.boot = 2; f.got.kinds5 = 1; sim.menu.open('journal'); const s = document.querySelector('.fishlog'), li = [...s.querySelectorAll('.kinds li')], rods = [...s.querySelectorAll('.rods li')], c = li[2].querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) ink++; const out = { h: s.querySelector('h3').textContent, n: li.length, met: s.querySelectorAll('.kinds .met').length, perch: li.find((e) => /perch/.test(e.textContent)).textContent, muskie: li.find((e) => /Muskellunge/.test(e.textContent)).textContent, stats: s.querySelector('.stats').textContent, rods: rods.map((e) => e.textContent), ink, q: document.querySelector('.quests').textContent }; [...s.querySelectorAll('.rods button')].at(-1).click(); out.rod = f.rod; out.scroll = sim.menu.isOpen; sim.menu.close(); delete f.kinds.golden; return out; });
  t.ok(/kinds$/.test(r.h) && r.n === 29 && r.met >= 4 && /8\.5 in/.test(r.perch) && /First on/.test(r.perch) && /blue moon/.test(r.muskie) && r.ink > 3000, `the journal shows ${r.h.toLowerCase()} with pictures (${r.perch})`);
  t.ok(/2 × boot/.test(r.stats) && r.rods.length === 7 && r.rod === 'light' && r.rods.some((s) => /Land something over 10 pounds/.test(s)) && /Five of a different kind/.test(r.q), 'and the rods, one of which can be picked there');

  // ------------------------------------------------------------- the old angler --
  await go(1279.7, -1057.6, -1.0);
  r = await run(() => { const l = offered(1.2); tap('KeyE'); const s = document.querySelector('.speech')?.textContent ?? ''; sim.advance(6); P.yaw = -1.19; leftovers(); return [l, s, sim.store.data.counts['met:casimir']]; });
  t.ok(r[0] === 'Talk to Casimir, angler' && r[1].length > 30 && r[2] === 1, `Casimir has a tip: ${r[1]}`);
  await go(1278.9, -1061.4, -1.19); r = await run(() => { const l = offered(); tap('KeyE'); const d = cast(0.5); tap('KeyE'); return [l, d]; }); t.ok(r[0] === 'Fish here' && r[1] > 3, 'fishing beside him works');

  // -------------------------------------------------------------- what it costs --
  await again();
  r = await run(() => {
    const R = sim.stage.renderer, count = () => { sim.stage.render(0, 3); return [R.info.render.calls, R.info.render.triangles]; }, hide = (on) => { F.gear.visible = F.rod.mesh.visible = on; }, most = [0, 0];
    const measure = () => { sim.draw(); hide(true); const a = count(); hide(false); const c = count(); hide(true); most[0] = Math.max(most[0], a[0] - c[0]); most[1] = Math.max(most[1], a[1] - c[1]); };
    sim.advance(8); measure(); cast(); hooked('chinook', 2); sim.advance(1.5); measure(); strike(); fight(() => F.hop && F.hop.t > 0.4, 20); measure(); fight(); sim.advance(1.4); measure(); until(() => A().phase === 'ready', 8);
    cast(); hooked('goby', 60); const time = (n) => { const t0 = performance.now(); for (let i = 0; i < n; i++) sim.advance(1 / 60); return (performance.now() - t0) / n; }; time(60); const on = Math.min(time(150), time(150)); tap('KeyE'); time(60); const off = Math.min(time(150), time(150)); return { most, on, off };
  });
  t.ok(r.most[0] <= 8 && r.most[1] <= 15000, `at most ${r.most[0]} draw calls and ${r.most[1].toLocaleString('en-US')} triangles more than without`);
  t.ok(r.on - r.off < 1.5, `${r.on.toFixed(2)} ms a frame while waiting, ${r.off.toFixed(2)} ms without`);

  t.end(errs);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
