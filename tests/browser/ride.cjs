// Vehicles: spawning, driving, swapping, parking, and the rules around them.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open(), t = suite('ride');
  const run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await run(() => {
    sim.hud.showStart(false); sim.input.active = true;
    sim.store.data.xp = 0; sim.store.data.door = false;
    window.hold = (keys, s) => { for (const k of keys) sim.input.set(k, true); sim.advance(s); for (const k of keys) sim.input.set(k, false); };
    window.tap = (k) => { sim.input.set(k, true); sim.advance(1 / 60); sim.input.set(k, false); sim.advance(1 / 60); };
    window.said = () => { const n = [...document.querySelectorAll('.notes .note'), ...sim.hud.waiting.splice(0).map((w) => w.n)].map((e) => e.textContent).join(' | '); document.querySelector('.notes').replaceChildren(); return n; };
    window.G = sim.garage; window.P = sim.player;
    /** Vehicle models in the scene (the avatar has no `userData` mark, so count by parent). */
    window.models = () => sim.stage.scene.children.filter((o) => o === G.current?.model.root).length + G.ghosts.length;
  });
  const street = [-1700, 1047, -1.57];

  await go(...street);
  let r = await run(() => { tap('Digit1'); const x = P.x; hold(['KeyW'], 3); return { ride: G.riding, id: G.current.def.id, d: P.x - x, v: G.current.speed }; });
  t.ok(r.ride && r.id === 'bike' && r.d > 10 && r.v > 6, `1 puts the player on a bike that covers ${r.d.toFixed(1)} m in 3 s`);
  r = await run(() => { hold(['KeyS'], 1.2); tap('KeyE'); sim.advance(0.4); return { ride: G.riding, parked: !!G.current, d: Math.hypot(G.current.x - P.x, G.current.z - P.z), prompt: sim.game.prompts.current?.label }; });
  t.ok(!r.ride && r.parked && r.d < 3 && r.prompt === 'Ride the bike', `E parks the bike and offers it again (${r.prompt})`);
  r = await run(() => { tap('KeyE'); const on = G.riding; tap('Digit1'); return { on, gone: !G.current, ride: G.riding }; });
  t.ok(r.on && r.gone && !r.ride, 'E gets back on; pressing 1 again puts the bike away');
  r = await run(() => { tap('Digit1'); tap('KeyE'); hold(['KeyD', 'ShiftLeft'], 0.6); P.x += 200; sim.advance(0.1); return { gone: !G.current, said: said() }; });
  t.ok(r.gone && /left behind/.test(r.said), 'a parked vehicle is removed once its rider is far away');

  await go(...street);
  r = await run(() => { tap('Digit1'); tap('Digit2'); const a = [G.current.def.id, models()]; sim.advance(0.5); return { a, later: G.ghosts.length, one: G.current.def.id }; });
  t.ok(r.one === 'jetpack' && r.later === 0, 'spawning another vehicle replaces the first');
  r = await run(() => { hold(['Space'], 3); const y = P.y; tap('Digit1'); const a = said(); tap('KeyE'); const c = said(); hold(['Space', 'ShiftLeft'], 40); return { y, a, c, top: P.y, cap: G.current.capped }; });
  t.ok(r.y > 20 && /Land first/.test(r.a) && /Land first/.test(r.c), 'no getting off or swapping to a bike in mid-air');
  t.ok(r.top > 300 && r.top <= 321, `height limit holds (${r.top.toFixed(0)} m)`);
  r = await run(() => { hold(['KeyC', 'ShiftLeft'], 30); const g = G.current.grounded; const x = P.x; hold(['KeyW'], 1); const w = Math.hypot(P.x - x, 0); tap('KeyE'); return { g, w, gone: !G.current }; });
  t.ok(r.g && r.w > 2 && r.gone, 'landing lets the player walk with the jetpack on and take it off');

  r = await run(() => { tap('Digit3'); return { none: !G.current, said: said() }; });
  t.ok(r.none && /No open water/.test(r.said), 'no boats on land');
  r = await run(() => { tap('Digit7'); return { none: !G.current, said: said() }; });
  t.ok(r.none && /1,000 XP/.test(r.said), `locked vehicles say what they need (${r.said})`);

  // Dry sand a little inland of the water line at North Avenue Beach.
  await go(1900, 250, -1.57);
  const sand = await run(() => { const W = sim.world; let x = 1800; while (x < 1900 && !W.surface(x, 250).water) x += 0.5; return x - 9; });
  await go(sand, 250, -1.57);
  r = await run(() => { tap('Digit3'); const v = G.current; if (!v) return { v: 0, said: said() }; let dry = 0, far = 0; const keys = [['KeyW'], ['KeyW', 'KeyA'], ['KeyW', 'KeyD'], ['KeyS'], ['KeyW', 'KeyA', 'ShiftLeft']]; for (let i = 0; i < 40; i++) { hold(keys[i % 5], 1.2); if (!sim.world.surface(v.x, v.z).water) dry++; far = Math.max(far, Math.hypot(v.x - 1900, v.z - 250)); } return { v: 1, dry, far }; });
  t.ok(r.v && r.dry === 0 && r.far > 30, `the boat launches from the beach and never leaves the water (${(r.far || 0).toFixed(0)} m out)${r.said ?? ''}`);
  r = await run(() => { const v = G.current; hold(['Space'], 1.5); v.speed = v.vx = v.vz = 0; tap('KeyE'); sim.advance(1.5); return { off: !G.riding, swim: P.swimming, ok: P.swimming || P.grounded, here: Math.hypot(v.x - P.x, v.z - P.z) }; });
  t.ok(r.off && r.ok && r.here < 12, `leaving a boat puts the player in the water or ashore (${r.swim ? 'swimming' : 'ashore'})`);

  // Bike off the beach into the lake.
  await go(sand, 250, -1.57);
  r = await run(() => { tap('Digit1'); let n = 0; while (G.riding && n++ < 600) hold(['KeyW'], 0.05); sim.advance(0.5); const v = G.current; return { off: !G.riding, said: said(), shore: v ? !sim.world.surface(v.x, v.z).water : null, swim: P.swimming || sim.world.surface(P.x, P.z).water }; });
  t.ok(r.off && r.swim && r.shore !== false && /does not float/.test(r.said), 'a bike in the lake drops its rider and returns to shore');

  // Drive at walls with everything unlocked.
  await run(() => { sim.store.data.xp = 1e5; });
  for (const id of ['cab', 'bus', 'heli', 'hover']) {
    await go(...street);
    r = await run((id) => { G.summon(id); if (id === 'heli') hold(['Space'], 0.6); const v = G.current, W = sim.world; let inside = 0, moved = 0; for (let i = 0; i < 24; i++) { const x = v.x, z = v.z; P.yaw = i * 1.7; hold(i % 3 ? ['KeyW', 'KeyA'] : ['KeyW', 'KeyD', 'ShiftLeft'], 0.8); if (W.collision.blocked(v.x, v.z, v.y + 0.6, v.y + 1.2)) inside++; moved += Math.hypot(v.x - x, v.z - z); if (i % 6 === 5) hold(['KeyS'], 1); } return { inside, moved }; }, id);
    t.ok(r.inside === 0 && r.moved > 15, `${id} stays out of walls while driving ${r.moved.toFixed(0)} m`);
  }

  await go(...street);
  r = await run(() => { tap('Digit7'); sim.input.active = false; const x = G.current.x; sim.input.set('KeyW', true); sim.advance(1); sim.input.set('KeyW', false); sim.input.active = true; return Math.abs(G.current.x - x); });
  t.ok(r < 0.01, 'nothing moves while paused');
  await go(-1500, 1047, 0);
  r = await run(() => ({ none: !G.current, ride: G.riding }));
  t.ok(r.none && !r.ride, 'teleporting leaves no vehicle behind');
  r = await run(() => { sim.advance(0); tap('Digit1'); sim.advance(0); hold(['KeyW'], 1); return G.current.speed; });
  t.ok(r > 2, 'a zero-length frame does not freeze the vehicle');

  t.end(errs);
  await b.close();
})();
