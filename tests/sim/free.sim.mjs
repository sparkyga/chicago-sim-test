// Nobody gets stuck: walkers, swimmers, boats, cars and aircraft at places that change from run to run, and the closed places stay closed.
//   SIM_SEED=5 node tests/sim/run.mjs free      for the same places again; the seed of a run is printed
// The whole map takes some minutes: node tests/tools/sweep.mjs OUT
import { boot, dice, suite } from './boot.mjs';
import { answers, keys, off, ram, sail, Water } from './afloat.mjs';
import { budge, rush } from './drivers.mjs';
import { CELL, crack, drop, entered, Field, load, PEN, PLAY, REAL, search, Walker, WET } from './ways.mjs';
import { BELMONT, DIVERSEY, DOCK } from '../../src/landmarks/exteriors/harbors';
import { LET_OUT, PENS } from '../../src/landmarks/zoo/pens';
import { LOFT } from '../../src/landmarks/wrigley/game/loft';
import { VEHICLES } from '../../src/game/vehicles';
import { inRing } from '../../src/world/collision';

const seed = Number(process.env.SIM_SEED ?? Date.now() % 1e6), rnd = dice(seed), t = suite('free'), s = await boot({ radius: 350, settings: { life: 0 }, save: { xp: 1e6, door: true } }), { game, garage: G, player: P, world: W, input, said } = s;
const pick = (l) => l[Math.floor(rnd() * l.length)], f = (v) => v.toFixed(1), list = (a) => (a.length ? `: ${a.slice(0, 6).join('; ')}` : '');
console.log(`     seed ${seed}`);
const w = new Walker(s), T = 220, [a0, a1, b0, b1] = W.span;

// ------------------------------------------------------------------ on foot --
// Some blocks of the city: every level one can stand on, which of them lead to the street for certain, and the real player from places among the others.
{
  let places = 0, tried = 0, blocks = 0, gaps = 0, fell = 0; const shut = [], how = {}, jam = [];
  while (blocks < 9) {
    const x0 = a0 + rnd() * (2300 - a0 - T), z0 = b0 + rnd() * (b1 - b0 - T); let land = 0;
    for (let i = 0; i < 25; i++) { const x = x0 + ((i % 5) + 0.5) * (T / 5), z = z0 + (Math.floor(i / 5) + 0.5) * (T / 5); if (W.inPlay(x, z) && !W.surface(x, z).water) land++; }
    if (land < 15) continue;
    blocks++;
    await load(s, x0 + T / 2, z0 + T / 2, T * 0.72);
    const F = new Field(Math.floor(x0 * 100) / 100, Math.floor(z0 * 100) / 100, T / CELL, T / CELL); F.tile(W, F.x0, F.z0, T); F.done();
    if (F.streets().length < 4000) continue; // a park or the lake: nothing here to get back to
    F.spread(F.streets()); F.reached();
    const open = []; for (let a = 0; a < F.N; a++) for (const p of F.all(a)) { const g = F.flags(p), i = a % F.nx, j = Math.floor(a / F.nx); if ((g & (REAL | PLAY)) === (REAL | PLAY)) { places++; if (!F.state(p) && !(g & (PEN | WET)) && i > 60 && j > 60 && i < F.nx - 60 && j < F.nz - 60) open.push(p); } }
    for (let k = 0; k < 9 && open.length; k++) {
      const p = pick(open); if (F.state(p)) continue;
      for (let q = 0; q < 80; q++) game.ladders.update(F.x(F.at(p)), F.z(F.at(p))); // some ladders wait until the player is within 90 m, and the middle of the block is farther off than that
      const r = search(F, w, p, 700); tried++;
      if (r.path) { const h = r.path.at(-1).how || 'on foot'; how[h] = (how[h] ?? 0) + 1; F.mark(p, 1); F.spread([p]); } else if (r.all && !(p >= F.N && !entered(F, w, [p]))) shut.push(`${f(F.x(F.at(p)))}, ${f(F.z(F.at(p)))}, ${f(F.height(p))}`);
    }
    // Gaps between houses into which nobody fits, from above.
    for (let i = 0, k = 0; i < 4000 && k < 4; i++) { const c = crack(W, F.x0 + 30 + rnd() * (T - 60), F.z0 + 30 + rnd() * (T - 60)); if (!c) continue; k++; gaps++; const e = drop(w, c); if (c.fell) fell++; if (e) jam.push(e); }
  }
  // Three that once held somebody: between a tower and its neighbor, beside a back stair, and between two houses at the southern edge.
  for (const [x, z] of [[-266.6, -3810.8], [-2677.25, -2705.85], [-2326.25, 2395.5]]) { await load(s, x, z, 90); for (let k = 0; k < 9; k++) { const c = crack(W, x + ((k % 3) - 1) * 0.25, z + (Math.floor(k / 3) - 1) * 0.25); if (!c) continue; gaps++; const e = drop(w, c); if (c.fell) fell++; if (e) jam.push(e); } }
  t.ok(places > 5e5 && !shut.length, `on foot: ${blocks} blocks with ${places} places; ${tried} players from the doubtful ones all get back to the street (${Object.entries(how).map(([k, v]) => `${v} ${k}`).join(', ')})${list(shut)}`);
  t.ok(gaps > 3 && !jam.length, `on the roofs: nobody gets caught in the ${gaps} gaps that are narrower than a person (${gaps - fell} walk across, ${fell} come out below)${list(jam)}`);
}

// ----------------------------------------------------------------- swimming --
// At banks anywhere: pushing against them leads out, or there is a way out close by.
{
  let n = 0, direct = 0; const lost = [], alone = [], out = (x, z, yaw, sec) => { const y = W.surface(x, z).y; w.put(x, y - 1.3, z); w.keys.clear(); for (let q = 0; q < sec; q += 1 / 30) { P2.yaw = yaw; P2.update(1 / 30, w.input); if (P2.grounded && P2.y > y + 0.1) return true; } return false; }, P2 = w.P;
  for (let k = 0; k < 9; k++) {
    let x0, z0, wet, dry; do { x0 = a0 + rnd() * (2300 - a0); z0 = b0 + rnd() * (b1 - b0 - 160); wet = dry = 0; for (let i = 0; i < 64; i++) { const x = x0 + (i % 8) * 20, z = z0 + Math.floor(i / 8) * 20; if (W.inPlay(x, z)) W.surface(x, z).water ? wet++ : dry++; } } while (wet < 6 || dry < 6);
    await load(s, x0 + 80, z0 + 80, 150);
    const banks = [];
    for (let i = 0; i < 4000 && banks.length < 14; i++) { const x = x0 + rnd() * 160, z = z0 + rnd() * 160, q = W.surface(x, z); if (!q.water || !W.inPlay(x, z) || W.enclosed(x, z) || W.floor(x, z, q.y + 3).kind !== 'water' || W.slab(x, z, q.y - 1.3, q.y + 0.6)) continue; for (let a = 0; a < 16; a++) if (!W.surface(x - Math.sin(a * 0.3927) * 2, z - Math.cos(a * 0.3927) * 2).water) { const p = W.collision.resolve(x, z, q.y - 1.3, q.y + 0.5, 0.34, 0); if (!p.hx && !p.hz) banks.push([x, z, a * 0.3927]); break; } }
    const good = banks.map(([x, z, yaw]) => out(x, z, yaw, 6));
    banks.forEach(([x, z], i) => { n++; if (good[i]) { direct++; return; } const near = Math.min(...banks.map(([u, v], j) => (good[j] ? Math.hypot(u - x, v - z) : 1e9)), ...game.ladders.around(x, z).map((l) => Math.hypot(l.x - x, l.z - z))); if (near > 75) alone.push([x, z]); });
  }
  // No ladder and no easy bank around: then the player has to find something else within 75 m, such as the steps of a quay.
  for (const [x, z] of alone) {
    await load(s, x, z, 130); const F = new Field(Math.floor(x) - 100, Math.floor(z) - 100, 200 / CELL, 200 / CELL); F.tile(W, F.x0, F.z0, 200); F.done(); F.spread(F.streets());
    const r = search(F, w, -1, 2500, (p) => F.state(p) === 1 && !(F.flags(p) & WET), [x, W.surface(x, z).y - 1.3, z]), e = r.path?.at(-1); if (!e || Math.hypot(e.x - x, e.z - z) > 75) lost.push(`${f(x)}, ${f(z)}`);
  }
  t.ok(n > 60 && direct / n > 0.7 && !lost.length, `swimming: ${direct} of ${n} climb out right where they are, the others have a way out within 75 m${list(lost)}`);
}

// -------------------------------------------------------------- the harbors --
{
  const bad = [], D = [...BELMONT, ...DIVERSEY];
  for (const [ax, az, bx, bz] of [pick(BELMONT), pick(DIVERSEY), pick(D)]) {
    // From the dock ashore, on foot over the bridge.
    const at = (k) => [ax + (bx - ax) * k, az + (bz - az) * k], [x, z] = at(0.3), L = Math.hypot(bx - ax, bz - az);
    await load(s, x, z, 180); await s.put(x, z, Math.atan2(bx - ax, bz - az)); s.run(0.8);
    if (Math.abs(P.y - DOCK) > 0.1) bad.push(`the dock at ${f(ax)}, ${f(az)} lies at ${P.y.toFixed(2)}`);
    input.set('KeyW', true); s.run(3 + (0.3 * L + 22) / 3.4, () => { const u = ((P.x - ax) * (bx - ax) + (P.z - az) * (bz - az)) / L; P.yaw = u > 1 ? Math.atan2(P.x - ax, P.z - az) : Math.atan2(bx - ax, bz - az); return P.y > 1.9 && !W.surface(P.x, P.z).water && u < -10; }); input.set('KeyW', false);
    if (P.y < 1.9) bad.push(`from the dock at ${f(ax)}, ${f(az)} one gets to ${f(P.x)}, ${f(P.z)}, ${f(P.y)}`);
    // Out of the water onto it, swimming at it from the side.
    const [u, v] = at(0.55 + rnd() * 0.3), nx = -(bz - az) / L, nz = (bx - ax) / L; let d = 1; while (d < 14 && W.floor(u + nx * d, v + nz * d, 3).kind !== 'water') d += 0.5;
    P.climb = null; Object.assign(P, { x: u + nx * (d + 1), z: v + nz * (d + 1), y: -1.3, vx: 0, vy: 0, vz: 0, grounded: false }); P.yaw = Math.atan2(nx, nz) + (rnd() - 0.5) * 1.2; const from = `${f(P.x)}, ${f(P.z)}`; s.hold('KeyW', 12, () => P.grounded && P.y > 0.3); // past the end of a finger it is some 14 m to the next dock
    if (P.y < 0.3) bad.push(`no way onto the dock at ${f(u)}, ${f(v)} from ${from} looking ${P.yaw.toFixed(2)}, ends at ${f(P.x)}, ${f(P.z)}, ${f(P.y)}`);
  }
  // And with Space alone, on a phone.
  await s.put(1395, -1400.7, 0); { let d = 0; while (W.floor(1395 - d, -1400.7, 3).kind !== 'water') d += 0.25; Object.assign(P, { x: 1395 - d - 0.5, y: -1.3, grounded: false }); P.yaw = 1.2; s.run(0.2); s.hold('Space', 1.6); s.run(0.4); if (P.y < 0.3) bad.push('Space alone does not lead out of the water'); }
  t.ok(!bad.length, `harbors: from the docks ashore on foot, and out of the water onto them${list(bad)}`);
}

// ------------------------------------------------------------------- boats --
// Called somewhere, rammed into the nearest wall at full speed, left and boarded again: they answer, and get away.
{
  const bad = [], sum = { n: 0, away: 0, land: 0 }, BOX = [[820, -2930, 1300, -2430], [1220, -1440, 1560, -740], [820, -2930, 1300, -2430], [1220, -1440, 1560, -740], [-900, 300, -300, 2200], [900, -950, 1250, -650], [1500, -700, 2200, 900]];
  for (const [i, [x0, z0, x1, z1]] of BOX.entries()) {
    let x, z; for (let k = 0; k < 9000; k++) { x = x0 + rnd() * (x1 - x0); z = z0 + rnd() * (z1 - z0); if (W.surface(x, z).water && W.inPlay(x, z) && !W.enclosed(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].some((a) => !W.surface(x + Math.cos(a * 0.785) * 16, z + Math.sin(a * 0.785) * 16).water)) break; }
    G.forget(); await load(s, x, z, 200); game.settled = true;
    const id = ['boat', 'jetski', 'swan'][i % 3], what = (e) => { const v = G.current; bad.push(`${id} at ${v ? [v.x, v.z, v.yaw].map((q) => q.toFixed(3)).join(', ') : `${f(x)}, ${f(z)}`} ${e}`); };
    game.arrive(x, z, rnd() * 6.28);
    if (!G.summon(id)) { const m = new Water(s, id, [x - 60, z - 60, x + 60, z + 60]), a = m.near(x, z, 40); if (a >= 0 && m.ways(a).filter((e) => e < 1e8).length * 2.25 > 1200) bad.push(`no ${id} comes to ${f(x)}, ${f(z)}`); continue; }
    sum.n++; G.current.age = 1; s.run(0.2); ram(s, rnd, 3.5);
    const o = off(s); if (!o.left) { what('cannot be left'); continue; }
    if (o.on === 'land') sum.land++; else if (o.dry) what(`puts one into the water beside dry ground at ${o.dry.map(f)}`);
    s.run(0.3); if (!/^Ride/.test(game.prompts.current?.label ?? '')) what(`cannot be boarded again from ${f(P.x)}, ${f(P.z)}`); G.mount(); s.run(0.4);
    const q = answers(s); if (q.go < 3) what(`does not get going (${f(q.go)} m)`); if (q.turn < 0.8) what(`does not turn on the spot (${q.turn.toFixed(2)})`);
    const v = G.current, m = new Water(s, id, [v.x - 110, v.z - 110, v.x + 110, v.z + 110]), a = m.near(v.x, v.z, 9), E = a < 0 ? null : m.ways(a), far = []; if (E) for (let e = 0; e < E.length; e++) if (E[e] > 40 && E[e] < 80) far.push(e);
    if (far.length && sail(s, m, m.ways(pick(far)), 1e9, id === 'swan' ? 90 : 60).ok) sum.away++;
  }
  t.ok(sum.n > 3 && !bad.length, `boats: ${sum.n} rammed into something answer throttle and rudder and can be left and boarded; ${sum.away} were sailed away, ${sum.land} put their skipper on dry ground${list(bad)}`);
}

// ----------------------------------------------------------- cars and wings --
{
  const bad = [], none = [], ids = VEHICLES.filter((d) => ['ground', 'hover', 'air'].includes(d.kind)).map((d) => d.id); let n = 0;
  for (let i = 0; i < 20; i++) {
    let x, z; do { x = a0 + rnd() * (2300 - a0); z = b0 + rnd() * (b1 - b0); } while (!W.inPlay(x, z) || W.surface(x, z).water || W.enclosed(x, z));
    keys(s); G.forget(); await load(s, x, z, 130); game.settled = true;
    const id = ids[i % ids.length], air = ['heli', 'lcar'].includes(id), top = W.floor(x, z, 1e4), y = top.kind === 'roof' ? top.y : W.surface(x, z).y;
    game.arrive(x, z, rnd() * 6.28); P.y = y; P.grounded = true;
    if (W.collision.blocked(x, z, y + 0.2, y + 1.7) || !G.summon(id)) { none.push(id); continue; }
    n++; G.current.age = 1; s.run(0.2);
    if (air) { keys(s, 'Space'); s.run(1.5); rush(s, rnd, 2); for (let q = 0; q < 40 && G.flying; q += 0.5) { keys(s, 'KeyC'); s.run(0.5); } keys(s); } else rush(s, rnd, 3.5);
    { let calm = 0; s.run(8, () => !G.riding || (calm = G.current.grounded && Math.abs(G.current.speed) < 1 ? calm + 1 : 0) > 40); }
    if (!G.riding) continue; // it sank, and its driver is ashore
    const what = (e) => { const v = G.current; bad.push(`${id} at ${[v.x, v.y, v.z, v.yaw].map((q) => q.toFixed(2)).join(', ')} ${e}`); };
    if (!air && budge(s) === null) what('does not move');
    if (!G.riding) continue;
    { let calm = 0; s.run(8, () => !G.riding || (calm = G.current.grounded && Math.abs(G.current.speed) < 1 ? calm + 1 : 0) > 40); }
    if (air && !G.current.down) { keys(s, 'KeyC'); s.run(12, () => !G.riding || G.current.down); keys(s); } // slid off an edge and hovers again
    if (!G.riding) continue;
    // Where there is no room beside it, whoever asks twice stands where it was.
    if (G.riding && !G.leave()) { s.run(0.4); if (!G.leave()) what(`cannot be left: ${said.at(-1)}`); else { s.run(0.5); if (G.riding || W.collision.blocked(P.x, P.z, P.y + 0.3, P.y + 1.6)) what('leaves its rider in a wall'); } }
  }
  // Off three roofs at a slant: the edge carries the tail until it is past it. It once sank through the house, and there the bus stood for good.
  for (const [id, x, y, z, yaw, v0] of [['bus', 579.53, 18.13, -2523.23, 0.58, 10.6], ['hover', 608.34, 17.4, -2504.31, 5.21, 1.9], ['cab', 313.59, 17.02, -2023.05, -0.04, 15]]) {
    keys(s); G.forget(); await load(s, x, z, 130); game.settled = true;
    for (let k = 0, ok = false; k < 900 && !ok; k++) { const u = x + Math.cos(k) * k * 0.1, w = z + Math.sin(k) * k * 0.1, g = W.surface(u, w); if (g.water || W.collision.blocked(u, w, g.y + 0.2, g.y + 1.7)) continue; game.arrive(u, w, 0); P.y = g.y; P.grounded = true; ok = G.summon(id); }
    const v = G.current; v.age = 1; s.run(0.2); Object.assign(v, { x, y, z, yaw, vx: -Math.sin(yaw) * v0, vz: -Math.cos(yaw) * v0, vy: 0, speed: v0, grounded: true, slope: 0, spot: [x, z, yaw], idle: 0, drift: null, mark: [x, z, yaw] });
    let deep = 0; keys(s, 'KeyW'); s.run(3.5, () => { if (!v.adrift) deep = Math.max(deep, ...v.def.off.map((o) => { const [a, b] = v.forward(o), e = W.collision.resolve(a, b, v.y, v.y + v.def.h, v.def.r, v.def.step * 0.9); return Math.hypot(e.x - a, e.z - b) - v.def.r; })); }); keys(s); s.run(2); n++;
    if (deep > 0.05) bad.push(`${id} off the roof at ${f(x)}, ${f(z)} is ${f(deep)} m inside the house`); if (G.riding && budge(s) === null) bad.push(`${id} off the roof at ${f(x)}, ${f(z)} does not move`);
  }
  t.ok(n > 8 && !bad.length, `on wheels and in the air: ${n} driven into something can all be moved and left${none.length ? `; no room for ${none.length}` : ''}${list(bad)}`);
}

// --------------------------------------------------- closed, and closed for good --
{
  const got = [], ring = (id) => new Float32Array(PENS[id].ring.flat()), ids = Object.keys(LET_OUT); let n = 0;
  for (let i = 0; i < 4 || (n < 9 && i < 12); i++) {
    const id = pick(ids);
    const R = PENS[id].ring, r = ring(id), [cx, cz] = R.reduce(([a, b], [x, z]) => [a + x / R.length, b + z / R.length], [0, 0]); await load(s, cx, cz, 130);
    const F = new Field(Math.floor(cx - 90), Math.floor(cz - 90), 180 / CELL, 180 / CELL); F.tile(W, F.x0, F.z0, 180); F.done(); { const [x, z] = LET_OUT[id], p = F.find(x, W.surface(x, z).y, z, 1.5); F.mark(p, 1); F.spread([p]); }
    for (let k = 0; k < 9; k++) {
      // From where visitors stand: a step before the fence, on ground that hangs together with the paths.
      const l = pick(PENS[id].fence), i = Math.floor(rnd() * (l.length - 1)), [p, q] = [l[i], l[i + 1]], m = Math.hypot(q[0] - p[0], q[1] - p[1]), e = rnd(), ax = p[0] + (q[0] - p[0]) * e, az = p[1] + (q[1] - p[1]) * e; if (m < 1) continue;
      let nx = -(q[1] - p[1]) / m, nz = (q[0] - p[0]) / m; if (inRing(r, ax + nx * 1.5, az + nz * 1.5)) { nx = -nx; nz = -nz; }
      const x = ax + nx * 1.1, z = az + nz * 1.1, y = W.floor(x, z, W.surface(x, z).y + 1).y; if (inRing(r, x, z) || W.enclosed(x, z) || W.collision.blocked(x, z, y + 0.2, y + 1.7) || W.surface(x, z).water || F.state(F.find(x, y, z)) !== 1) continue;
      n++; w.put(x, y, z); w.slow = 0; let how = ''; for (let q = 0; q < 3; q += 1 / 30) { w.step(Math.atan2(nx, nz) + (k % 3 - 1) * 0.5, k % 2 > 0); if (w.P.climb) how = w.P.climb.kind; if (inRing(r, w.P.x, w.P.z) && w.P.grounded) { got.push(`${id} from ${f(x)}, ${f(z)} ${how ? `by ${how}` : 'on foot'}`); break; } }
    }
  }
  // The corner of the macaques, where a climb once went backwards over a thin fence: every way of pushing at it.
  { const [x, z] = [1307.62, -245.85]; await load(s, x, z, 130); const y = W.surface(x, z).y; for (let k = 0; k < 48; k++) { w.put(x, y, z); w.slow = 0; for (let q = 0; q < 3.5; q += 1 / 30) { w.step((k * Math.PI) / 12, k > 23); if (w.P.grounded && W.enclosed(w.P.x, w.P.z)) { got.push(`macaque corner looking ${((k * Math.PI) / 12).toFixed(2)}`); break; } } } n++; }
  t.ok(n > 8 && !got.length, `nobody climbs in with the animals (${n} tries)${list(got)}`);
  // Whoever is in there all the same is shown out.
  const id = pick(ids.filter((q) => !['lionE', 'lionW'].includes(q))), R = PENS[id].ring, r = ring(id); let x, z; do { const [p, q] = [pick(R), pick(R)], k = rnd(); x = p[0] + (q[0] - p[0]) * k; z = p[1] + (q[1] - p[1]) * k; } while (!inRing(r, x, z));
  await s.put(x, z); Object.assign(P, { x, z, y: W.floor(x, z, W.surface(x, z).y + 0.5).y }); game.arrive(P.x, P.z); s.run(0.5); s.run(6);
  t.ok(!inRing(r, P.x, P.z), `a keeper shows people out of the pen (${id})`);
  // The room behind the scoreboard has one way in and out, its ladder.
  await s.put(LOFT.head.x, LOFT.head.z, 0, LOFT.floor + 0.3); s.run(0.3); const x0 = P.x, z0 = P.z, left = [];
  for (let i = 0; i < 12; i++) { P.climb = null; Object.assign(P, { x: x0, z: z0, y: LOFT.floor, yaw: (i * Math.PI) / 6 }); s.hold(['KeyW', 'ShiftLeft', 'Space'], 1.5); s.run(0.3); if (Math.abs(P.y - LOFT.floor) > 0.5) left.push(i); }
  t.ok(!left.length, `nobody climbs out of the scoreboard${left.length ? `, but in directions ${left}` : ''}`);
}

// ---------------------------------------------------------- ladders and doors --
{
  const L = [...game.ladders.courts.values()].flat(), D = [...game.ladders.exits.values()].flat(), bad = []; let up = 0;
  let gone = 0; for (let i = 0; i < 7 + gone && gone < 9; i++) {
    const l = pick(L), fx = -Math.sin(l.yaw), fz = -Math.cos(l.yaw); await load(s, l.x, l.z, 90); s.run(0.5);
    if (!game.ladders.around(l.x, l.z).includes(l)) { gone++; continue; } // its house has been built anew since the list was made; at some places a lower one stands instead
    w.put(l.x - fx * 0.35, W.floor(l.x - fx * 0.35, l.z - fz * 0.35, l.y0 + 1).y, l.z - fz * 0.35); w.slow = 0; // two ladders begin on a ledge less than half a metre wide
    // Up and past the edge. Some walls are narrow on top, and one comes down on the other side at once.
    let q = 0, over = false; for (; q < 16 && !(over && w.firm); q += 1 / 30) { w.step(l.yaw, true); if (w.P.y > l.y1 - 0.5 && (w.P.x - l.x) * fx + (w.P.z - l.z) * fz > 0.15) over = true; } if (over) up++; else bad.push(`ladder at ${f(l.x)}, ${f(l.z)}: ends at ${f(w.P.y)} of ${f(l.y1)}`);
  }
  t.ok(L.length > 1000 && up > 5 && !bad.length, `${up} of ${L.length} ladders in courts lead up${gone ? `, ${gone} of those tried have lost their wall and are left out` : ''}${list(bad)}`);
  // As far from the door as the ledge before it is wide.
  const d = pick(D.filter((q) => W.inPlay(q.x, q.z))); await load(s, d.x, d.z, 90); let e = 0.9; while (e > 0.45 && Math.abs(W.floor(d.x + Math.sin(d.yaw) * e, d.z + Math.cos(d.yaw) * e, d.y + 0.3).y - d.y) > 0.3) e -= 0.15; await s.put(d.x + Math.sin(d.yaw) * e, d.z + Math.cos(d.yaw) * e, d.yaw, d.y + 0.3); s.run(0.3); const label = game.prompts.current?.label; s.tap('KeyE'); for (let i = 0; i < 600 && !game.settled; i++) { s.frame(); await new Promise((q) => setImmediate(q)); } s.run(0.3);
  t.ok(/street/.test(label ?? '') && Math.hypot(P.x - d.x1, P.z - d.z1) < 12, `a door in a closed court leads to the street (${label}; ${f(P.x)}, ${f(P.z)})`);
}
t.done();
