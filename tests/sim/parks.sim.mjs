// Lincoln Park and the beaches: what one can walk on, through and over there, step by step with the keys.
import { boot, pause, suite } from './boot.mjs';
import { edgeAt, LIGHT, pierAt, PIER_LENGTH } from '../../src/landmarks/exteriors/hook';
import { trailAt } from '../../src/landmarks/exteriors/lakefront';
import { oakAt } from '../../src/landmarks/exteriors/oakbeach';
import { PASSERELLE as B } from '../../src/landmarks/exteriors/ahead';
import { deck } from '../../src/landmarks/exteriors/passerelle';
import { BRIDGE, crown, shore, WALK_LENGTH, walkAt, walkHeight } from '../../src/landmarks/exteriors/southpond';
import { sitting } from '../../src/landmarks/benches';
import { brought } from '../../src/landmarks/benches/seats';
import { C } from '../../src/world/classes';

const s = await boot({ radius: 260, settings: { life: 0 } }), { player: P, world: W } = s, t = suite('parks');
/** Walks to points one after another. Gives the way it went, and says where it got stuck. */
const walk = (pts, keys = ['KeyW'], limit = 20) => {
  const way = [];
  for (const [x, z] of pts) {
    let n = 0;
    while (Math.hypot(P.x - x, P.z - z) > 0.35) { s.face(x, z); s.hold(keys, 0.05); way.push([P.x, P.y, P.z]); if ((n += 0.05) > limit) return { bad: ` stuck at ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)} on the way to ${x.toFixed(1)}, ${z.toFixed(1)}`, way }; }
  }
  return { bad: '', way };
};
/** Greatest drop or rise from one twentieth of a second to the next. */
const jolt = (way) => way.reduce((m, q, i) => (i ? Math.max(m, Math.abs(q[1] - way[i - 1][1])) : 0), 0);

{ // The footbridge over the drive: up the ramp in the park, across, and down the ramp to the beach. Then both stairs.
  const c = Math.cos(B.a), q = Math.sin(B.a), at = (x, z) => [B.x + x * c + z * q, B.z - x * q + z * c];
  await s.put(...at(-31.2, 4), 0);
  const y0 = P.y, up = walk([at(-33, 4), at(-50, 3.95), at(-51.3, 2.6), at(-50, 1.3), at(-33.5, 1.2), at(-31, 0)]), top = P.y;
  t.ok(!up.bad && Math.abs(top - deck(31)) < 0.1 && top - y0 > 2.8 && jolt(up.way) < 0.12, `the ramp in the park goes up ${(top - y0).toFixed(1)} m to the deck, without a jolt${up.bad}`);
  const over = walk([at(0, 0), at(31, 0)]), mid = Math.max(...over.way.map((v) => v[1]));
  t.ok(!over.bad && Math.abs(mid - deck(0)) < 0.05, `the deck climbs to ${mid.toFixed(1)} m over the road${over.bad}`);
  const down = walk([at(33.5, 1.2), at(58, 1.3), at(59.3, 2.6), at(58, 3.95), at(49, 4)]);
  t.ok(!down.bad && Math.abs(P.y - W.surface(P.x, P.z).y) < 0.1 && jolt(down.way) < 0.12, `the ramp at the beach ends on the ground${down.bad}`);
  for (const e of [1, -1]) {
    await s.put(...at(e * 31, 0), 0, 9);
    const a = walk([at(e * 32.6, -0.95), at(e * 35.5, -0.95), at(e * 36.3, -2), at(e * 35.5, -3.05), at(e * 31.6, -3.05)]), low = Math.abs(P.y - W.surface(P.x, P.z).y), b = walk([at(e * 35.5, -3.05), at(e * 36.3, -2), at(e * 35.5, -0.95), at(e * 32.6, -0.95), at(e * 31, 0)]);
    t.ok(!a.bad && !b.bad && low < 0.1 && Math.abs(P.y - deck(31)) < 0.1, `the stairs toward the ${e > 0 ? 'beach' : 'park'} go down to the ground and up again${a.bad}${b.bad}`);
  }
  // Nobody gets over or through the railings, at a run and with a jump.
  const out = [], flight = () => { const dx = P.x - B.x, dz = P.z - B.z, u = Math.abs(dx * c - dz * q), v = dx * q + dz * c; return u > 31 && u < 36 && v > -4 && v < -2; }; // somebody may jump down the steps
  for (const [x, z, y] of [[0, 0, 10], [-22, 0, 10], [22, 0, 10], [-32, 0, 8], [-40, 1.3, 7], [-51, 2.6, 6], [45, 1.3, 7], [59, 2.6, 5.5], [36.2, -2, 6], [-36.2, -2, 6]]) for (let i = 0; i < 10; i++) {
    await s.put(...at(x, z), 0, y); const h = P.y; P.yaw = (i / 10) * 6.283; 
    if (s.hold(['KeyW', 'ShiftLeft', ...(i % 2 ? ['Space'] : [])], 1.3, () => P.vy < -5.5 && P.y < h - 1 && !flight())) out.push(`${x},${z} at ${((i / 10) * 360).toFixed(0)} degrees`);
  }
  t.ok(!out.length, `the railings hold${out.length ? `, not at ${out.slice(0, 4).join('; ')}` : ''}`);
  // The trail along the lake passes under the arch.
  await s.put(1881.7, 494, 0); const u = walk([[1882.1, 504.2], [1887.4, 516.6], [1893, 526]]);
  t.ok(!u.bad && P.y < 5, `the trail passes under the arch${u.bad}`);
}
{ // The promenade between the beaches: along the trail at a run, then across it, over the curb to the water and back.
  await s.put(...trailAt(1035), 0);
  const Z = Array.from({ length: 23 }, (_, i) => 1050 + i * 40), a = walk(Z.map((z) => trailAt(z, z % 80 ? -0.4 : 3.3)), ['KeyW', 'ShiftLeft'], 25);
  t.ok(!a.bad && jolt(a.way) < 0.3, `the trail runs from the pavilion to Oak Street without a bump${a.bad}`);
  const bad = [], curb = [];
  for (const z of [1080, 1200, 1330, 1470, 1610, 1740]) {
    await s.put(...trailAt(z, -1), 0); const y = P.y, out = walk([trailAt(z, 4), trailAt(z, 8), trailAt(z, 14)], ['KeyW'], 9), low = P.y, back = walk([trailAt(z, 8), trailAt(z, 4), trailAt(z, -1)], ['KeyW'], 9);
    if (out.bad || back.bad) bad.push(out.bad + back.bad); curb.push(jolt(out.way)); if (y - low < 0.2 || W.classAt(...trailAt(z, 9)) !== C.PAVED) bad.push(`flat at ${z}`);
  }
  t.ok(!bad.length, `one steps off the curb and back up, ${Math.min(...curb).toFixed(2)} to ${Math.max(...curb).toFixed(2)} m${bad.join(';')}`);
  // Whoever falls in climbs out again.
  const wet = [];
  for (const z of [1120, 1300, 1500, 1700]) { let o = 12; while (W.classAt(...trailAt(z, o)) !== C.LAKE) o++; await s.put(...trailAt(z, o + 6), 0); const r = walk([trailAt(z, 12)], ['KeyW'], 25); if (r.bad) wet.push(r.bad); }
  t.ok(!wet.length, `and out of the lake again${wet.join(';')}`);
}
{ // The pier: from the slab at the water's edge up on the walk, past the light and round to the tip, down the steps to the bay and up again.
  await s.put(...edgeAt(800, 0.2), 0);
  const on = walk([edgeAt(829, 0.2), pierAt(6, 0.4)]), bumps = [], stuck = [on.bad];
  for (let q = 6; q < PIER_LENGTH - 3; q += 40) { await s.go(...pierAt(q, 0.4)); await s.put(...pierAt(q, 0.4), 0, 4); const leg = walk(Array.from({ length: 8 }, (_, i) => pierAt(Math.min(PIER_LENGTH - 3, q + (i + 1) * 5), 0.4)), ['KeyW', 'ShiftLeft']); stuck.push(leg.bad); bumps.push(jolt(leg.way)); }
  t.ok(!stuck.join('') && P.y > 2.7 && Math.max(...bumps) < 0.1, `the pier can be walked from the promenade to its tip, past the light, no bump over ${Math.max(...bumps).toFixed(2)} m${stuck.join('')}`);
  await s.put(...pierAt(520, 1), 0, 6); const top = P.y, down = walk([pierAt(520, 6.4)]); s.run(0.4); const low = P.y, up = walk([pierAt(520, 1)]);
  t.ok(!down.bad && !up.bad && top - low > 1.8 && Math.abs(P.y - top) < 0.05, `steps lead ${(top - low).toFixed(1)} m down to the bay and up again${down.bad}${up.bad}`);
  const [lx, lz] = LIGHT; t.ok(!W.chunkAt(lx, lz).buildings?.some?.((b) => Math.hypot(b.cx - lx, b.cz - lz) < 3) && W.floor(lx, lz, 4).y > 3, 'the light stands on its block, and no house does');
  // The old breakwater is piles in open water: a swimmer gets through between them, but not through one.
  const A = [1849.2, -151.6], E = [1877.6, 22.2], l = Math.hypot(E[0] - A[0], E[1] - A[1]), u = [(E[0] - A[0]) / l, (E[1] - A[1]) / l], pile = (q, o) => [A[0] + u[0] * q - u[1] * o, A[1] + u[1] * q + u[0] * o];
  await s.put(...pile(60, 5), 0); const wet = [...Array(60)].filter((_, i) => W.classAt(...pile(20 + i, 0)) !== C.LAKE).length; let hit = 0; for (let q = 40; q < 47; q += 0.2) if (W.floor(...pile(q, 0), 3).y > 0.9) hit++;
  let gap = 40; while (gap < 47 && [-0.6, -0.3, 0, 0.3, 0.6].some((e) => W.floor(...pile(gap + e, 0), 3).y > 0.3)) gap += 0.1; await s.put(...pile(gap, 5), 0); const swim = walk([pile(gap, -5)], ['KeyW'], 15);
  t.ok(!wet && hit > 1 && hit < 9 && !swim.bad, `the breakwater is a row of piles in open water, and one can swim between them${wet ? `, ${wet} points dry` : ''}, ${hit} hits${swim.bad}`);
  await s.put(1800, 275, 0); const j = walk([[1838, 252], [1880, 225], [1918, 194.5]]); t.ok(!j.bad && Math.abs(P.y - 2.34) < 0.1, `a jetty leads from the sand out to it${j.bad}`);
}
{ // The boardwalk around the South Pond: all the way around at a run, on boards, never deeper than the boards say.
  const stuck = [], off = [], jump = [];
  for (let q = 1; q < WALK_LENGTH - 2; q += 54) {
    await s.go(...walkAt(q)); await s.put(...walkAt(q), 0, 6);
    const leg = walk(Array.from({ length: 18 }, (_, i) => walkAt(Math.min(WALK_LENGTH - 1.5, q + (i + 1) * 3))), ['KeyW', 'ShiftLeft']); if (leg.bad) stuck.push(leg.bad); jump.push(jolt(leg.way));
    for (let i = 0; i < 54; i += 6) if (q + i < WALK_LENGTH && Math.abs(W.floor(...walkAt(q + i), 6.6).y - walkHeight(q + i)) > 0.05) off.push((q + i).toFixed(0));
  }
  t.ok(!stuck.length && !off.length && Math.max(...jump) < 0.12, `the boardwalk goes all the way around the pond, ${WALK_LENGTH.toFixed(0)} m, no bump over ${Math.max(...jump).toFixed(2)} m${stuck.join(';')}${off.length ? ` other ground at ${off.join(', ')} m` : ''}`);
  // Over the bridge from the farm to the zoo side, and under it on the boards.
  const c = Math.cos(BRIDGE.a), q = Math.sin(BRIDGE.a), at = (x, z) => [BRIDGE.x + x * c + z * q, BRIDGE.z - x * q + z * c];
  await s.go(...at(0, 0)); await s.put(...at(-30, 0), 0, 9); const over = walk([at(-24, 0), at(0, 0), at(24, 0), at(30, 0)]);
  t.ok(!over.bad && Math.abs(Math.max(...over.way.map((v) => v[1])) - crown(0)) < 0.05 && jolt(over.way) < 0.25, `over the bridge, ${crown(0).toFixed(1)} m up${over.bad}`);
  const under = [at(-9, 0), at(11, 0)].map(([x, z]) => W.floor(x, z, 6).y); t.ok(under.every((y) => y < 5), 'and the boards pass under it');
  // Whoever falls into the pond gets out again: over the bank, or at a deck.
  const wet = []; for (const [x, z] of [[1385, 110], [1404, 190], [1430, 330], [1480, 300], [1530, 370]]) { await s.go(x, z); await s.put(x, z, 0); if (shore(x, z) > 0) wet.push(`${x},${z} is dry`); let best = null; for (let a = 0; a < 6.28; a += 0.2) for (let d = 2; d < 60; d += 1) { const X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (shore(X, Z) > 1.6 && (!best || d < best[2])) best = [X, Z, d]; } const r = walk([[best[0], best[1]]], ['KeyW'], 40); if (r.bad) wet.push(r.bad); }
  t.ok(!wet.length, `and out of the pond${wet.join(';')}`);
  // Through the Honeycomb.
  await s.go(1463, 240); await s.put(1466.3, 249.5, 0, 6); const h = walk([[1462.85, 240.3], [1459.6, 230]]); t.ok(!h.bad && jolt(h.way) < 0.3, `through the Honeycomb from end to end${h.bad}`);
}
{ // The café at Oak Street: in by the gate from the sand, up on the octagon, along the bar, and out by the trail.
  await s.put(...oakAt(11, -24), 0);
  const a = walk([oakAt(11, -19), oakAt(8.2, -12.6), oakAt(3.4, -10.2), oakAt(0.3, -10.2)]), up = P.y - W.surface(P.x, P.z).y;
  t.ok(!a.bad && up > 0.7, `through the gate and up on the octagon, ${up.toFixed(2)} m over the ground${a.bad}`);
  const b = walk([oakAt(3.4, -10.2), oakAt(8.2, -12.2), oakAt(21.9, -11.6), oakAt(27.5, -8), oakAt(33, -1.6), oakAt(33, 3)]);
  t.ok(!b.bad, `past the bar and out toward the trail${b.bad}`);
  const [x, z] = [2301, 1905]; await s.put(x - 1.2, z + 0.8, 0); s.run(0.2); const l = s.game.prompts.current?.label; s.tap('KeyE'); s.run(0.4); const high = P.eyeY - W.surface(x, z).y; s.tap('KeyE'); s.run(0.4);
  t.ok(l === 'Climb the lifeguard chair' && high > 2.3 && !s.game.act, `a lifeguard chair to climb, eyes ${high.toFixed(1)} m up`);
}
{ // What the new places weigh.
  const weigh = (re) => { let tris = 0, calls = 0; const shared = new Set(); /* still things of one material are drawn in one call, see landmarks/exteriors/bulk.ts */ for (const [id, b] of s.game.sites.live) if (re.test(id)) b.root?.traverse((o) => { if (!o.isMesh || !o.visible) return; if (o.userData.still) shared.add(o.material); else calls++; const g = o.geometry; tris += (Math.min(g.drawRange.count, g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); }); return [tris, calls + shared.size]; };
  for (const [name, x, z, re] of [['Oak Street Beach', 2330, 2005, /^ext:oak/], ['the passerelle', 1861, 516, /^ext:passerelle/], ['the promenade', 2052, 1290, /^ext:(promenade|slabs|seawall|share|trail|quay)/], ['the pier', 2440, 690, /^ext:(pier|piles|jetty)/], ['the South Pond', 1448, 262, /^ext:(reeds|boards|pond|honeycomb)/]]) { await s.put(x, z, 0, 12); const [n, c] = weigh(re), big = name === 'the South Pond'; t.ok(n > 500 && n < (big ? 1.25e5 : 9e4) && c <= (big ? 36 : 24), `${name}: ${Math.round(n / 100) / 10} thousand triangles in ${c} draw calls`); }
}
{ // The benches that these places draw themselves: on each one somebody can sit down and get up again.
  const G = s.game, seen = new Set(), bad = [];
  for (const [name, x, z, least] of [['South Pond', 1430, 372, 3], ['Oak Street Beach', 2330, 2010, 6], ['Café Brauer', 1352, 116, 3], ['Grant', 1580, 272, 4], ['the lily pool', 1345, -560, 5], ['Lincoln', 1638, 826, 5], ['the Lion House', 1382, -150, 8]]) {
    await s.put(x, z); for (let i = 0; i < 90; i++) { s.frame(1 / 30); if (i % 6 === 0) await pause(); }
    const l = brought.filter((b) => Math.hypot(b.x - x, b.z - z) < 75 && !seen.has(b)); if (l.length < least) bad.push(`${name} has ${l.length}`);
    for (const b of l) {
      seen.add(b); const f = [-Math.sin(b.yaw), -Math.cos(b.yaw)], w = b.places?.[0] ?? 0.4, X = b.x + f[0] * 0.8 + Math.cos(b.yaw) * w, Z = b.z + f[1] * 0.8 - Math.sin(b.yaw) * w, at = `${name} ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`;
      await s.put(X, Z, b.yaw, b.y + 0.2); s.run(0.8); if (G.prompts.current?.label !== 'Sit down') { bad.push(`${at}: "${G.prompts.current?.label ?? 'nothing'}"`); continue; }
      s.tap('KeyE'); s.run(3.5); const r = sitting(G); if (!r || Math.hypot(r.x - b.x, r.z - b.z) > 0.1) bad.push(`${at}: not down`); s.tap('KeyE'); s.run(2.5); if (G.act || Math.hypot(P.x - X, P.z - Z) > 1.2) bad.push(`${at}: not up`);
    }
  }
  t.ok(!bad.length && seen.size >= 34, `${seen.size} benches of these places are seats${bad.length ? `: ${bad.slice(0, 9).join('; ')}` : ''}`);
}

t.done();
