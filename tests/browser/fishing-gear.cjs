// What belongs to fishing: boats, rods, clothes, the journal, the old angler, and what it costs to draw.
const { readFileSync } = require('fs');
const { open, suite } = require('./lib.cjs');

const met = (len, lb) => ({ n: 1, len, lb, at: Date.UTC(2026, 11, 20, 18) });

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 320 }, save: { tutorial: true, hoods: ['The lakefront', 'Lake Michigan'], fish: { casts: 9, landed: 2, kinds: { perch: met(8.5, 0.28), rockbass: met(7.5, 0.35) } } } }), t = suite('fishing-gear');
  const run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => run((a) => { if (sim.menu.isOpen) sim.menu.close(); sim.input.active = true; return sim.teleport(...a); }, [x, z, yaw]); // letting go of the mouse may have opened a menu
  await run(readFileSync(`${__dirname}/fishing.page.js`, 'utf8'));
  const PIER = [1893.9, 214.5, -2.75]; // on top of the stone groyne at North Avenue Beach, looking down the side of it
  const again = async () => { await go(...PIER); const why = await run(() => begin()); if (why) throw new Error(`could not start fishing: ${why}`); };

  // -------------------------------------------------------------------- a boat --
  let r = await run(async () => { await sim.teleport(1893.9, 214.5, -2.75); leftovers(); tap('Digit3'); hold(['KeyW'], 3); const moving = offered(0.2); hold(['Space'], 3); const l = offered(2.5), k = sim.game.prompts.current?.key; if (!G.riding) return [l]; tap('KeyC'); sim.advance(0.3); const on = A()?.phase, x = P.x, z = P.z; const d = cast(0.5); hooked('goby', 0.6); strike(); const ph = fight(); sim.advance(1); const y = F.fish?.position.y; tap('KeyE'); sim.advance(0.3); return [moving, l, k, on, d, ph, y, G.riding, Math.hypot(P.x - x, P.z - z), !!A(), G.current?.def.id]; });
  t.ok(r[0] === '' && r[1] === 'Fish here' && r[2] === 'KeyC' && r[3] === 'ready' && r[5] === 'land' && r[6] > 0.6 && r[7] && !r[9] && r[8] < 1.5, `a boat at rest offers it on C; E packs up and stays aboard the ${r[10]} (drifted ${Number(r[8]).toFixed(1)} m)`);

  // ------------------------------------------------------------- rods and clothes --
  await again();
  r = await run(() => { const f = L(); const box = () => ({ on: !document.querySelector('.tackle').hidden, rows: [...document.querySelectorAll('.tackle li')].map((e) => e.textContent), now: document.querySelector('.tackle li.now b')?.textContent, end: document.querySelector('.tackle .ends .now')?.textContent, say: document.querySelector('.tackle p').textContent }); f.got = {}; tap('KeyC'); const alone = box(); tap('KeyD'); const cane = [f.tackle, box().say]; tap('KeyC'); f.landed = 4; leftovers(); cast(); hooked('goby', 0.6); strike(); fight(); until(() => A().phase === 'ready', 8); const news = said(), keys = sim.game.act.keys.map((k) => k.label); tap('KeyC'); tap('KeyS'); const next = f.rod, two = box(); tap('KeyD'); const lure = [f.tackle, box().end], label = sim.game.act.note; const ph = A().phase; sim.input.set('Space', true); sim.advance(0.3); const shut = [!box().on, A().phase]; sim.input.set('Space', false); sim.advance(0.1); tap('KeyC'); tap('KeyS'); const round = [f.rod, f.tackle, F.metals]; tap('KeyA'); tap('KeyE'); const still = !!A(); f.tackle = 'bobber'; return { alone, cane, news, next, two, lure, label, ph, shut, round, still, keys }; });
  t.ok(r.keys.includes('Tackle') && r.alone.on && r.alone.rows.length === 1 && r.cane[0] === 'bobber' && /only the bobber/.test(r.cane[1]), `C opens the tackle box; at first there is a cane pole in it: ${r.cane[1]}`);
  t.ok(/New rod: Spinning rod/.test(r.news) && r.next === 'spin' && r.two.rows.length === 2 && r.lure.join() === 'lure,Lure' && /Spinning rod, lure, lake/.test(r.label), `five fish bring the spinning rod, and that one takes a lure (${r.label})`);
  t.ok(r.shut[0] && r.shut[1] === 'ready' && r.round.join() === 'cane,lure,false' && r.still, 'Space shuts the box without casting, E as well without leaving, and it remembers the lure while the cane is in hand');
  t.ok(/New in Look: Bucket hat/.test(r.news), 'and a hat on the way');
  r = await run(() => { // picked in the journal while a fish is on: the fight goes on with the rod in the hands
    const f = L(), hands = () => F.holding; f.rod = 'cane'; until(() => A().phase === 'ready' && hands() === 'cane', 3); cast(); hooked('perch', 0.6); strike(); sim.menu.open('journal'); [...document.querySelectorAll('.rods button')].at(-1).click(); const picked = f.rod; sim.menu.close(); sim.advance(0.2); const mid = [hands(), sim.game.act.note]; fight(); until(() => A().phase === 'ready', 9); sim.advance(0.2); const after = [hands(), sim.game.act.note]; f.rod = 'cane'; sim.advance(0.2); return { picked, mid, after }; });
  t.ok(r.picked === 'spin' && r.mid[0] === 'cane' && /Cane pole/.test(r.mid[1]) && r.after[0] === 'spin' && /Spinning rod/.test(r.after[1]), 'a rod picked in the journal during a fight is taken in hand afterwards');
  r = await run(() => { cast(); hooked('goby', 0.6); strike(); fight(); until(() => A().phase === 'ready', 8); const twice = /Bucket hat|Spinning/.test(said()); tap('KeyE'); sim.menu.open('look'); const btn = (n) => [...document.querySelectorAll('.opts button')].find((e) => e.textContent.startsWith(n)); const hat = btn('Bucket hat'), vest = btn('Fishing vest'), out = { twice, hat: !hat.disabled, vest: vest.disabled, hint: vest.textContent, all: ['Perch shirt', 'Goby tee', 'Golden shirt', 'Waders', 'Burbot beanie', 'Turtle cap'].every((n) => btn(n)?.disabled) }; hat.click(); out.worn = sim.store.data.look.hat; sim.menu.close(); return out; });
  t.ok(!r.twice && r.hat && r.worn === 'bucket' && r.vest && /10 different kinds/.test(r.hint) && r.all, `the hat can be worn, the rest shows what it needs (${r.hint})`);
  r = await run(() => { for (const [slot, ids] of Object.entries({ top: ['perch', 'goby', 'vest', 'gold'], bottom: ['waders'], hat: ['bucket', 'burbot', 'turtle'] })) for (const id of ids) { sim.store.data.look[slot] = id; sim.game.avatar.dress(sim.store.data.look); } let n = 0; sim.game.avatar.root.traverse((o) => { if (o.isMesh) n += o.geometry.index.count / 3; }); sim.store.data.look = { ...sim.store.data.look, top: 'red', bottom: 'jeans', hat: 'none' }; sim.game.avatar.dress(sim.store.data.look); return n; });
  t.ok(r > 2000 && r < 12000, `every piece can be put on (${r} triangles with vest and waders)`);

  // ------------------------------------------------------------------ the journal --
  r = await run(() => { const f = L(); f.kinds.golden = { n: 1, len: 24, lb: 7.5, at: Date.UTC(2026, 11, 23, 13) }; f.junk.boot = 2; f.got.kinds5 = 1; sim.menu.open('journal', 'quests'); const quests = document.querySelector('.quests').textContent; sim.menu.open('journal', 'fishing'); const s = document.querySelector('.fishlog'), li = [...s.querySelectorAll('.kinds li')], rods = [...s.querySelectorAll('.rods li')], c = li[2].querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) ink++; const out = { h: s.querySelector('h3').textContent, n: li.length, met: s.querySelectorAll('.kinds .met').length, perch: li.find((e) => /perch/.test(e.textContent)).textContent, muskie: li.find((e) => /Muskellunge/.test(e.textContent)).textContent, stats: s.querySelector('.stats').textContent, rods: rods.map((e) => e.textContent), ink, q: quests }; [...s.querySelectorAll('.rods button')].at(-1).click(); out.rod = f.rod; out.scroll = sim.menu.isOpen; sim.menu.close(); delete f.kinds.golden; return out; });
  t.ok(/kinds$/.test(r.h) && r.n === 29 && r.met >= 4 && /8\.5 in/.test(r.perch) && /First on/.test(r.perch) && /blue moon/.test(r.muskie) && r.ink > 3000, `the journal shows ${r.h.toLowerCase()} with pictures (${r.perch})`);
  t.ok(/2 × boot/.test(r.stats) && r.rods.length === 7 && r.rod === 'light' && r.rods.some((s) => /Land something over 10 pounds/.test(s)) && /Five of a different kind/.test(r.q), 'and the rods, one of which can be picked there');

  // ------------------------------------------------------------- the old angler --
  await go(1280, -1057.2, -2.5);
  r = await run(() => { const l = offered(1.2); tap('KeyE'); const s = document.querySelector('.speech')?.textContent ?? ''; sim.advance(6); P.yaw = -1.19; leftovers(); return [l, s, sim.store.data.counts['met:casimir']]; });
  t.ok(r[0] === 'Talk to Casimir, angler' && r[1].length > 30 && r[2] === 1, `Casimir has a tip: ${r[1]}`);
  await go(1280, -1057.2, -2.5);
  r = await run(() => { const ask = () => { offered(1.2); tap('KeyE'); const s = [...document.querySelectorAll('.speech')].at(-1)?.textContent ?? ''; sim.advance(6); return s; }; L().kinds.golden = { n: 1, len: 24, lb: 7.5, at: Date.UTC(2026, 11, 23, 13) }; const a = ask(), c = ask(); delete L().kinds.golden; return [a, c]; });
  t.ok(/glitter on your sleeve/.test(r[0]) && r[1].length > 30 && !/glitter/.test(r[1]), 'he has something to say to whoever caught the golden fish, once');
  await go(1278.9, -1061.4, -1.19); r = await run(() => { const l = offered(); tap('KeyE'); const d = cast(0.5); tap('KeyE'); return [l, d]; }); t.ok(r[0] === 'Fish here' && r[1] > 3, 'fishing beside him works');

  // -------------------------------------------------------------- what it costs --
  await again();
  r = await run(() => {
    const R = sim.stage.renderer, count = () => { sim.stage.render(0, 3); return [R.info.render.calls, R.info.render.triangles]; }, hide = (on) => { F.gear.visible = F.rod.mesh.visible = on; }, most = [0, 0];
    const measure = () => { sim.draw(); hide(true); const a = count(); hide(false); const c = count(); hide(true); most[0] = Math.max(most[0], a[0] - c[0]); most[1] = Math.max(most[1], a[1] - c[1]); };
    sim.advance(8); measure(); cast(); hooked('chinook', 2); sim.advance(1.5); measure(); strike(); fight(() => F.hop && F.hop.t > 0.4, 20); measure(); fight(); sim.advance(1.4); measure(); until(() => A().phase === 'ready', 8);
    cast(); hooked('goby', 60); const time = (n) => { const t0 = performance.now(); for (let i = 0; i < n; i++) sim.advance(1 / 60); return (performance.now() - t0) / n; }; time(60); const on = Math.min(time(150), time(150)); tap('KeyE'); time(60); const off = Math.min(time(150), time(150)); return { most, on, off };
  });
  t.ok(r.most[0] <= 10 && r.most[1] <= 15000, `at most ${r.most[0]} draw calls and ${r.most[1].toLocaleString('en-US')} triangles more than without`);
  t.ok(r.on - r.off < 1.5, `${r.on.toFixed(2)} ms a frame while waiting, ${r.off.toFixed(2)} ms without`);

  t.end(errs);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
